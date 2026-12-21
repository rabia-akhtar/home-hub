// Wall-screen power for the night dark mode.
// The display (Espresso eD17P) ignores DDC brightness commands, so "0%" means putting the
// HDMI output into standby with wlopm. Touch stays connected while it is off; the server
// watches the touchscreen itself so a tap wakes the display even if the browser misses it.

const { execFile } = require('child_process');
const fs = require('fs');

const ENV = { ...process.env, WAYLAND_DISPLAY: process.env.WAYLAND_DISPLAY_HUB || 'wayland-0', XDG_RUNTIME_DIR: '/run/user/1000' };
const WAKE_HOUR = 6; // failsafe: never leave the display off after 6am

let off = false;
let wokeAt = 0;          // last time a touch woke the display (ms)
let watchers = [];
let lastError = null;

function wlopm(args) {
  return new Promise(resolve => {
    execFile('wlopm', args, { env: ENV, timeout: 5000 }, (err, stdout) => {
      lastError = err ? err.message : null;
      resolve(err ? null : stdout);
    });
  });
}

async function outputs() {
  const out = await wlopm([]);
  return (out || '').split('\n').map(l => l.trim().split(/\s+/)[0]).filter(Boolean);
}

// Touchscreen event devices, looked up by name each time (numbers change on replug).
function touchDevices() {
  try {
    const txt = fs.readFileSync('/proc/bus/input/devices', 'utf8');
    return txt.split('\n\n')
      .filter(b => /N: Name=".*(Wacom|Touch)/i.test(b))
      .map(b => (b.match(/Handlers=.*\b(event\d+)/) || [])[1])
      .filter(Boolean)
      .map(e => `/dev/input/${e}`);
  } catch { return []; }
}

function stopWatching() {
  watchers.forEach(s => { try { s.destroy(); } catch {} });
  watchers = [];
}

function watchForTouch() {
  stopWatching();
  for (const dev of touchDevices()) {
    try {
      const s = fs.createReadStream(dev);
      s.on('data', () => { if (off) { wokeAt = Date.now(); setOn('touch'); } });
      s.on('error', () => {});
      watchers.push(s);
    } catch {}
  }
}

async function setOff() {
  if (off) return;
  const outs = await outputs();
  for (const o of outs) await wlopm(['--off', o]);
  off = true;
  watchForTouch();
  console.log('[Display] Night: screen off');
}

async function setOn(reason = 'app') {
  stopWatching();
  const wasOff = off;
  off = false;
  const outs = await outputs();
  for (const o of outs) await wlopm(['--on', o]);
  if (wasOff) console.log(`[Display] Screen on (${reason})`);
}

setInterval(() => { if (off && new Date().getHours() >= WAKE_HOUR) setOn('morning'); }, 60 * 1000);

module.exports = {
  setOff, setOn,
  status: () => ({ off, wokeAt, error: lastError }),
};
