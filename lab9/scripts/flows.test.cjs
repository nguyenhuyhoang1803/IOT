const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.join(__dirname, '..');
const exercises = [
  { dir: 'ex1_rule_chain', device: 'bai1' },
  { dir: 'ex2_threshold_filter', device: 'bai2' },
  { dir: 'ex3_create_alarm', device: 'bai3' },
  { dir: 'ex4_email_alert', device: 'bai4' },
  { dir: 'ex5_full_pipeline', device: 'bai5' },
  { dir: 'hw1_severity_levels', device: 'bai1_vn' },
  { dir: 'hw2_telegram_alert', device: 'bai2_vn' },
  { dir: 'hw3_auto_clear', device: 'bai3_vn' },
];
const byDevice = Object.fromEntries(exercises.map(item => [item.device, item.dir]));

function load(name) {
  const dir = byDevice[name] || name;
  return JSON.parse(fs.readFileSync(path.join(root, dir, 'flows.json'), 'utf8')).metadata;
}

// Run the scripts from the actual import and model the output relations of the action nodes.
function run(graph, initial, alarms = new Map()) {
  const events = [];
  function visit(index, payload, relations) {
    const node = graph.nodes[index];
    const kind = node.type.split('.').pop();
    const config = node.configuration;
    let route = 'Success';
    const execute = body => new Function('msg', 'metadata', 'msgType', body)(
      payload.msg, payload.metadata, payload.msgType
    );
    if (kind === 'TbJsFilterNode') {
      route = execute(config.jsScript) ? 'True' : 'False';
    } else if (kind === 'TbTransformMsgNode') {
      payload = execute(config.jsScript);
    } else if (kind === 'TbLogNode') {
      execute(config.jsScript);
    } else if (kind === 'TbCreateAlarmNode') {
      const type = config.alarmType;
      route = alarms.has(type) ? 'Updated' : 'Created';
      alarms.set(type, config.severity);
      payload = { ...payload, msg: { details: execute(config.alarmDetailsBuildJs) } };
    } else if (kind === 'TbClearAlarmNode') {
      route = alarms.delete(config.alarmType) ? 'Cleared' : 'False';
      if (route === 'Cleared') {
        payload = { ...payload, msg: { details: execute(config.alarmDetailsBuildJs) } };
      }
    }
    assert(!relations.has(index), 'Unexpected graph cycle');
    events.push({ kind, name: node.name, route, payload, config });
    for (const wire of graph.connections.filter(edge => edge.fromIndex === index && edge.type === route)) {
      visit(wire.toIndex, structuredClone(payload), new Set([...relations, index]));
    }
  }
  visit(graph.firstNodeIndex, initial, new Set());
  return events;
}

function telemetry(exercise, temperature, type = 'POST_TELEMETRY_REQUEST') {
  return { msg: { temperature }, metadata: { deviceName: 'Lab9-' + exercise, ts: '1760000000000' }, msgType: type };
}

const has = (events, kind, route) =>
  events.some(event => event.kind === kind && (!route || event.route === route));

for (const { dir, device } of exercises) {
  test(dir + ' import, samples and device isolation', () => {
    const graph = load(dir);
    for (const link of graph.connections) {
      assert(graph.nodes[link.fromIndex] && graph.nodes[link.toIndex]);
    }
    const samples = JSON.parse(fs.readFileSync(path.join(root, dir, 'samples.json')));
    assert(samples.length && samples.every(sample => Number.isFinite(sample.temperature)));
    assert.equal(run(graph, telemetry(device + '_foreign', 40)).length, 1);
    assert.equal(run(graph, telemetry(device, '40')).length, 1);
    assert.equal(run(graph, telemetry(device, 40, 'POST_ATTRIBUTES_REQUEST')).length, 1);
    assert(has(run(graph, telemetry(device, 25)), 'TbTransformMsgNode'));
    assert(!has(run(graph, telemetry(device, 25)), 'TbCreateAlarmNode'));
  });
}

test('35 °C is normal in the class filter and only higher values create a Critical alarm', () => {
  for (const t of [29, 35]) {
    assert(run(load('bai2'), telemetry('bai2', t)).some(event => event.name.includes('Không phát sinh')));
  }
  assert(run(load('bai2'), telemetry('bai2', 35.1)).some(event => event.name === 'Vượt ngưỡng'));
  const events = run(load('bai3'), telemetry('bai3', 40));
  const alarm = events.find(event => event.kind === 'TbCreateAlarmNode');
  assert.equal(alarm.config.severity, 'CRITICAL');
  assert.equal(alarm.config.alarmType, 'HighTemperatureAlert');
  assert.equal(alarm.payload.msg.details.temperature, 40);
});

test('email ships only at creation and uses original telemetry metadata', () => {
  for (const name of ['bai4', 'bai5']) {
    const graph = load(name);
    const alarms = new Map();
    const events = run(graph, telemetry(name, 40), alarms);
    const email = events.find(event => event.kind === 'TbMsgToEmailNode');
    assert.equal(email.payload.metadata.labDevice, 'Lab9-' + name);
    assert.equal(email.payload.metadata.labTemperature, '40');
    assert.match(email.config.bodyTemplate, /\$\{labTemperature\}/);
    assert(has(events, 'TbSendEmailNode'));
    const repeated = run(graph, telemetry(name, 41), alarms);
    assert(has(repeated, 'TbCreateAlarmNode', 'Updated'));
    assert(!has(repeated, 'TbSendEmailNode'));
  }
});

test('Warning includes 30 and 35 while Critical sends the email', () => {
  const graph = load('bai1_vn');
  const alarms = new Map();
  for (const t of [30, 35]) {
    const events = run(graph, telemetry('bai1_vn', t), alarms);
    assert.equal(alarms.get('HighTemperatureWarning'), 'WARNING');
    assert(!has(events, 'TbSendEmailNode'));
  }
  assert(has(run(graph, telemetry('bai1_vn', 40), alarms), 'TbSendEmailNode'));
  assert.equal(alarms.get('HighTemperatureAlert'), 'CRITICAL');
});

test('Telegram formats a POST with chat, device, temperature and ISO time', () => {
  const graph = load('bai2_vn');
  const rest = run(graph, telemetry('bai2_vn', 40)).find(event => event.kind === 'TbRestApiCallNode');
  assert.equal(rest.config.requestMethod, 'POST');
  assert.match(rest.config.restEndpointUrlPattern, /\/sendMessage$/);
  assert.match(rest.payload.msg.chat_id, /^-?\d+$/);
  assert.match(rest.payload.msg.text, /Lab9-bai2_vn.*40 °C.*2025-/);
});

test('recovery requires strictly below 28 and sends one notice on Cleared', () => {
  const graph = load('bai3_vn');
  const alarms = new Map();
  const send = value => run(graph, telemetry('bai3_vn', value), alarms);
  assert(has(send(40), 'TbCreateAlarmNode', 'Created'));
  assert(!has(send(28), 'TbClearAlarmNode'));
  const recovered = send(27);
  assert(has(recovered, 'TbClearAlarmNode', 'Cleared'));
  assert(recovered.some(event => event.kind === 'TbMsgToEmailNode' && event.config.subjectTemplate.includes('ổn định')));
  const repeated = send(26);
  assert(has(repeated, 'TbClearAlarmNode', 'False'));
  assert(!has(repeated, 'TbSendEmailNode'));
});
