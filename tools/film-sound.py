"""Makes public/music/film.mp3: every sound of the opening film in one stereo track, in step with public/js/film.js.
A few free recordings (tools/film-sounds, sources in SOURCES.md there) carry the beasts, fire, steel, thunder and rain;
wind, wings, drums, breath and the rest are built here from noise and damped oscillations. All stand in one large hall. Needs numpy, scipy and ffmpeg:  python3 tools/film-sound.py
The narrator (tools/film-sounds/voice.flac) is cut into his phrases and laid on the captions; the effects step back for him,
and film.js does the same with the music (VOICE there = SPOKEN here)."""
import os, subprocess, sys
import numpy as np
from scipy.signal import fftconvolve, lfilter, butter, sosfilt

SR, END, BAR = 44100, 60.6, 48 / 17
BEAT = BAR / 4
CUT = [n * BAR for n in (0, 3, 6, 9, 12, 16, 19)]
HERO = [CUT[4] + k * BEAT for k in (0, 1, 3, 5, 7)]          # the same beats as in film.js
R = np.random.default_rng(7)
N = int(END * SR)
# where each phrase stands in the recording (from, to) and when it is heard in the film
SPOKEN = [(0, 2.42, 2.30), (3.04, 5.30, 5.15), (6.22, 8.76, 9.45), (9.76, 12.47, 12.50), (14.41, 15.85, 17.85), (17.49, 21.80, 20.88),
          (22.94, 25.74, 26.15), (26.71, 28.33, 29.15), (28.89, 29.77, 31.30), (31.39, 33.90, 34.80), (34.82, 35.81, 40.75), (36.89, 38.20, 46.15), (39.35, 41.17, 51.15)]
dry, wet = np.zeros((N + SR * 8, 2)), np.zeros((N + SR * 8, 2))


# ---------- tools ----------
def db(x): return 10 ** (x / 20)
def tm(s): return np.arange(int(s * SR)) / SR
def keys(t, a): return np.interp(t, [k[0] for k in a], [k[1] for k in a])
def lp(x, f, n=2): return sosfilt(butter(n, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, n=2): return sosfilt(butter(n, f, 'high', fs=SR, output='sos'), x)
def unit(x): return x / (np.abs(x).max() + 1e-9)


def slow(n, rate, lo=0., hi=1.):
    """a value that wanders between lo and hi, about `rate` turns a second"""
    k = max(4, int(n / SR * rate) + 4)
    p = R.random(k)
    x = np.linspace(0, k - 3.001, n)
    i, f = x.astype(int), x % 1
    f = f * f * (3 - 2 * f)
    return lo + (hi - lo) * (p[i] * (1 - f) + p[i + 1] * f)


def paint(s, shape, win=2048):
    """noise with a painted spectrum: shape(t, f) gives the strength of every frequency at every moment"""
    n, hop = int(s * SR), win // 4
    x = R.standard_normal(n + win * 2)
    w = np.hanning(win + 1)[:-1]
    f = np.fft.rfftfreq(win, 1 / SR) + 1e-6
    st = np.arange(0, n + win, hop)
    X = np.fft.rfft(np.stack([x[i:i + win] * w for i in st]), axis=1)
    X *= shape(np.clip((st - win / 2)[:, None] / SR, 0, s), f[None, :])
    y, o = np.fft.irfft(X, axis=1) * w, np.zeros(n + win * 2)
    for k, i in enumerate(st):
        o[i:i + win] += y[k]
    return o[win // 2:win // 2 + n] / 1.5


def band(f, c, q): return np.exp(-.5 * (np.log2(f / c) * q) ** 2)            # a hump around c, q = how narrow
def below(f, c, k=2): return 1 / (1 + (f / c) ** (2 * k)) ** .5
def above(f, c, k=2): return 1 / (1 + (c / f) ** (2 * k)) ** .5


def put(at, x, gain=0., pan=0., hall=-12., pan2=None):
    """lay x into the film: gain and hall in dB, pan from -1 (left) to 1 (right), pan2 = where it travels to"""
    i = int(at * SR)
    if i < 0: x, i = x[-i:], 0
    x = x[:len(dry) - i]
    p = np.linspace(pan, pan if pan2 is None else pan2, len(x))
    a = (p + 1) * np.pi / 4
    y = np.stack([np.cos(a), np.sin(a)], 1) * x[:, None] * db(gain)
    dry[i:i + len(x)] += y
    wet[i:i + len(x)] += y * db(hall)


def wide(at, make, gain=0., hall=-14.):
    """two different takes left and right: a sound that stands all around"""
    for p in (-.85, .85): put(at, make(), gain - 2, p, hall)


def ends(x, a, b):
    n, i, o = len(x), int(a * SR), int(b * SR)
    e = np.ones(n)
    if i: e[:i] = np.sin(np.linspace(0, np.pi / 2, i)) ** 2
    if o: e[n - o:] *= np.cos(np.linspace(0, np.pi / 2, o)) ** 2
    return x * e


def rec(name, speed=1., a=0., b=None):
    """a recording from tools/film-sounds; a slower one also sounds deeper and larger"""
    q = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'film-sounds', name + '.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(q, '<f4').astype(float)[int(a * SR):None if b is None else int(b * SR)]
    n = int(len(x) / speed)
    return unit(np.interp(np.arange(n) * speed, np.arange(len(x)), x))


def layer(s, *parts):
    """several sounds as one: (start, sound, gain in dB)"""
    y = np.zeros(int(s * SR))
    for at, x, g in parts:
        i = int(at * SR)
        x = x[:len(y) - i]
        y[i:i + len(x)] += x * db(g)
    return y


# ---------- the sounds ----------
def wind(s, howl=.5, high=0., gust=.35):
    n = int(s * SR)
    g, c1, c2 = slow(n, gust, .25, 1), slow(n, .5, 230, 430), slow(n, .4, 520, 900)
    def shape(t, f):
        i = np.minimum((t * SR).astype(int), n - 1)
        a = g[i]
        return a * (below(f, 260 + 500 * a, 1) * above(f, 60) * .5 + howl * band(f, c1[i], 5) * a + howl * .5 * band(f, c2[i], 6) * a ** 2
                    + high * band(f, 1500 + 900 * a, 1.6) * .35)
    return paint(s, shape, 4096)


def fire(s, size=1., crackle=1.):
    n = int(s * SR)
    fl = slow(n, 9, .35, 1) * slow(n, 2.2, .6, 1)
    body = paint(s, lambda t, f: below(f, 210 * size, 1) * above(f, 45) + .10 * band(f, 900, .9)) * fl
    hiss = paint(s, lambda t, f: above(f, 2500) * below(f, 8000) * .05) * slow(n, 6, .3, 1)
    c = np.zeros(n + SR)
    for _ in range(R.poisson(17 * s * crackle)):
        i, d, f0, a = R.integers(n), R.uniform(.002, .012), np.exp(R.uniform(np.log(600), np.log(4200))), min(R.pareto(1.5) * .06, .9)
        t = tm(d * 6)
        c[i:i + len(t)] += a * np.exp(-t / d) * (np.sin(2 * np.pi * f0 * t + R.random() * 6) * .6 + R.standard_normal(len(t)) * .5)
    a = R.uniform(0, max(.01, 14.5 - s))
    return rec('campfire-1', 1, a, a + s + .02)[:n] * .55 * fl + body * .5 + hiss * .6 + lp(c[:n], 6500, 1) * 2.4


def ignite(s=1.1, size=1.):
    """something large catches fire: the air is drawn in, then the flame stands"""
    x = paint(s, lambda t, f: below(f, keys(t, [(0, 90), (.10, 1100 * size), (.35, 520), (s, 130)]), 1.5) * above(f, 40))
    t = tm(s)
    x = x * keys(t, [(0, 0), (.07, 1), (.22, .75), (.5, .32), (s, 0)]) * slow(len(x), 14, .65, 1)
    return x + .55 * np.sin(2 * np.pi * np.cumsum(keys(t, [(0, 82), (.4, 44), (s, 36)])) / SR) * np.exp(-t / .16) * np.minimum(t / .015, 1)


def wing(s=.62):
    """one beat of a leather wing the size of a barn"""
    t = tm(s)
    x = paint(s, lambda t, f: below(f, keys(t, [(0, 160), (.16, 620), (s, 120)]), 1.4) * above(f, 45))
    x *= keys(t, [(0, 0), (.15, 1), (.25, .55), (s, 0)])
    x *= 1 - .45 * keys(t, [(0, 0), (.18, 1), (.45, 0)]) * (.5 + .5 * np.sin(2 * np.pi * 27 * t + 3 * np.sin(9 * t)))
    return x + .35 * np.sin(2 * np.pi * np.cumsum(keys(t, [(0, 34), (.15, 52), (s, 34)])) / SR) * keys(t, [(0, 0), (.15, 1), (.42, 0)])


def drum(f=52., s=1.8, hard=.5):
    t, y = tm(s), 0
    for k, a, d in ((1, 1, .42), (1.59, .42, .22), (2.14, .25, .15), (2.65, .14, .11), (3.5, .08, .07)):
        y = y + a * np.sin(2 * np.pi * np.cumsum(f * k * (1 + .55 * np.exp(-t / .028))) / SR) * np.exp(-t / d)
    hit = lp(R.standard_normal(len(t)), 900) * np.exp(-t / .02) * hard * 2.2
    return unit((y + hit) * np.minimum(t / .003, 1))


def drawn(x, s):
    """the hall of a blow, played backwards: the air is sucked in before it lands"""
    y = unit(fftconvolve(x, hall_ir(2.2)[:, 0])[:int(s * SR)])[::-1]
    return y * np.linspace(0, 1, len(y)) ** 1.6


def heart():
    def thud(f, d):
        t = tm(.5)
        return np.sin(2 * np.pi * np.cumsum(f * (1 + .8 * np.exp(-t / .03))) / SR) * np.exp(-t / d) * np.minimum(t / .012, 1) + lp(R.standard_normal(len(t)), 130) * np.exp(-t / .05) * 1.2
    x = np.zeros(int(.9 * SR))
    a, b = thud(41, .11), thud(50, .07) * .62
    x[:len(a)] += a
    i = int(.2 * SR)
    x[i:i + len(b)] += b
    return unit(x)


def throat(s, pitch, open_, rough=.6, air=.5, sub=.5, seed=0):
    """a very large animal: vocal folds that flutter unevenly, a long throat, and much air"""
    n = int(s * SR)
    t = tm(s)
    f0 = keys(t, pitch) * (1 + .05 * (slow(n, 7) - .5) + .10 * (slow(n, 31) - .5))
    ph = np.cumsum(f0) / SR
    saw = lambda p: 2 * (p % 1) - 1
    v = saw(ph) + sub * saw(ph / 2 + .3) + .5 * saw(ph * 1.013 + .1) + .4 * saw(ph * 1.51)
    v = np.tanh(v * 1.4 + .9 * lp(R.standard_normal(n), 400))
    v *= 1 - rough * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(slow(n, 5, 19, 34)) / SR)) * slow(n, 4, .5, 1)
    v += air * hp(R.standard_normal(n), 250) * (.35 + .65 * np.clip(-saw(ph), 0, 1))
    op = keys(t, open_)
    # the mouth: painted over the finished voice, frame by frame
    win, hop = 2048, 512
    w, o = np.hanning(win + 1)[:-1], np.zeros(n + 2 * win)
    x, f = np.concatenate([np.zeros(win), v, np.zeros(win)]), np.fft.rfftfreq(win, 1 / SR) + 1e-6
    for i in range(0, n + win, hop):
        k = op[min(max(i - win // 2, 0), n - 1)]
        m = band(f, 105 + 80 * k, 1.7) + (.35 + .65 * k) * band(f, 270 + 330 * k, 2.2) + .75 * k * band(f, 760 + 520 * k, 2.4) + .28 * k * band(f, 2100 + 500 * k, 2.2) + .05 * k * above(f, 3000) * below(f, 6500)
        o[i:i + win] += np.fft.irfft(np.fft.rfft(x[i:i + win] * w) * m) * w
    return unit(o[win:win + n])


def roar(s=3.6, far=False):
    """three beasts, slowed down until they are as large as a hill, over a throat of our own"""
    t = tm(s)
    own = throat(s, [(0, 41), (.35, 74), (s, 33)], [(0, 0), (.3, .7), (s, 0)], .8, .3, .9) * keys(t, [(0, 0), (.32, 1), (s * .6, .7), (s, 0)])
    x = layer(s, (0, rec('roar-3', .62), 0), (.06, rec('roar-1', .74), -2), (.02, rec('roar-2', .88), -4), (.05, rec('roar-5', .5), -3), (0, own, -5))
    x = np.tanh(unit(ends(x, .03, s * .35)) * 2.1)
    return unit(lp(x, 900) if far else x)


def breath(s, into=True):
    e = keys(tm(s), [(0, 0), (s * (.62 if into else .16), 1), (s * .85, .55), (s, 0)])
    sh = (lambda t, f: band(f, keys(t, [(0, 210), (s, 430)]), 1.6) + .5 * band(f, keys(t, [(0, 700), (s, 1250)]), 2)) if into else (lambda t, f: band(f, keys(t, [(0, 330), (s, 150)]), 1.4) + .35 * band(f, keys(t, [(0, 950), (s, 480)]), 2))
    x = paint(s, sh) * e * slow(int(s * SR), 12, .7, 1)
    return x if into else x + throat(s, [(0, 44), (s, 31)], [(0, .25), (s, 0)], .85, .3, .6) * e * .33


def creak(s=1.3, lo=11, hi=34):
    """old bone or timber under load: it sticks and slips"""
    n, x = int(s * SR), np.zeros(int(s * SR))
    p = np.cumsum(keys(tm(s), [(0, lo), (s * .7, hi), (s, lo)]) * slow(n, 6, .6, 1.4)) / SR
    x[np.flatnonzero(np.diff(np.floor(p)) > 0)] = 1
    y = np.zeros(n)
    for f, d, a in ((190, .02, 1), (415, .014, .8), (730, .009, .5), (1180, .006, .3)):
        t = tm(d * 7)
        y += a * fftconvolve(x, np.sin(2 * np.pi * f * t) * np.exp(-t / d))[:n]
    return unit(y) * keys(tm(s), [(0, 0), (s * .5, 1), (s, 0)])


def ring(f, parts, s=3., soft=.004):
    t, y = tm(s), 0
    for k, a, d in parts:                                                     # every tone is three that rub against each other, as in real metal
        for q in (-.0021, .0004, .0027):
            y = y + a * np.sin(2 * np.pi * f * k * (1 + q * R.uniform(.6, 1.4)) * t + R.random() * 6) * np.exp(-t / (d * R.uniform(.7, 1.1)))
    return unit(y * np.minimum(t / soft, 1))


def steel():
    """a long blade leaves its sheath"""
    r = ring(1, [(f, a, d) for f, a, d in ((1870, .5, .5), (2960, 1, .42), (4420, .7, .3), (5210, .5, .24), (7030, .3, .16))], 1.6, .02)
    return unit(layer(2.2, (0, rec('drawKnife1', .62), 0), (.16, rec('drawKnife2', .7), -3), (.42, r, -17)))


def chain(s=1.4):
    """heavy links drawn over stone"""
    P, t = [], 0.
    while t < s - .3:
        P.append((t, rec(R.choice(['chain-3', 'chain-4']), R.uniform(.55, .8)), -9 * t / s - R.uniform(0, 5)))
        t += R.uniform(.16, .34)
    return unit(lp(layer(s + .8, *P), 5200))


def whisper(s=2.2):
    """breath over many dead lips: no word can be understood"""
    n = int(s * SR)
    a, b, sy = slow(n, 5, 420, 900), slow(n, 6, 1000, 2100), slow(n, 7) ** 1.7
    ix = lambda t: np.minimum((t * SR).astype(int), n - 1)
    return ends(paint(s, lambda t, f: sy[ix(t)] * (band(f, a[ix(t)], 4) + .8 * band(f, b[ix(t)], 5) + .12 * band(f, 4200, 2)), 1024), s * .3, s * .5)


def thunder(s=3.4, near=.5):
    t, n = tm(s), int(s * SR)
    x = paint(s, lambda t, f: below(f, keys(t, [(0, 1500 * near + 200), (.25, 420), (1.2, 170), (s, 80)]), 1.3) * above(f, 28), 4096)
    e = np.zeros(n)
    for at, a, d in [(0, 1, .22), (.09, .8, .3), (.32, .75, .5), (.7, .6, .6), (1.25, .5, .8), (1.9, .3, .7)]:
        i = int(at * SR)
        e[i:] += a * np.exp(-t[:n - i] / d) * np.minimum(t[:n - i] / .012, 1)
    x = unit(ends(x * e * slow(n, 13, .55, 1), 0, .8))
    return unit(layer(s, (0, rec('thunder-1', .85, .45), 0), (0, x, -2)))


def rain(s): return rec('rain-1', .9, (a := R.uniform(0, 14 - s)), a + s)


def shimmer(s=2.4):
    """cold light in a hand: air through glass"""
    x, t = 0, tm(s)
    for f, a in ((587.3, .8), (880, 1), (1174.7, .7), (1760, .5), (2349, .3), (2637, .16)):
        x = x + a * (paint(s, lambda t, F, f=f: band(F, f, 26), 4096) * 5 ) * slow(len(t), 5, .1, 1)
    return unit(ends(x, .3, s * .55))


def flick():
    """one card through the air"""
    s = R.uniform(.16, .26)
    c = R.uniform(1100, 2300)
    return unit(paint(s, lambda t, f: band(f, keys(t, [(0, c * .7), (s * .4, c * 1.5), (s, c * .6)]), 1.3), 512) * keys(tm(s), [(0, 0), (s * .35, 1), (s, 0)]) * (1 - .6 * (.5 + .5 * np.sin(2 * np.pi * R.uniform(24, 40) * tm(s)))))


def stream(s):
    """the dragon's fire: a wall of burning air"""
    n = int(s * SR)
    fl = slow(n, 11, .6, 1)
    x = paint(s, lambda t, f: below(f, 480, .8) * above(f, 40) + .30 * band(f, 850, 1) + .07 * above(f, 1800) * below(f, 5200)) * fl
    return np.tanh(x * 1.6)


def hall_ir(s=3.4):
    t = tm(s)
    y = np.zeros((len(t), 2))
    for ch in (0, 1):
        for lo, hi, d in ((40, 300, .62), (300, 1200, .55), (1200, 3500, .36), (3500, 8000, .18)):
            y[:, ch] += sosfilt(butter(2, (lo, hi), 'band', fs=SR, output='sos'), R.standard_normal(len(t))) * np.exp(-t / d)
    y *= np.minimum(t / .035, 1)[:, None]
    return y / np.sqrt((y ** 2).sum(0))


# ---------- the film ----------
def film():
    # 1  the old road leads through the ribs of something that died there
    wide(0, lambda: ends(wind(9.0, .75), 2.2, .9), -9)
    put(3.05, layer(1.6, (0, creak(1.5, 9, 24), 0), (.2, rec('creak1', .42), -2)), -25, -.55, -1)
    put(5.75, layer(2.1, (0, creak(1.2, 12, 30), 0), (.1, rec('creak2', .45), -1)), -24, .5, -2)
    for at, p in ((4.55, -.8), (6.3, .8), (7.45, -.7)):                       # a rib passes close by
        s = .95
        put(at - .5, paint(s, lambda t, f: below(f, 520) * above(f, 70)) * keys(tm(s), [(0, 0), (.5, 1), (s, 0)]) ** 2, -17, p * .4, -16, p)
    put(CUT[1] - .95, drawn(drum(48), .95), -15, 0, -14)
    # 2  the bones are a mountain now, and a king kneels at its foot
    wide(CUT[1] - .05, lambda: ends(wind(8.7, .45, .8, .3), .15, 2.2), -10)
    put(CUT[1], drum(44, 2.4, .2), -15, 0, -5)
                                                                               # leather and mail as they kneel
    for k in range(5): put(CUT[1] + 3.1 + k * .17, lp(rec(('cloth1', 'clothBelt')[k % 2], R.uniform(.6, .8)), 3200), -29, -.6 + .3 * k, -4)
    put(16.60, ring(293.7, [(1, .7, .9), (2.83, 1, .7), (5.42, .5, .4), (8.77, .2, .2)], 3), -30, 0, 1)       # the crown touches his brow
    put(16.60, drum(46, 2.6, .25), -11, 0, -4)
    # 3  black; a heart; it breathes; two eyes; the crown takes fire
    for i, at in enumerate((17.65, 18.35, 19.06)): put(at, heart(), -9 + i, 0, -22)
    put(19.62, breath(1.5), -15, -.1, -14)
    put(21.12, breath(1.55, False), -11, .1, -12)
    put(22.52, ignite(1.4, 1.25), -5, 0, -12)
    put(22.6, ends(fire(3.1, 1, 1.2), .25, .5), -14, 0, -20)
    put(23.6, throat(1.9, [(0, 38), (1, 45), (1.9, 34)], [(0, .1), (1, .3), (1.9, 0)], .85, .25, .7) * keys(tm(1.9), [(0, 0), (.6, 1), (1.9, 0)]), -17, 0, -12)
    # 4  a shadow crosses the land, and the land burns behind it
    w0, k = CUT[3], 0
    for at in np.arange(.12, 6.6, 2 * np.pi / 7.2):                            # wings, moving off to the right and away
        q = at / 6.6
        put(w0 + at, wing(), -6 - 14 * q, -.55 + 1.1 * q, -16 + 12 * q)
    wide(w0, lambda: ends(wind(8.6, .25), .3, .5), -17)
    for at, p, g, z in ((.55, -.5, -8, 1.2), (.86, -.2, -13, 1), (1.12, .1, -14, .9), (2.34, -.45, -11, 1.1), (2.65, .1, -14, .9), (3.05, .35, -12, 1), (3.18, .6, -15, .9), (4.4, -.1, -16, .8), (4.6, .45, -15, .9), (4.8, .2, -17, .8)):
        put(w0 + at, ignite(1.1, z), g, p, -10 - g / 4)
    for p in (-.75, 0, .75): put(w0 + .5, ends(fire(8.0, 1.1, .7), 1.6, .45), -18, p, -16)
    put(32.1, roar(2.6, True), -20, .5, 3, .8)                                      # far off, over the mountain
    put(CUT[4] - .8, drawn(drum(52), .8), -14, 0, -14)
    # 5  the five
    for i, at in enumerate(HERO): put(at, drum((58, 55, 52, 49, 46)[i], 1.6, .45), -10, 0, -7)
    put(HERO[0] + .05, steel(), -23, -.5, -7)
    put(HERO[1] + .02, shimmer(), -23, -.3, -4)
    put(HERO[2] + .02, ignite(1.0, .8), -13, 0, -12)
    put(HERO[2] + .12, chain(1.3), -23, 0, -9)
    put(HERO[3] + .05, whisper(2.4), -18, .3, -1)
    put(HERO[3], ends(wind(2.6, 1.2, 0, 1), .3, 1.2), -17, .3, -6)
    put(HERO[4] + .04, thunder(3.6, .8), -8, .5, -9)
    wide(HERO[4], lambda: ends(rain(4.2), .4, 1.6), -27, -30)
    put(42.35 - 1.1, drawn(drum(46), 1.1), -13, 0, -14)
    put(42.35, drum(46, 2.6, .6), -5, 0, -4)
    put(42.35, drum(69, 1.6, .5), -13, -.4, -6); put(42.37, drum(65, 1.6, .5), -13, .4, -6)
    wide(43.0, lambda: ends(wind(3.6, .3), .9, .9), -18)
    # 6  the dragon, the breath, and the names that answer
    wide(CUT[5], lambda: ends(wind(3.2, .3), .3, .9), -15)
    put(46.35, breath(1.55), -7, .25, -13)                                     # it draws breath
    put(47.84, roar(3.6), -5, .2, -7)
    put(47.95, drum(42, 2.2, .2), -12, 0, -6)
    for i in range(14): put(48.35 + i * 5 % 14 * .115 + R.uniform(0, .03), flick(), -27 + R.uniform(-3, 1), R.uniform(-.8, .5), -14)
    put(48.3, rec('card-fan-1', .8), -25, -.3, -14)
    for i in range(7): put(48.95 + i * .27, flick(), -23, .75 if i % 2 else -.75, -16)
    put(49.33, ignite(1.0, 1.6), -5, .25, -13)
    wide(49.38, lambda: ends(stream(4.32), .22, .10), -9, -18)
    put(50.85, drum(50, 2.2, .7), -5, -.2, -5)                                 # the fire breaks on the wall of cards
    put(50.88, ring(146.8, [(1, 1, 1.1), (2.02, .8, .9), (3.4, .5, .6), (5.1, .3, .4)], 2.5, .05), -25, -.2, -2)
    wide(50.9, lambda: ends(fire(2.85, .8, 2.), .1, .1), -15, -18)
    put(CUT[6] - 1.7, drawn(drum(44, 2.6), 1.7), -7, 0, -14)
    # 7  the smoke clears
    put(CUT[6], drum(41, 3.2, .7), -3, 0, -3)
    put(CUT[6] + .01, thunder(4.6, .35), -9, 0, -7)
    put(CUT[6], ignite(1.6, 1.5), -7, 0, -9)
    for p in (-.6, .6): put(CUT[6] + .2, ends(fire(6.6, .9, .8), .8, 3.6), -19, p, -18)
    wide(CUT[6] + .8, lambda: ends(wind(6.0, .35), 1.5, 3.2), -19)


def voice():
    """the narrator: a little warmer and nearer, every phrase equally loud, in the same hall"""
    q = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'film-sounds', 'voice.flac'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(q, '<f4').astype(float)
    y, duck = np.zeros(len(dry)), np.zeros(len(dry))
    for a, b, at in SPOKEN:
        p = ends(hp(x[int(a * SR):int(b * SR)], 65), .012, .03)
        p = p + .35 * lp(p, 190)
        e = np.sqrt(lp(p ** 2, 9, 1).clip(1e-9))                               # gentle levelling
        p = p * (np.maximum(e, .02) / .1) ** -.35
        loud = np.sqrt((p[np.abs(p) > np.abs(p).max() * .05] ** 2).mean())
        p = np.tanh(p / loud * .24 * (1.2 if at > 46 else 1)) * .9
        i = int(at * SR)
        y[i:i + len(p)] += p
        duck[max(0, i - int(.12 * SR)):i + len(p)] = 1
    k = int(.22 * SR)
    duck = np.convolve(duck, np.hanning(k) / np.hanning(k).sum(), 'same') if k < 2000 else fftconvolve(duck, np.hanning(k) / np.hanning(k).sum(), 'same')
    return y, duck.clip(0, 1)


def master(x, ir, out, under=4):
    """the narrator on top, the rest `under` dB lower while he speaks, a soft ceiling, and into the file"""
    y, duck = voice()
    y, duck = y[:len(x)], duck[:len(x)]
    x = x * db(-under * duck)[:, None] + np.stack([y + db(-15) * fftconvolve(y, ir[:, c])[:len(y)] for c in (0, 1)], 1)
    x = np.stack([hp(x[:, c], 28) for c in (0, 1)], 1)[:N]
    x[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR))[:, None]
    lim = db(-3.6)                                                              # nothing clips
    x = np.where(np.abs(x) > lim * .7, np.sign(x) * (lim * .7 + lim * .3 * np.tanh((np.abs(x) - lim * .7) / (lim * .3))), x)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '128k', out], stdin=subprocess.PIPE)
    p.communicate(x.astype('<f4').tobytes())
    if p.returncode: sys.exit(p.returncode)


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'public', 'music', 'film.mp3')
    film()
    ir = hall_ir()
    x = dry + np.stack([fftconvolve(wet[:, c], ir[:, c])[:len(dry)] for c in (0, 1)], 1)
    master(x * db(-2.2), ir, out)
