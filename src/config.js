// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema` (fetched with `gladys.getConfig()`, hot-reloaded through
// `gladys.onConfigUpdated()`). This module provides the defaults and normalizes
// the received object, so the rest of the code never deals with `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest. Tariffs are indicative placeholders (CHF
// incl. taxes): the user enters the ones of their SIG invoice.
export const DEFAULT_CONFIG = {
  electricity_tariff: 0.25, // CHF per kWh
  water_tariff: 4.5, // CHF per m³
  gas_tariff: 0.12, // CHF per kWh
  // Optional https URLs of an Opendatasoft-style JSON endpoint (the SIG open
  // data portal) returning the current tariff; empty = use the manual value.
  electricity_tariff_url: '',
  water_tariff_url: '',
  gas_tariff_url: '',
  // Name of the field holding the tariff in the first record of those URLs.
  tariff_field: 'tarif',
  // Seconds between two reads of the tariffs (Gladys polls once a minute at
  // most: slower intervals are applied by skipping polls, see createPoller).
  poll_frequency: 3600,
};

const NUMBER_KEYS = ['electricity_tariff', 'water_tariff', 'gas_tariff', 'poll_frequency'];
const STRING_KEYS = [
  'electricity_tariff_url',
  'water_tariff_url',
  'gas_tariff_url',
  'tariff_field',
];

/**
 * Merge the user config with the defaults, forcing the types (a form can send
 * numbers as strings, or null for an emptied field).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const config = { ...DEFAULT_CONFIG, ...raw };
  for (const key of NUMBER_KEYS) {
    const value = Number(raw[key] ?? DEFAULT_CONFIG[key]);
    config[key] = Number.isFinite(value) ? value : DEFAULT_CONFIG[key];
  }
  for (const key of STRING_KEYS) {
    const value = raw[key];
    config[key] = typeof value === 'string' ? value.trim() : DEFAULT_CONFIG[key];
  }
  if (config.tariff_field === '') {
    config.tariff_field = DEFAULT_CONFIG.tariff_field;
  }
  return config;
}
