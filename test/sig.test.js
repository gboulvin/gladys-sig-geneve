import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_POLL_FREQUENCIES,
  validateWidgetContent,
} from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig } from '../src/config.js';
import { fetchTariff, resolveTariff } from '../src/tariffs.js';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
  findBlueprintByEnergy,
  refreshTariffs,
} from '../src/devices/index.js';
import { TARIFF_CHANGED_TRIGGER, resetLastTariffs } from '../src/devices/energy.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { ENERGY_OVERVIEW_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';

const config = normalizeConfig();
const jsonResponse = (body, ok = true) => ({
  ok,
  status: ok ? 200 : 500,
  text: async () => JSON.stringify(body),
});

test('fetchTariff reads the field of the first record', async () => {
  const fetchImpl = async () => jsonResponse({ results: [{ tarif: 0.27 }] });
  assert.equal(await fetchTariff('https://example.ch/api', 'tarif', fetchImpl), 0.27);
});

test('fetchTariff refuses http, HTTP errors and missing fields', async () => {
  await assert.rejects(
    fetchTariff('http://example.ch', 'tarif', async () => {}),
    /https/,
  );
  await assert.rejects(
    fetchTariff('https://example.ch', 'tarif', async () => jsonResponse({}, false)),
    /HTTP 500/,
  );
  await assert.rejects(
    fetchTariff('https://example.ch', 'tarif', async () => jsonResponse({ results: [{}] })),
    /No valid/,
  );
});

test('resolveTariff uses the manual value without URL, the remote one with', async () => {
  assert.equal(await resolveTariff(config, 'water'), config.water_tariff);
  const remote = normalizeConfig({ gas_tariff_url: 'https://example.ch/g' });
  const fetchImpl = async () => jsonResponse({ results: [{ tarif: 0.2 }] });
  assert.equal(await resolveTariff(remote, 'gas', fetchImpl), 0.2);
});

test('Gladys accepts the discovery payload, features carry every column', async () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, config);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 3);
  const ids = new Set();
  for (const device of devices) {
    assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    for (const f of device.features) {
      assert.ok(f.name && Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
      assert.equal(typeof f.read_only, 'boolean');
      assert.equal(typeof f.has_feedback, 'boolean');
      assert.ok(!ids.has(f.external_id), 'unique external_id');
      ids.add(f.external_id);
    }
  }
});

test('external ids are stable: they only depend on the service', () => {
  const gladys = createFakeGladys();
  const [a, b] = [DEVICE_BLUEPRINTS[0], findBlueprintByEnergy('electricity')];
  assert.equal(a.deviceExternalId(gladys), b.deviceExternalId(gladys));
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'nope' }), undefined);
});

test('onPoll publishes the tariff and fires tariff_changed only on a real change', async () => {
  resetLastTariffs();
  const gladys = createFakeGladys();
  const electricity = findBlueprintByEnergy('electricity');
  await electricity.onPoll(gladys, config);
  assert.equal(gladys.fake.states.at(-1).state, config.electricity_tariff);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'first read is not a change');
  await electricity.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'same tariff, no event');
  await electricity.onPoll(gladys, normalizeConfig({ electricity_tariff: 0.3 }));
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [event] = gladys.fake.sceneEvents;
  assert.equal(event.key, TARIFF_CHANGED_TRIGGER);
  assert.deepEqual(event.data, {
    device: electricity.deviceExternalId(gladys),
    energy: 'electricity',
    price: 0.3,
    previous_price: config.electricity_tariff,
  });
});

test('the poller reads at the configured interval', async (t) => {
  resetLastTariffs();
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  const poll = createPoller();
  const device = { external_id: DEVICE_BLUEPRINTS[0].deviceExternalId(gladys) };
  assert.equal(await poll(gladys, device, config), true);
  t.mock.timers.tick(60_000);
  assert.equal(await poll(gladys, device, config), false);
  t.mock.timers.tick(config.poll_frequency * 1000);
  assert.equal(await poll(gladys, device, config), true);
  assert.equal(await poll(gladys, { external_id: 'x' }, config), false);
});

test('record_reading publishes the index and returns declared outputs', async () => {
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.record_reading(gladys, {
    fields: { energy: 'water', value: 123.4 },
    config,
  });
  assert.deepEqual(outputs, { index: 123.4 });
  const water = findBlueprintByEnergy('water');
  assert.equal(
    gladys.fake.states.at(-1).device_feature_external_id,
    water.featureExternalId(gladys, 'index'),
  );
  assert.equal(gladys.fake.states.at(-1).state, 123.4);
  await assert.rejects(
    SCENE_ACTIONS.record_reading(gladys, { fields: { energy: 'water', value: -1 }, config }),
    /positive/,
  );
  await assert.rejects(
    SCENE_ACTIONS.record_reading(gladys, { fields: { energy: 'oil', value: 1 }, config }),
    /Unknown/,
  );
});

test('refresh_tariffs refreshes the three services; throws when all fail', async () => {
  resetLastTariffs();
  const gladys = createFakeGladys();
  assert.deepEqual(await SCENE_ACTIONS.refresh_tariffs(gladys, { config }), { refreshed: 3 });
  const broken = normalizeConfig({
    electricity_tariff_url: 'http://x',
    water_tariff_url: 'http://x',
    gas_tariff_url: 'http://x',
  });
  await assert.rejects(refreshTariffs(gladys, broken), /https/);
  const partial = normalizeConfig({ gas_tariff_url: 'http://x' });
  assert.equal(await refreshTariffs(gladys, partial), 2);
});

test('the widget content is valid, live tiles point to published features, button works', async () => {
  const gladys = createFakeGladys();
  const widget = WIDGETS[ENERGY_OVERVIEW_WIDGET];
  const content = await widget.get(gladys, {
    settings: {},
    language: 'en',
    units: 'metric',
    config,
  });
  assert.deepEqual(validateWidgetContent(content), []);
  const published = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = content.components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 6);
  for (const tile of tiles) {
    assert.ok(published.has(tile.device_feature));
  }
  const button = content.components.find((c) => c.type === 'button');
  const toast = await widget.action(gladys, { actionKey: button.action.key, params: {}, config });
  assert.ok(toast.en && toast.fr && toast.de && toast.es);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {}, config }));
  refreshWidgets(gladys);
  assert.ok(DEVICE_FEATURE_CATEGORIES.CURRENCY);
});
