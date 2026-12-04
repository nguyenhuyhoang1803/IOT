const fs = require('node:fs');
const path = require('node:path');
const { setTimeout: sleep } = require('node:timers/promises');

async function main() {
  const [exercise, ...values] = process.argv.slice(2);
  const allowed = new Set([
    'ex1_rule_chain',
    'ex2_threshold_filter',
    'ex3_create_alarm',
    'ex4_email_alert',
    'ex5_full_pipeline',
    'hw1_severity_levels',
    'hw2_telegram_alert',
    'hw3_auto_clear',
  ]);
  if (!allowed.has(exercise || '')) throw new Error('Chọn một thư mục bài hợp lệ trong Lab 9.');
  const token = process.env.TB_DEVICE_TOKEN;
  if (!token) throw new Error('Cần đặt biến TB_DEVICE_TOKEN của thiết bị cho bài này.');
  const address = process.env.TB_URL || 'http://127.0.0.1:8080';
  const url = new URL('/api/v1/' + encodeURIComponent(token) + '/telemetry', address);
  const samples = values.length
    ? values.map(value => ({ temperature: value.trim() ? Number(value) : NaN }))
    : JSON.parse(fs.readFileSync(path.join(__dirname, '..', exercise, 'samples.json'), 'utf8'));
  if (samples.some(sample => !Number.isFinite(sample.temperature))) {
    throw new Error('Nhiệt độ phải là số hữu hạn.');
  }
  for (const [index, sample] of samples.entries()) {
    if (index) await sleep(2000);
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sample),
      signal: AbortSignal.timeout(10000),
    }).catch(() => { throw new Error('Không kết nối được ThingsBoard. Kiểm tra TB_URL.'); });
    if (!response.ok) throw new Error('ThingsBoard trả HTTP ' + response.status + '. Kiểm tra token và quyền thiết bị.');
    console.log(exercise + ' ' + sample.temperature + ' °C → HTTP ' + response.status);
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
