// AiDot bulbs (Globe, Flower): runs aidotBridge.py with the venv Python and keeps
// each bulb's state. The bridge holds the LAN connections; see that file for details.
// Needs AIDOT_EMAIL / AIDOT_PASSWORD in server/.env and `pip install python-aidot` in ~/home-hub/venv.
// Optional: TAPO_HUB_IP + TAPO_BULB_BUTTONS (comma-separated Tapo button names) so those buttons drive the bulbs.

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const readline = require('readline');

const PY = path.join(__dirname, '..', 'venv', 'bin', 'python');
const SCRIPT = path.join(__dirname, 'aidotBridge.py');
const ENV_FILE = path.join(__dirname, '.env');

const bulbs = new Map();   // id → { id, name, ip, online, on, pct }
const pending = new Map(); // req → { resolve, reject, timer }
const log = [];
let child = null, reqSeq = 0, restartDelay = 5000, onDevicesCb = () => {};

function info(msg) {
  console.log('[AiDot]', msg);
  log.push(`${new Date().toISOString()} ${msg}`);
  if (log.length > 40) log.shift();
}

function start() {
  if (!process.env.AIDOT_EMAIL) { info('AIDOT_EMAIL not set in .env - AiDot bulbs disabled'); return; }
  if (!fs.existsSync(PY)) { info(`no venv Python at ${PY}`); return; }
  child = spawn(PY, ['-I', '-u', SCRIPT, ENV_FILE], { stdio: ['pipe', 'pipe', 'pipe'] });
  readline.createInterface({ input: child.stdout }).on('line', line => {
    let m; try { m = JSON.parse(line); } catch { return; }
    if (m.t === 'log') info(m.msg);
    else if (m.t === 'devices') {
      for (const d of m.list) bulbs.set(d.id, { online: false, on: false, pct: null, ...bulbs.get(d.id), ...d });
      info(`bulbs: ${m.list.map(d => d.name).join(', ')}`);
      restartDelay = 5000;
      onDevicesCb([...bulbs.values()]);
    } else if (m.t === 'status') {
      const b = bulbs.get(m.id);
      if (b) Object.assign(b, { online: m.online, on: m.on, pct: m.pct });
    } else if (m.t === 'ack') {
      const p = pending.get(m.req);
      if (!p) return;
      pending.delete(m.req); clearTimeout(p.timer);
      m.ok ? p.resolve() : p.reject(new Error(m.error || 'AiDot command failed'));
    }
  });
  child.stderr.on('data', d => info(`stderr: ${d.toString().trim().slice(0, 300)}`));
  child.on('exit', code => {
    info(`bridge exited (code ${code}); restarting in ${restartDelay / 1000}s`);
    child = null;
    for (const b of bulbs.values()) b.online = false;
    for (const [req, p] of pending) { clearTimeout(p.timer); p.reject(new Error('AiDot bridge restarted')); pending.delete(req); }
    setTimeout(start, restartDelay);
    restartDelay = Math.min(restartDelay * 2, 5 * 60 * 1000);
  });
}

function send(cmd) {
  return new Promise((resolve, reject) => {
    if (!child) return reject(new Error('AiDot bridge not running'));
    const req = ++reqSeq;
    const timer = setTimeout(() => { pending.delete(req); reject(new Error('AiDot bulb did not answer')); }, 8000);
    pending.set(req, { resolve, reject, timer });
    child.stdin.write(JSON.stringify({ req, ...cmd }) + '\n');
  });
}

// Same shape as the Tapo/Kasa device objects in index.js, plus brightness.
function deviceFor(id) {
  const need = () => {
    const b = bulbs.get(id);
    if (!b || !b.online) throw new Error('Bulb offline');
    return b;
  };
  return {
    getDeviceInfo: async () => ({ device_on: need().on }),
    turnOn:  () => send({ cmd: 'power', id, on: true }),
    turnOff: () => send({ cmd: 'power', id, on: false }),
    setBrightness: pct => send({ cmd: 'bright', id, pct }),
    brightness: () => bulbs.get(id)?.pct ?? null,
  };
}

module.exports = {
  start,
  deviceFor,
  onDevices: cb => { onDevicesCb = cb; if (bulbs.size) cb([...bulbs.values()]); },
  debug: () => ({ running: !!child, bulbs: [...bulbs.values()], log: log.slice(-20) }),
};
