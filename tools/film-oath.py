"""Cuts the film before Act III:  python tools/film-oath.py <folder with the five clips>
Makes public/art/film/oath.mp4: the pictures, the sound of the clips and the Archangel's voice (film-sounds/oath-*.mp3).
The music is not in it, the game plays it below. Times of the captions: SAY in js/oath.js.
Needs numpy, scipy and ffmpeg. The clips themselves are too big for the repository."""
import importlib.util, os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
s = importlib.util.spec_from_file_location('sound', os.path.join(HERE, 'film-sound.py'))
S = importlib.util.module_from_spec(s); sys.dont_write_bytecode = True; s.loader.exec_module(S)
SR = S.SR
# clip, its length in the film, from and to which second its own sound is used, how loud (LUFS). Where the Archangel's lips
# move, the clip speaks as well: there his own recording takes over, with wind and fire made here.
CLIPS = [('kneel', 11.375, 0, 3.95, -25), ('pit', 11, 0, 11, -23), ('lords', 9, 0, 9, -21), ('hound', 5, 0, 5, -19), ('order', 8, 4.3, 8, -25)]
# clip, second in it, recording, from, to, tempo: every phrase lies where the lips say it (found by comparing the two voices)
SAYS = [('kneel', 4.02, 'kneel', 3.58, 5.35, 1 / .85), ('kneel', 5.54, 'kneel', 5.77, 7.10, 1 / .9), ('kneel', 7.76, 'kneel', 8.38, 10.29, 1 / .95),
        ('kneel', 9.67, 'kneel', 10.70, 11.52, 1 / .95), ('pit', 1.0, 'tell', .2, 2.05, 1), ('pit', 4.0, 'tell', 3.02, 7.11, 1), ('pit', 8.3, 'tell', 7.96, 10.65, 1),
        ('lords', .35, 'tell', 11.79, 12.61, 1), ('lords', 2.02, 'tell', 13.15, 13.94, 1), ('lords', 3.3, 'tell', 14.37, 15.09, 1), ('lords', 4.38, 'tell', 15.56, 16.26, 1),
        ('lords', 5.55, 'tell', 16.61, 17.46, 1), ('lords', 6.52, 'tell', 17.75, 18.44, 1), ('lords', 7.95, 'tell', 18.72, 19.56, 1), ('hound', .7, 'tell', 20.78, 22.92, 1),
        ('order', .06, 'order', .88, 1.70, 1), ('order', 1.3, 'order', 2.08, 2.83, 1 / .95), ('order', 2.79, 'order', 3.82, 5.25, 1 / .95)]
AT = {n: sum(c[1] for c in CLIPS[:i]) for i, (n, *_) in enumerate(CLIPS)}
END = sum(c[1] for c in CLIPS)


def read(p, *more):
    q = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vn', *more, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(q, '<f4').reshape(-1, 2).astype(float)


def loudness(p, a, b):
    t = subprocess.run(['ffmpeg', '-hide_banner', '-ss', str(a), '-to', str(b), '-i', p, '-vn', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(t.rsplit(' I:', 1)[1].split('LUFS')[0])


def add(to, at, x, gain=0.):
    i = int(at * SR)
    to[i:i + len(x)] += (x if x.ndim > 1 else np.stack([x, x], 1))[:len(to) - i] * S.db(gain)


def voice(n):
    y, on = np.zeros(n), np.zeros(n)
    for c, at, f, a, b, speed in SAYS:
        p = read(os.path.join(HERE, 'film-sounds', f'oath-{f}.mp3'), '-af', f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={speed:.4f}').mean(1)
        p = S.ends(S.hp(p, 55), .015, .04)
        t = S.hp(S.lp(p, 4000), 250)                                             # every phrase equally clear, measured where words are understood
        p = np.tanh(p / np.sqrt((t ** 2).mean()) * S.db(-20) / .9) * .9
        i = int((AT[c] + at) * SR)
        y[i:i + len(p)] += p[:n - i]
        on[max(0, i - int(.12 * SR)):i + len(p) + int(.1 * SR)] = 1
    k = np.hanning(int(.25 * SR))
    return y, S.fftconvolve(on, k / k.sum(), 'same').clip(0, 1)


def sound(src):
    n = int(END * SR)
    x = np.zeros((n, 2))
    for c, s, a, b, to in CLIPS:
        p = os.path.join(src, c + '.mp4')
        w = read(p)[int(a * SR):int(min(b, s + .1) * SR)] * S.db(to - loudness(p, a, b))
        k = np.sin(np.linspace(0, np.pi / 2, int((.12 if a == 0 else .4) * SR)))[:, None]
        w[:len(k)] *= k
        w[-len(k):] *= k[::-1]
        add(x, AT[c] + a, w)
    for c, a, b in ('kneel', 3.5, 11.7), ('order', 0, 4.9):                      # wind over the terrace, the burning sword
        k = np.minimum(1, np.minimum(S.tm(b - a) / .5, (b - a - S.tm(b - a)) / .5))
        for w, g in (S.wind(b - a), -27), (S.fire(b - a, .7), -28):
            w = np.asarray(w)
            w = w / np.sqrt((w ** 2).mean()) * (k if w.ndim == 1 else k[:, None])[:len(w)]
            add(x, AT[c] + a, w, g)
    y, on = voice(n)
    ir = S.hall_ir()
    x = x * S.db(-7 * on)[:, None] + np.stack([y + S.db(-15) * S.fftconvolve(y, ir[:, c])[:n] for c in (0, 1)], 1)
    x[-int(.6 * SR):] *= np.linspace(1, 0, int(.6 * SR))[:, None]
    lim = S.db(-1.5)
    return np.where(np.abs(x) > lim * .7, np.sign(x) * lim * (.7 + .3 * np.tanh((np.abs(x) / lim - .7) / .3)), x)


if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, '..', 'public', 'art', 'film', 'oath.mp4')
    a, f = [], []
    for i, (n, s, *_) in enumerate(CLIPS):
        a += ['-i', os.path.join(src, n + '.mp4')]
        f.append(f'[{i}:v]fps=24,trim=end_frame={round(s * 24)},setpts=PTS-STARTPTS,scale=1280:720,setsar=1,format=yuv420p[v{i}]')
    f.append(''.join(f'[v{i}]' for i in range(len(CLIPS))) + f'concat=n={len(CLIPS)},fade=in:0:18[v]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *a, '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-filter_complex', ';'.join(f), '-map', '[v]', '-map', f'{len(CLIPS)}:a',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-maxrate', '3500k', '-bufsize', '7000k', '-g', '48', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k',
                    '-movflags', '+faststart', out], input=sound(src).astype('<f4').tobytes(), check=True)
