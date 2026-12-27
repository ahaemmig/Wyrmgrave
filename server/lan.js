/* Finds Wyrmgrave games in the same network. Every running server calls out its open games
   every two seconds; the desktop app listens. Everything heard is checked before use. */
const dgram = require('dgram');
const os = require('os');
const { HERO } = require('../public/js/rules.js');
const { isVersion } = require('../public/js/version.js');

const PORT = 34783;
const ID = Array.from({ length: 12 }, () => (Math.random() * 16 | 0).toString(16)).join('');
let caller = null, beat = null, ear = null, sweep = null;

/* the broadcast address of every network this computer is in */
function everyone() {
  const out = new Set(['255.255.255.255']);
  for (const a of Object.values(os.networkInterfaces()).flat()) {
    if (!a || a.family !== 'IPv4' || a.internal) continue;
    const ip = a.address.split('.').map(Number), mask = a.netmask.split('.').map(Number);
    out.add(ip.map((n, i) => (n & mask[i]) | (~mask[i] & 255)).join('.'));
  }
  return [...out];
}

function announce(state) {
  quiet();
  caller = dgram.createSocket('udp4');
  caller.on('error', () => quiet());
  caller.bind(0, () => {
    try { caller.setBroadcast(true); } catch { return; }
    const call = () => {
      const s = state(), m = Buffer.from(JSON.stringify({ game: 'wyrmgrave', id: ID, port: s.port, rooms: s.rooms.slice(0, 8) }));
      for (const to of everyone()) caller?.send(m, PORT, to, () => {});
    };
    call(); beat = setInterval(call, 2000); beat.unref?.();
  });
  caller.unref?.();
}
function quiet() { clearInterval(beat); try { caller?.close(); } catch {} caller = beat = null; }

/* read one call; anything odd is thrown away */
function read(buf, from) {
  if (buf.length > 4000) return null;
  let m; try { m = JSON.parse(buf); } catch { return null; }
  if (m?.game !== 'wyrmgrave' || m.id === ID || typeof m.id !== 'string' || !/^[0-9a-f]{12}$/.test(m.id)) return null;
  if (!Number.isInteger(m.port) || m.port < 1 || m.port > 65535 || !Array.isArray(m.rooms)) return null;
  const url = `http://${from}:${m.port}`;
  return { id: m.id, rooms: m.rooms.slice(0, 8).filter(r => r && /^[A-Z]{4}$/.test(r.code) && Object.hasOwn(HERO, r.hero)).map(r => ({
    code: r.code, hero: r.hero, rule: [0, 1, 2].includes(r.rule) ? r.rule : r.own ? 2 : 0, v: isVersion(r.v) ? r.v : '', url, name: String(r.name ?? '').replace(/[\u0000-\u001f<>&"'`]/g, '').slice(0, 16) || 'Stranger' })) };
}
function listen(changed) {
  deaf();
  const heard = new Map(); let last = '[]';
  const tell = () => {
    const now = Date.now(); for (const [id, h] of heard) if (now - h.at > 6500) heard.delete(id);
    const L = [...heard.values()].flatMap(h => h.rooms).slice(0, 40), s = JSON.stringify(L);
    if (s !== last) { last = s; changed(L); }
  };
  ear = dgram.createSocket({ type: 'udp4', reuseAddr: true });
  ear.on('error', () => deaf());
  ear.on('message', (buf, r) => { const h = read(buf, r.address); if (h && (heard.has(h.id) || heard.size < 50)) { heard.set(h.id, { ...h, at: Date.now() }); tell(); } });
  ear.bind(PORT);
  sweep = setInterval(tell, 1500);
}
function deaf() { clearInterval(sweep); try { ear?.close(); } catch {} ear = sweep = null; }

module.exports = { announce, quiet, listen, deaf };
