/* Wyrmgrave server: serves the game and runs duels between players.
   Needs Node 18 or newer and nothing else. Start it with: npm start */
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { HERO, DUEL, deckTier, deckOf } = require('./public/js/rules.js');
const { VERSION, isVersion, versionName } = require('./public/js/version.js');
const { Duel } = require('./server/duels.js');
const lan = require('./server/lan.js');

const WISH = +process.env.PORT || 3000;              // the port to use when none is given
let PORT = WISH;
const ROOT = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8' };
const EMOTES = 4;
const MAXPLAYERS = 500;      // most open connections in all
const SEATS_PER_IP = 8;      // most connections from one computer, so one cannot fill the server
const ROOMS_PER_IP = 5;      // most open games from one computer

const players = new Map();   // token -> { token, name, v, res, room, ip }; v: version of the player's game, '' before 2.1.0
const rooms = new Map();     // code  -> { code, rule, seats: [{ player, hero, deck }], duel, again, ip }

const send = (p, m) => { if (p?.res && !p.res.writableEnded) p.res.write(JSON.stringify(m) + '\n'); };
const clean = s => String(s ?? '').replace(/[\u0000-\u001f<>&"'`]/g, '').trim().slice(0, 16) || 'Stranger';
const addresses = () => Object.values(os.networkInterfaces()).flat().filter(a => a && a.family === 'IPv4' && !a.internal).map(a => `http://${a.address}:${PORT}`);

/* ---------- lobby ---------- */
const list = () => [...rooms.values()].filter(r => r.seats.length === 1 && !r.closed).map(r => ({ code: r.code, rule: r.rule, own: r.rule > 1, v: r.seats[0].player.v, name: r.seats[0].player.name, hero: r.seats[0].hero }));
const lobby = p => send(p, { type: 'lobby', rooms: list(), urls: addresses() });
const lobbyAll = () => { for (const p of players.values()) if (!p.room?.duel) lobby(p); };
function code() { let c; do c = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random() * 24 | 0]).join(''); while (rooms.has(c)); return c; }

/* rule: 0 ready-made decks only, 1 own decks, 2 campaign decks as well */
function seat(p, m, rule) {
  if (!Object.hasOwn(HERO, m.hero)) return { error: 'Choose a hero first.' };
  if (!m.deck) return { player: p, hero: m.hero, deck: deckOf(DUEL[m.hero]) };
  const tier = deckTier(m.deck);
  if (!tier) return { error: 'This deck is not allowed. It needs 18 to 30 cards and at most three copies of a card.' };
  if (tier > rule) return { error: rule ? 'This game does not allow campaign decks.' : 'This game allows ready-made decks only.' };
  return { player: p, hero: m.hero, deck: m.deck };
}
function leave(p, why) {
  const r = p.room; if (!r) return;
  const i = r.seats.findIndex(s => s.player === p);
  if (r.duel) { r.duel.forfeit(i, why || 'quit'); r.duel.stop(); }
  p.room = null; r.closed = true;
  const other = r.seats.find(s => s.player.room === r)?.player;
  if (other) send(other, { type: 'gone' }); else rooms.delete(r.code);
}
function start(r) {
  r.duel?.stop(); r.again = [false, false];
  r.duel = new Duel(r.seats.map(s => ({ hero: s.hero, deck: [...s.deck], name: s.player.name, v: s.player.v })), (i, m) => send(r.seats[i].player, m));
}

const ACTIONS = {
  name(p, m) { p.name = clean(m.name); lobbyAll(); },
  create(p, m) {
    if (p.room) leave(p);
    let open = 0; for (const r of rooms.values()) if (r.ip === p.ip && !r.closed) open++;
    if (open >= ROOMS_PER_IP) return send(p, { type: 'error', text: 'You already have several games open. Close one and try again.' });
    const rule = [0, 1, 2].includes(m.rule) ? m.rule : m.own ? 2 : 0, s = seat(p, m, rule); if (s.error) return send(p, { type: 'error', text: s.error });
    const r = { code: code(), rule, seats: [s], duel: null, again: [false, false], ip: p.ip };
    rooms.set(r.code, r); p.room = r; send(p, { type: 'waiting', code: r.code, urls: addresses() }); lobbyAll();
  },
  join(p, m) {
    const r = rooms.get(String(m.code || '').toUpperCase());
    if (!r || r.closed || r.seats.length !== 1 || r.seats[0].player === p) return send(p, { type: 'error', text: 'This game is no longer open.' });
    const s = seat(p, m, r.rule); if (s.error) return send(p, { type: 'error', text: s.error });
    /* different versions: say so once, joining again goes ahead. Newer apps ask before they join and send any */
    const v = r.seats[0].player.v;
    if (v !== p.v && !m.any && p.warned !== r.code) {
      p.warned = r.code;
      return send(p, { type: 'error', text: `This game runs ${versionName(v)} of Wyrmgrave and you have ${versionName(p.v)}. The duel may go wrong. Both players should install the newest version from github.com/ahaemmig/Wyrmgrave. To play anyway, join again.` });
    }
    if (p.room) leave(p);
    r.seats.push(s); p.room = r; start(r); lobbyAll();
  },
  leave(p) { leave(p); lobby(p); lobbyAll(); },
  hand(p, m) { p.room?.duel?.hand(p.room.seats.findIndex(s => s.player === p), m.back); },
  act(p, m) { p.room?.duel?.act(p.room.seats.findIndex(s => s.player === p), m); },
  emote(p, m) {
    const r = p.room, now = Date.now();
    if (!r?.duel || !(m.i >= 0 && m.i < EMOTES) || now - (p.spoke || 0) < 2500) return;
    p.spoke = now; send(r.seats.find(s => s.player !== p).player, { type: 'emote', i: m.i | 0 });
  },
  again(p) {
    const r = p.room; if (!r?.duel?.g.over || r.closed) return;
    const i = r.seats.findIndex(s => s.player === p); r.again[i] = true;
    if (r.again.every(Boolean)) start(r); else send(r.seats[1 - i].player, { type: 'wants' });
  },
};

/* ---------- http ---------- */
function body(req, max = 20000) {
  return new Promise((ok, no) => {
    let s = '';
    req.on('data', d => { s += d; if (s.length > max) { no(new Error('too large')); req.destroy(); } });
    req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch (e) { no(e); } });
    req.on('error', no);
  });
}
const reply = (res, status, data) => { res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(data)); };
const goodToken = t => typeof t === 'string' && /^[0-9a-f]{32}$/.test(t);
/* a browser may call the game only from the game's own page. The desktop app and
   plain tools (curl, another server) send no Origin and are allowed, so play over
   the network and in the browser keeps working; only other websites are turned away. */
const sameOrigin = req => {
  const o = req.headers.origin;
  if (!o) return true;
  try { return new URL(o).host === req.headers.host; } catch { return false; }
};

/* the open line to one player: a stream of one JSON message per line */
function stream(req, res, m) {
  if (!goodToken(m.token)) return reply(res, 400, { error: 'bad token' });
  const ip = req.socket.remoteAddress || '?';
  let p = players.get(m.token);
  if (!p) {
    if (players.size >= MAXPLAYERS) return reply(res, 503, { error: 'full' });
    let mine = 0; for (const q of players.values()) if (q.ip === ip) mine++;
    if (mine >= SEATS_PER_IP) return reply(res, 429, { error: 'too many from here' });
    players.set(m.token, p = { token: m.token, room: null, ip });
  }
  clearTimeout(p.bye);
  if (p.res && p.res !== res) p.res.end();
  p.name = clean(m.name); p.v = isVersion(m.v) ? m.v : ''; p.res = res;
  res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
  send(p, { type: 'hello', name: p.name, v: VERSION });
  const r = p.room;
  if (r?.duel) r.duel.back(r.seats.findIndex(s => s.player === p));
  else if (r) send(p, { type: 'waiting', code: r.code, urls: addresses() });
  lobby(p);
  const beat = setInterval(() => send(p, { type: 'beat' }), 15000);
  res.on('close', () => {
    clearInterval(beat);
    if (p.res !== res) return;                       // replaced by a newer line
    p.res = null;
    if (p.room?.duel) p.room.duel.left_(p.room.seats.findIndex(s => s.player === p));
    p.bye = setTimeout(() => { if (p.room) leave(p, 'away'); players.delete(p.token); lobbyAll(); }, p.room?.duel ? 180000 : 8000);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/api/info') return reply(res, 200, { game: 'wyrmgrave', urls: addresses() });
    if (req.method === 'POST' && (url.pathname === '/api/stream' || url.pathname === '/api/do') && !sameOrigin(req)) return reply(res, 403, { error: 'no' });
    if (req.method === 'POST' && url.pathname === '/api/stream') return stream(req, res, await body(req));
    if (req.method === 'POST' && url.pathname === '/api/do') {
      const m = await body(req), p = players.get(m.token);
      if (!p) return reply(res, 401, { error: 'not connected' });
      if (Object.hasOwn(ACTIONS, m.do)) ACTIONS[m.do](p, m);
      return reply(res, 200, { ok: 1 });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return reply(res, 405, { error: 'not allowed' });
    const file = path.join(ROOT, path.normalize(decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname)));
    if (!file.startsWith(ROOT + path.sep)) return reply(res, 403, { error: 'no' });
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) return reply(res, 404, { error: 'not found' });
      const ext = path.extname(file);
      res.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': ext === '.webp' || ext === '.woff2' || ext === '.mp3' || ext === '.mp4' ? 'public, max-age=86400' : 'no-cache' });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(file).pipe(res);
    });
  } catch (e) { if (!res.headersSent) reply(res, 400, { error: 'bad request' }); else res.end(); }
});

/* start(port) resolves to the port in use; with fallback it takes the next free one */
function start_(port = WISH, fallback = false) {
  return new Promise((ok, no) => {
    const failed = e => {
      if (fallback && port !== 0 && (e.code === 'EADDRINUSE' || e.code === 'EACCES')) start_(port < WISH + 5 ? port + 1 : 0, true).then(ok, no);
      else no(e);
    };
    server.once('error', failed);
    server.listen(port, () => { server.off('error', failed); PORT = server.address().port; lan.announce(() => ({ port: PORT, rooms: list() })); ok(PORT); });
  });
}
/* is anyone fighting on this server right now? */
const busy = () => [...rooms.values()].some(r => r.duel && !r.duel.g.over && !r.closed);
/* stop() ends all games, tells the players and closes every connection */
function stop() {
  lan.quiet();
  for (const r of rooms.values()) r.duel?.stop();
  for (const p of players.values()) { clearTimeout(p.bye); const res = p.res; send(p, { type: 'closed' }); p.res = null; p.room = null; res?.end(); }
  rooms.clear(); players.clear();
  return new Promise(ok => { server.close(() => ok()); setTimeout(() => server.closeAllConnections?.(), 300); });
}
module.exports = { start: start_, stop, busy };

if (require.main === module) {
  start_(+process.argv[2] || WISH).then(() => {
    console.log(`\n  Wyrmgrave is running.\n\n  On this computer:  http://localhost:${PORT}`);
    for (const a of addresses()) console.log(`  For other players: ${a}`);
    console.log('\n  Stop it with Ctrl+C.\n');
  }, e => {
    console.error(e.code === 'EADDRINUSE' ? `Port ${+process.argv[2] || WISH} is already in use. Try another one, for example: npm start -- 3001` : e.message);
    process.exit(1);
  });
}
