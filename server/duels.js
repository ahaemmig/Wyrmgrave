/* One duel between two players. The rules run here, never in the browser:
   each player is only ever sent what they are allowed to see. */
const R = require('../public/js/rules.js');
const { HERO, DUEL, deckOf, newDuel, makeEngine, shuffle } = R;

const TURN_MS = +process.env.TURN_SECONDS * 1000 || 100000;   // time for one turn
const AWAY_MS = +process.env.AWAY_SECONDS * 1000 || 60000;    // time to come back after losing the connection

/* everything is stored from side 0's point of view; player 1 gets it mirrored */
const side = (v, s) => (v ? 1 - s : s);
const target = (v, t) => (v && (t === 'h0' || t === 'h1') ? 'h' + (1 - t[1]) : t);
const result = (v, r) => (v && r ? { win: 'lose', lose: 'win' }[r] || r : r);

/* the board as player v sees it: own hand, but only the number of cards in the other hand and both decks */
function view(g, v) {
  const p = s => {
    const q = g.p[side(v, s)];
    return { ...q, deck: q.deck.map(() => 0), hand: s ? q.hand.map(() => 0) : q.hand };
  };
  return { ...g, act: side(v, g.act), over: result(v, g.over), p: [p(0), p(1)] };
}

/* what each engine event looks like for player v */
const casts = new WeakMap();
let castNo = 0;
const EVENT = {
  sync: () => [],
  reveal: (v, s, c) => [side(v, s), c],
  arrive: (v, s, x) => [side(v, s), x],
  cast: (v, s, o, x, L) => {
    if (!casts.has(o)) casts.set(o, ++castNo);
    return [side(v, s), { ...o, t: target(v, o.t), cid: casts.get(o) }, x, L.map(t => target(v, t))];
  },
  hurt: (v, H, src) => [H.map(([t, n, k]) => [target(v, t), n, k]), src],
  heal: (v, t, n) => [target(v, t), n],
  buff: (v, L, x) => [L, x],
  freeze: (v, L) => [L],
  stone: (v, L) => [L],
  armor: (v, s, n) => [side(v, s), n],
  morph: (v, a, b) => [a, b],
  die: (v, D) => [D.map(d => ({ s: side(v, d.s), i: d.i, x: d.x }))],
  draw: (v, s, c) => [side(v, s), side(v, s) ? 0 : c],
  burnt: (v, s, c) => [side(v, s), side(v, s) ? 0 : c],
  reshuffle: (v, s, n) => [side(v, s), n],
  charm: (v, s, x) => [side(v, s), x],
  steal: (v, s) => [side(v, s)],
  power: (v, s, w) => [side(v, s), w],
  turn: (v, s) => [side(v, s)],
  over: (v, r) => [result(v, r)],
  fuse: (v, s, a, b, r) => [side(v, s), a, b, r],
  fused: (v, s, b, r) => [side(v, s), b, r],
  rise: (v, s, x) => [side(v, s), x],
  raise: (v, s) => [side(v, s)],
  bounce: (v, s, x) => [side(v, s), x],
  arc: (v, a, b) => [target(v, a), target(v, b)],
  attack: (v, x, t) => [x, target(v, t)],
};

class Duel {
  /* players: [{ hero, deck, name, v }, …], v is the version of the player's game; send(i, message) delivers to player i */
  constructor(players, send) {
    const swap = Math.random() < 0.5;                 // who goes first is random
    this.seat = swap ? [1, 0] : [0, 1];               // seat[player] = side in the engine
    this.players = players;
    this.send = send;
    this.work = Promise.resolve();
    this.away = [null, null];
    const bySide = swap ? [players[1], players[0]] : players;
    this.g = newDuel(...bySide.map(p => ({ hero: p.hero, deck: p.deck })));
    this.kept = [false, false];                       // opening hand chosen, by side
    this.engine = makeEngine(this.g, this.recorder());
    this.reset();
    for (const i of [0, 1]) this.sync(i);
    this.clock();
  }

  /* collect engine events for both sides; an attack holds the events of its own strike */
  reset() { this.out = [[], []]; this.last = ['', '']; this.into = this.out; }
  recorder() {
    const add = (k, a) => {
      const made = [];
      for (const v of [0, 1]) {
        const e = { k, a: EVENT[k](v, ...a) };
        const s = JSON.stringify(view(this.g, v));
        if (s !== this.last[v]) { e.s = JSON.parse(s); this.last[v] = s; }
        made[v] = JSON.parse(JSON.stringify(e));
        this.into[v].push(made[v]);
      }
      return made;
    };
    return new Proxy({}, {
      get: (_, k) => async (...a) => {
        if (k !== 'attack') { if (EVENT[k] && k !== 'phase') add(k, a); return; }
        const [x, t, strike] = a, e = add(k, [x, t]), outer = this.into;
        this.into = e.map(q => (q.c = []));
        await strike();
        this.into = outer;
      },
    });
  }

  info(i) {
    const me = this.seat[i], other = this.players[1 - i];
    return { phase: this.g.over ? 'over' : this.kept.every(Boolean) ? 'play' : 'hand', kept: this.kept[me], foe: other.name, foeV: other.v, first: me === 0, ms: this.left() };
  }
  left() { return Math.max(0, (this.deadline || 0) - Date.now()); }
  sync(i) { this.send(i, { type: 'state', view: view(this.g, this.seat[i]), ...this.info(i) }); }

  clock() {
    clearTimeout(this.timer);
    if (this.g.over) return;
    this.deadline = Date.now() + TURN_MS;
    this.timer = setTimeout(() => this.do(async () => {
      if (!this.kept.every(Boolean)) { for (const s of [0, 1]) if (!this.kept[s]) this.keep(s, []); await this.begin(); }
      else await this.pass(this.g.act);
    }), TURN_MS + 1500);
  }

  /* one thing at a time, then tell both players what happened */
  do(job) {
    this.work = this.work.then(async () => {
      if (this.g.over && this.told) return;
      const turn = this.g.turn * 2 + this.g.act, phase = this.kept.every(Boolean);
      this.reset(); this.by = null;
      const ok = await job();
      if (this.g.turn * 2 + this.g.act !== turn || phase !== this.kept.every(Boolean)) this.clock();
      if (this.g.over) { this.told = true; clearTimeout(this.timer); }
      for (const i of [0, 1]) {
        const s = this.seat[i];
        this.send(i, { type: 'events', list: this.out[s], view: view(this.g, s), ...this.info(i), refused: ok === false && this.by === i });
      }
    }).catch(e => console.error('duel error', e));
    return this.work;
  }

  /* swap the chosen cards of the opening hand */
  keep(s, back) {
    const p = this.g.p[s], out = new Set(back), old = p.hand.filter(c => out.has(c.u));
    p.hand = p.hand.filter(c => !out.has(c.u));
    for (let i = 0; i < old.length; i++) p.hand.push(p.deck.pop());
    p.deck.push(...old); shuffle(p.deck);
    this.kept[s] = true;
  }
  async begin() { if (this.kept.every(Boolean) && !this.g.turn) await this.engine.begin(0); }
  async pass(s) { await this.engine.end(s); if (!this.g.over) await this.engine.begin(1 - s); }

  hand(i, back) {
    const s = this.seat[i];
    if (this.kept[s] || !Array.isArray(back)) return;
    this.do(async () => { if (!this.kept[s]) this.keep(s, back.filter(Number.isInteger)); await this.begin(); });
  }
  act(i, m) {
    const s = this.seat[i], E = this.engine;
    this.do(async () => {
      this.by = i;
      if (!this.kept.every(Boolean) || this.g.act !== s || this.g.over) return false;
      const t = m.t === 'h0' || m.t === 'h1' ? target(s, m.t) : Number.isInteger(m.t) ? m.t : null;
      switch (m.k) {
        case 'play': return E.play(s, m.u, t);
        case 'attack': return E.attack(s, m.u, t);
        case 'fuse': return E.fuse(s, m.u, t);
        case 'power': return E.power(s, t);
        case 'end': return this.pass(s);
        default: return false;
      }
    });
  }
  /* player i loses at once: gave up or stayed away */
  forfeit(i, why) {
    if (this.g.over) return;
    this.g.over = this.seat[i] ? 'win' : 'lose';
    clearTimeout(this.timer); this.told = true;
    for (const j of [0, 1]) this.send(j, { type: 'forfeit', view: view(this.g, this.seat[j]), why, ...this.info(j) });
  }
  left_(i) {
    if (this.g.over) return;
    this.send(1 - i, { type: 'away', away: true, ms: AWAY_MS });
    clearTimeout(this.away[i]);
    this.away[i] = setTimeout(() => this.forfeit(i, 'away'), AWAY_MS);
  }
  back(i) {
    clearTimeout(this.away[i]); this.away[i] = null;
    this.send(1 - i, { type: 'away', away: false });
    this.sync(i);
  }
  stop() { clearTimeout(this.timer); this.away.forEach(clearTimeout); }
}

module.exports = { Duel, HERO, DUEL, deckOf };
