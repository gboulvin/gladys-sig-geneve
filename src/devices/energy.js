// -----------------------------------------------------------------------------
// Device type: ENERGY (one device per SIG service: electricity, water, gas).
// Each device exposes the current tariff (polled from the cloud source or taken
// from the configuration) and the meter index (kWh or m³), which the user
// records from a scene or the dashboard. A tariff change fires the
// `tariff_changed` scene trigger.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { resolveTariff } from '../tariffs.js';

const DEVICE_TYPE = 'energy';
const logger = createLogger({ name: DEVICE_TYPE });

// Scene trigger key, as declared in the manifest. Keys are forever.
export const TARIFF_CHANGED_TRIGGER = 'tariff_changed';

export const FEATURE = { TARIFF: 'tariff', INDEX: 'index' };

// The stable platform id of each service: SIG gives no per-meter id we could
// read without an account, and a household has one meter per service.
export const ENERGIES = {
  electricity: {
    name: { en: 'Electricity', fr: 'Électricité' },
    category: DEVICE_FEATURE_CATEGORIES.ENERGY_SENSOR,
    type: DEVICE_FEATURE_TYPES.ENERGY_SENSOR.INDEX,
    unit: DEVICE_FEATURE_UNITS.KILOWATT_HOUR,
  },
  water: {
    name: { en: 'Water', fr: 'Eau' },
    category: DEVICE_FEATURE_CATEGORIES.VOLUME_SENSOR,
    type: DEVICE_FEATURE_TYPES.VOLUME_SENSOR.DECIMAL,
    unit: DEVICE_FEATURE_UNITS.CUBIC_METER,
  },
  gas: {
    name: { en: 'Gas', fr: 'Gaz' },
    category: DEVICE_FEATURE_CATEGORIES.ENERGY_SENSOR,
    type: DEVICE_FEATURE_TYPES.ENERGY_SENSOR.INDEX,
    unit: DEVICE_FEATURE_UNITS.KILOWATT_HOUR,
  },
};

// Last tariff published per energy, to fire the trigger on a real change only.
const lastTariffs = new Map();

/** Forget the known tariffs (tests). */
export function resetLastTariffs() {
  lastTariffs.clear();
}

function createBlueprint(energy) {
  const spec = ENERGIES[energy];
  const idsOf = (gladys) => gladys.externalIds(DEVICE_TYPE, energy);
  return {
    key: `${DEVICE_TYPE}-${energy}`,
    energy,
    sceneTriggers: [TARIFF_CHANGED_TRIGGER],

    deviceExternalId: (gladys) => idsOf(gladys).device,
    featureExternalId: (gladys, feature) => idsOf(gladys).feature(feature),

    buildDevice(gladys) {
      const ids = idsOf(gladys);
      return {
        name: `SIG ${spec.name.en}`,
        external_id: ids.device,
        should_poll: true,
        // The refresh interval of the config is applied by the poller.
        poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
        features: [
          {
            name: `${spec.name.en} tariff`,
            external_id: ids.feature(FEATURE.TARIFF),
            category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
            type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
            min: 0,
            max: 1000,
            read_only: true,
            has_feedback: false,
            keep_history: true,
          },
          {
            name: `${spec.name.en} index`,
            external_id: ids.feature(FEATURE.INDEX),
            category: spec.category,
            type: spec.type,
            unit: spec.unit,
            min: 0,
            max: 1_000_000_000,
            read_only: true,
            has_feedback: false,
            keep_history: true,
          },
        ],
      };
    },

    async onPoll(gladys, config) {
      const ids = idsOf(gladys);
      const price = await resolveTariff(config, energy);
      await gladys.publishState(ids.feature(FEATURE.TARIFF), price);
      const previous = lastTariffs.get(energy);
      lastTariffs.set(energy, price);
      logger.info(`${energy} tariff: ${price}`);
      // First read after a start is not a change; an identical one neither.
      if (previous !== undefined && previous !== price) {
        await gladys.publishSceneEvent(TARIFF_CHANGED_TRIGGER, {
          device: ids.device,
          energy,
          price,
          previous_price: previous,
        });
      }
    },

    /** Store a meter reading (kWh or m³) typed by the user. */
    async recordReading(gladys, value) {
      await gladys.publishState(idsOf(gladys).feature(FEATURE.INDEX), value);
    },
  };
}

export const energyBlueprints = Object.keys(ENERGIES).map(createBlueprint);
