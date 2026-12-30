// Records why the hub last stopped, so a Pi that "turned off" can be explained.
// - Writes a heartbeat time every minute.
// - On SIGTERM, records whether the whole Pi was shutting down or only this service restarted.
// - On start, compares the two: a heartbeat with no stop record means the power was cut.
// Output: server/power.log (git-ignored), one line per event. The Pi's own system log is wiped on reboot.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const LOG = path.join(__dirname, 'power.log');
const BEAT = path.join(__dirname, 'power_heartbeat.log');
const stamp = () => new Date().toLocaleString('en-US', { hour12: false });

function append(line) {
  try { fs.appendFileSync(LOG, `${stamp()}  ${line}\n`); } catch {}
}
function systemState() {
  try { return execSync('systemctl is-system-running', { timeout: 1500 }).toString().trim(); }
  catch (e) { return (e.stdout || '').toString().trim() || 'unknown'; }
}
function bootTime() {
  try { return execSync('uptime -s', { timeout: 1500 }).toString().trim(); } catch { return '?'; }
}

function start() {
  let last = null;
  try { last = JSON.parse(fs.readFileSync(BEAT, 'utf8')); } catch {}
  const boot = bootTime();
  if (!last) append(`started (Pi booted ${boot})`);
  else if (last.stop) append(`started (Pi booted ${boot}) — last stop: ${last.stop}`);
  else append(`started (Pi booted ${boot}) — ⚠ no shutdown recorded: power was cut or the Pi froze around ${last.beat}`);

  const beat = extra => {
    try { fs.writeFileSync(BEAT, JSON.stringify({ beat: stamp(), ...extra })); } catch {}
  };
  beat();
  setInterval(beat, 60_000).unref();

  process.once('SIGTERM', () => {
    const state = systemState(); // "stopping" while the Pi itself shuts down or reboots
    const why = state === 'stopping' ? 'the Pi was shut down or rebooted' : `hub service restarted (system ${state})`;
    beat({ stop: `${why} at ${stamp()}` });
    append(`stopping: ${why}`);
    if (state === 'stopping') saveJournal();
    process.exit(0);
  });
}

// The system log is lost on reboot, so keep the last 10 minutes of it when the Pi shuts down.
// The full copy goes to server/shutdown-<date>.log; lines naming the likely trigger go into power.log.
const CLUES = /power key|powering|power off|poweroff|shutdown|halt|pwrkey|pishutdown|cec|button/i;
const NOISE = /New session|Watching system buttons|Removed session|shutdown-.*\.log/;
function saveJournal() {
  try {
    const text = execSync('journalctl -b --since "-10min" --no-pager -o short-iso', { timeout: 6000, maxBuffer: 8 << 20 }).toString();
    const file = path.join(__dirname, `shutdown-${new Date().toISOString().slice(0, 16).replace(/:/g, '')}.log`);
    fs.writeFileSync(file, text);
    const clues = text.split('\n').filter(l => CLUES.test(l) && !NOISE.test(l)).slice(0, 15);
    append(`  system log saved to ${path.basename(file)}; first clues:`);
    clues.forEach(l => append(`    ${l.slice(0, 220)}`));
  } catch (e) {
    append(`  could not save the system log: ${e.message.split('\n')[0]}`);
  }
}

function recent(n = 20) {
  try { return fs.readFileSync(LOG, 'utf8').trim().split('\n').slice(-n); } catch { return []; }
}

module.exports = { start, recent, saveJournal };
