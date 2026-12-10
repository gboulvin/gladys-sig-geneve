// -----------------------------------------------------------------------------
// Tariff source (cloud). A tariff comes from the https URL the user set for the
// energy (an Opendatasoft-style endpoint such as the SIG open data portal,
// `{ "results": [ { "<tariff_field>": 0.27 } ] }`), or from the manual value of
// the configuration when no URL is set. No credential is involved.
// -----------------------------------------------------------------------------

const REQUEST_TIMEOUT_MS = 10_000;
const MAX_BODY_BYTES = 1_000_000;

/**
 * Read the first record's tariff field from a JSON endpoint.
 * @param {string} url https URL
 * @param {string} field name of the numeric field
 * @param {typeof fetch} [fetchImpl] injected in the tests (no network there)
 */
export async function fetchTariff(url, field, fetchImpl = fetch) {
  if (!/^https:\/\//i.test(url)) {
    throw new Error('The tariff URL must start with https://');
  }
  const response = await fetchImpl(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Tariff request failed (HTTP ${response.status})`);
  }
  const text = await response.text();
  if (text.length > MAX_BODY_BYTES) {
    throw new Error('Tariff response too large');
  }
  const body = JSON.parse(text);
  const record = Array.isArray(body.results) ? body.results[0] : body;
  const price = Number(record?.[field]);
  if (!Number.isFinite(price) || price < 0) {
    throw new Error(`No valid "${field}" value in the tariff response`);
  }
  return price;
}

/**
 * Current tariff of an energy: the remote one when a URL is configured, the
 * manual one otherwise. A failing URL throws (the poll is retried later):
 * silently publishing the manual value would fake a tariff change.
 */
export async function resolveTariff(config, energy, fetchImpl = fetch) {
  const url = config[`${energy}_tariff_url`];
  if (url) {
    return fetchTariff(url, config.tariff_field, fetchImpl);
  }
  return config[`${energy}_tariff`];
}
