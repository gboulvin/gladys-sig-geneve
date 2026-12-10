// -----------------------------------------------------------------------------
// Dashboard widgets (manifest `widgets`): declarative content, rendered by the
// core. `get` is registered with `gladys.onWidgetGet`, `action` (taps on a
// `button`) with `gladys.onWidgetAction`.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { DEVICE_BLUEPRINTS, refreshTariffs } from './devices/index.js';
import { ENERGIES, FEATURE } from './devices/energy.js';

const logger = createLogger({ name: 'widgets' });

export const ENERGY_OVERVIEW_WIDGET = 'energy_overview';
const ACTIONS = { REFRESH: 'refresh_tariffs' };

const ICONS = { electricity: 'zap', water: 'droplet', gas: 'flame' };

const SOURCE = {
  remote: {
    en: 'Online source',
    fr: 'Source en ligne',
    de: 'Online-Quelle',
    es: 'Fuente en línea',
  },
  manual: { en: 'Manual', fr: 'Manuel', de: 'Manuell', es: 'Manual' },
};

export const WIDGETS = {
  [ENERGY_OVERVIEW_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${ENERGY_OVERVIEW_WIDGET}`);
      const components = [];
      for (const bp of DEVICE_BLUEPRINTS) {
        const label = ENERGIES[bp.energy].name;
        // Device-bound tiles are LIVE: they follow the published states.
        components.push(
          {
            type: 'value',
            label: {
              en: `${label.en} tariff`,
              fr: `Tarif ${label.fr.toLowerCase()}`,
              de: `Tarif ${{ electricity: 'Strom', water: 'Wasser', gas: 'Gas' }[bp.energy]}`,
              es: `Tarifa ${{ electricity: 'electricidad', water: 'agua', gas: 'gas' }[bp.energy]}`,
            },
            icon: ICONS[bp.energy],
            device_feature: bp.featureExternalId(gladys, FEATURE.TARIFF),
          },
          {
            type: 'value',
            label: {
              en: `${label.en} index`,
              fr: `Index ${label.fr.toLowerCase()}`,
              de: `Zählerstand ${{ electricity: 'Strom', water: 'Wasser', gas: 'Gas' }[bp.energy]}`,
              es: `Contador ${{ electricity: 'electricidad', water: 'agua', gas: 'gas' }[bp.energy]}`,
            },
            icon: ICONS[bp.energy],
            device_feature: bp.featureExternalId(gladys, FEATURE.INDEX),
          },
        );
      }
      components.push(
        {
          type: 'status',
          items: DEVICE_BLUEPRINTS.map((bp) => {
            const remote = Boolean(config[`${bp.energy}_tariff_url`]);
            return {
              label: ENERGIES[bp.energy].name,
              icon: ICONS[bp.energy],
              value: remote ? SOURCE.remote : SOURCE.manual,
              color: remote ? WIDGET_COLORS.INFO : WIDGET_COLORS.NEUTRAL,
            };
          }),
        },
        {
          type: 'button',
          label: {
            en: 'Refresh tariffs',
            fr: 'Actualiser les tarifs',
            de: 'Tarife aktualisieren',
            es: 'Actualizar tarifas',
          },
          icon: 'refresh-cw',
          style: 'secondary',
          action: { key: ACTIONS.REFRESH },
        },
      );
      // Only the source rows depend on the config; index.js nudges on change.
      return { ttl_seconds: 600, components };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${ENERGY_OVERVIEW_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const count = await refreshTariffs(gladys, config);
        return {
          en: `${count} tariff(s) refreshed.`,
          fr: `${count} tarif(s) actualisé(s).`,
          de: `${count} Tarif(e) aktualisiert.`,
          es: `${count} tarifa(s) actualizada(s).`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (config changed, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
