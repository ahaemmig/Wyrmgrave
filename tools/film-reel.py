"""Cuts the six film clips to the title music:  python tools/film-reel.py <folder with the clips>
Makes public/art/film/reel.mp4 (pictures only) and public/music/reel.mp3 (sound of the clips, the narrator, and the effects
of the last, drawn shot). Every clip runs at its own speed; the cuts fall on half bars and match REEL in js/film.js.
Needs numpy, scipy and ffmpeg. The clips themselves are too big for the repository."""
import importlib.util, os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
s = importlib.util.spec_from_file_location('sound', os.path.join(HERE, 'film-sound.py'))
S = importlib.util.module_from_spec(s); sys.dont_write_bytecode = True; s.loader.exec_module(S)
BAR, SR = S.BAR, S.SR
# clip, where it starts in the film (bars), from which second of the clip, how loud its own sound is made (LUFS)
CLIPS = [('road', 0, 0, -27), ('coronation', 3.5, 0, -25), ('dragon-wakes-seedance', 7, 2.2, -21), ('village', 9.5, 1.5, -19),
         ('heroes', 12.5, 0, -25), ('dragon-heroes', 16, 1.5, -19)]
LAST = 19 * BAR


def pictures(src, out):
    a, f = [], []
    for i, (n, b, at, _) in enumerate(CLIPS):
        fr = lambda x: round(x * BAR * 24)
        k = fr(CLIPS[i + 1][1] if i + 1 < len(CLIPS) else 19) - fr(b)
        a += ['-i', os.path.join(src, n + '.mp4')]
        f.append(f'[{i}:v]fps=24,trim=start_frame={round(at * 24)},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop=24,trim=end_frame={k},setpts=PTS-STARTPTS,scale=1280:720,setsar=1,format=yuv420p[v{i}]')
    f.append(''.join(f'[v{i}]' for i in range(len(CLIPS))) + f'concat=n={len(CLIPS)},fade=in:0:22,fade=out:st={LAST - .2:.3f}:d=0.2:color=0xffe4b0[v]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *a, '-filter_complex', ';'.join(f), '-map', '[v]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24',
                    '-maxrate', '3500k', '-bufsize', '7000k', '-g', '24', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', out], check=True)


def loudness(p):
    t = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-vn', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(t.rsplit(' I:', 1)[1].split('LUFS')[0])


def sound(src, out):
    x, k = np.zeros((S.N, 2)), int(.25 * SR)
    for i, (n, b, at, to) in enumerate(CLIPS):
        p = os.path.join(src, n + '.mp4')
        q = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        a, e = max(0, b * BAR - .12), (CLIPS[i + 1][1] if i + 1 < len(CLIPS) else 19) * BAR + .13
        c = np.frombuffer(q, '<f4').reshape(-1, 2).astype(float)[max(0, int((at - (b * BAR - a)) * SR)):][:int((e - a) * SR)] * S.db(to - loudness(p))
        w = np.sin(np.linspace(0, np.pi / 2, k))[:, None]
        c[:k] *= w; c[-k:] *= w[::-1]
        j = int(a * SR); x[j:j + len(c)] += c[:S.N - j]
    S.film()
    ir = S.hall_ir()
    d = S.dry + np.stack([S.fftconvolve(S.wet[:, c], ir[:, c])[:len(S.dry)] for c in (0, 1)], 1)
    j = int((LAST - .02) * SR); x[j:] += d[j:S.N] * S.db(-2.2)
    S.master(x, ir, out, 9)


if __name__ == '__main__':
    pub = os.path.join(HERE, '..', 'public')
    if 'sound' not in sys.argv: pictures(sys.argv[1], os.path.join(pub, 'art', 'film', 'reel.mp4'))
    if 'pictures' not in sys.argv: sound(sys.argv[1], os.path.join(pub, 'music', 'reel.mp3'))
