import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user values and coerces numeric strings', () => {
  const config = normalizeConfig({ electricity_tariff: '0.31', poll_frequency: '600' });
  assert.equal(config.electricity_tariff, 0.31);
  assert.equal(config.poll_frequency, 600);
});

test('normalizeConfig falls back to the default for an invalid or emptied field', () => {
  const config = normalizeConfig({ water_tariff: 'abc', tariff_field: '  ', gas_tariff_url: null });
  assert.equal(config.water_tariff, DEFAULT_CONFIG.water_tariff);
  assert.equal(config.tariff_field, DEFAULT_CONFIG.tariff_field);
  assert.equal(config.gas_tariff_url, '');
});

test('normalizeConfig trims URLs', () => {
  assert.equal(
    normalizeConfig({ water_tariff_url: ' https://example.ch/x ' }).water_tariff_url,
    'https://example.ch/x',
  );
});
