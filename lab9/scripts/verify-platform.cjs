// Install and exercise the flows in the local Lab 9 demo tenant.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { setTimeout: sleep } = require('node:timers/promises');

const base = 'http://127.0.0.1:8080';
const exercises = ['bai1', 'bai2', 'bai3', 'bai4', 'bai5', 'bai1_vn', 'bai2_vn', 'bai3_vn'];
const run = Date.now().toString(36);
let jwt;

async function request(url, body, authenticated = true) {
  const response = await fetch(url, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(jwt && authenticated && { 'X-Authorization': 'Bearer ' + jwt }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  const text = await response.text();
  if (!response.ok) throw new Error('HTTP ' + response.status + ' ' + text.slice(0, 800));
  return text ? JSON.parse(text) : undefined;
}

const api = (route, body) => request(base + '/api/' + route, body);

async function eventually(read, check, label) {
  const deadline = Date.now() + 20000;
  let value;
  do {
    value = await read();
    if (check(value)) return value;
    await sleep(350);
  } while (Date.now() < deadline);
  throw new Error(label + ': ' + JSON.stringify(value).slice(0, 650));
}

function file(exercise, name) {
  return JSON.parse(fs.readFileSync(path.join(__dirname, '..', exercise, name), 'utf8'));
}

async function install() {
  const login = await api('auth/login', { username: 'tenant@thingsboard.org', password: 'tenant' });
  jwt = login.token;
  const chains = (await api('ruleChains?pageSize=100&page=0')).data;
  const root = chains.find(chain => chain.root);
  assert(root, 'Missing Root Rule Chain');
  const graph = await api('ruleChain/' + root.id.id + '/metadata');
  const saveIndex = graph.nodes.findIndex(node => node.type.endsWith('.TbMsgTimeseriesNode'));
  assert(saveIndex >= 0, 'Missing Save Timeseries in Root Rule Chain');
  for (const [index, exercise] of exercises.entries()) {
    const { ruleChain, metadata } = file(exercise, 'flows.json');
    let chain = chains.find(entry => entry.name === ruleChain.name);
    if (!chain) chain = await api('ruleChain', ruleChain);
    await api('ruleChain/metadata', { ...metadata, ruleChainId: chain.id });
    const existing = graph.nodes.findIndex(node => node.configuration?.ruleChainId === chain.id.id);
    const toIndex = existing < 0 ? graph.nodes.length : existing;
    if (existing < 0) {
      graph.nodes.push({
        type: 'org.thingsboard.rule.engine.flow.TbRuleChainInputNode',
        name: 'Lab9 ' + exercise,
        configurationVersion: 0,
        configuration: { ruleChainId: chain.id.id, forwardMsgToDefaultRuleChain: false },
        additionalInfo: { layoutX: 1120, layoutY: 330 + index * 75 },
      });
    }
    if (!graph.connections.some(edge => edge.fromIndex === saveIndex && edge.toIndex === toIndex && edge.type === 'Success')) {
      graph.connections.push({ fromIndex: saveIndex, toIndex, type: 'Success' });
    }
  }
  await api('ruleChain/metadata', graph);
}

async function verify(exercise) {
  const name = 'Lab9-' + exercise + '-test-' + run;
  const device = await api('device', { name, type: 'default' });
  const id = device.id.id;
  const credential = await api('device/' + id + '/credentials');
  const token = encodeURIComponent(credential.credentialsId);
  const telemetry = () => api('plugins/telemetry/DEVICE/' + id + '/values/timeseries?keys=temperature');
  const alarms = async () => (await api('alarm/DEVICE/' + id + '?pageSize=100&page=0')).data;
  const inbox = async () => (await request('http://127.0.0.1:8025/api/v1/messages', undefined, false)).messages;
  const telegram = () => request('http://127.0.0.1:8091/messages', undefined, false);

  for (const sample of file(exercise, 'samples.json')) {
    await request(base + '/api/v1/' + token + '/telemetry', sample, false);
    await eventually(telemetry, result => Number(result.temperature?.[0]?.value) === sample.temperature, 'Telemetry ' + name);
    if (sample.temperature > 35 && !['bai1', 'bai2'].includes(exercise)) {
      await eventually(alarms, result => result.some(alarm =>
        alarm.type === 'HighTemperatureAlert' && alarm.details?.temperature === sample.temperature &&
        alarm.severity === 'CRITICAL' && !alarm.cleared), 'Critical alarm ' + name);
    }
    if (exercise === 'bai1_vn' && sample.temperature >= 30 && sample.temperature <= 35) {
      await eventually(alarms, result => result.some(alarm =>
        alarm.type === 'HighTemperatureWarning' && alarm.severity === 'WARNING' &&
        alarm.details?.temperature === sample.temperature), 'Warning ' + name);
      assert.equal((await inbox()).filter(message => message.Subject.includes(name)).length, 0);
    }
    if (exercise === 'bai3_vn' && sample.temperature === 28) {
      assert((await alarms()).some(alarm => alarm.type === 'HighTemperatureAlert' && !alarm.cleared));
    }
    if (exercise === 'bai3_vn' && sample.temperature < 28) {
      await eventually(alarms, result => result.some(alarm =>
        alarm.type === 'HighTemperatureAlert' && alarm.cleared), 'Recovered alarm ' + name);
    }
  }

  if (['bai1', 'bai2'].includes(exercise)) assert.equal((await alarms()).length, 0);
  if (['bai4', 'bai5', 'bai1_vn', 'bai3_vn'].includes(exercise)) {
    const match = message => message.Subject === '[Lab9] Critical · ' + name;
    const messages = await eventually(inbox, result => result.some(match), 'Critical email ' + name);
    assert.equal(messages.filter(match).length, 1);
  }
  if (exercise === 'bai2_vn') {
    await eventually(telegram, result => result.some(message =>
      message.text.includes(name) && message.text.includes('40 °C')), 'Telegram demo ' + name);
  }
  if (exercise === 'bai3_vn') {
    const match = message => message.Subject === '[Lab9] Hệ thống đã trở lại trạng thái ổn định · ' + name;
    const messages = await eventually(inbox, result => result.some(match), 'Recovery email ' + name);
    assert.equal(messages.filter(match).length, 1);
  }
  console.log(exercise + ' PASS');
}

(async () => {
  await install();
  for (const exercise of exercises) await verify(exercise);
})().catch(error => { console.error(error.message); process.exitCode = 1; });
