// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`), keyed by the manifest `key`;
// index.js registers each with `gladys.onSceneAction`. Fields arrive resolved;
// resolve the declared `outputs` (scalars). Never fire a scene event as a
// consequence of a received action (a scene bound to it would loop).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { findBlueprintByEnergy, refreshTariffs } from './devices/index.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Store a meter reading, e.g. from a scene reading it elsewhere.
  async record_reading(gladys, { fields }) {
    const blueprint = findBlueprintByEnergy(fields.energy);
    const value = Number(fields.value);
    if (!blueprint) {
      throw new Error(`Unknown energy: ${fields.energy}`);
    }
    if (!Number.isFinite(value) || value < 0) {
      throw new Error('The meter reading must be a positive number');
    }
    logger.info(`Scene action record_reading <- ${fields.energy} = ${value}`);
    await blueprint.recordReading(gladys, value);
    return { index: value };
  },

  // Re-read every tariff now.
  async refresh_tariffs(gladys, { config }) {
    logger.info('Scene action refresh_tariffs');
    return { refreshed: await refreshTariffs(gladys, config) };
  },
};
