"""Procedural battle-table props for Wyrmgrave. Everything is modelled here, no external assets.

  python make_props.py                 build all props, export out/props.glb, render out/preview.png
  python make_props.py skull dragon    rebuild only these (others come from work/<name>.blend)
  python make_props.py --only skull    rebuild + test render of this prop, no export
Needs: Blender as a module (bpy 5.x) with numpy.

Method: every prop is a signed distance field written in numpy, meshed with surface nets,
displaced and painted per vertex (dirt in crevices, worn edges), decimated, unwrapped and baked
(base colour incl. ambient occlusion, metal/rough, normal, emission) with Cycles.
Modelling space: x right, y = away from the player, z up (Blender). glTF: front = +Z, up = +Y.
"""
import bpy, sys, os, math, time
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
WORK, OUT = os.path.join(HERE, "work"), os.path.join(HERE, "out")
os.makedirs(WORK, exist_ok=True); os.makedirs(OUT, exist_ok=True)
F = np.float32

# ------------------------------------------------------------------ SDF tools
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)
def length(*c):
    s = c[0] * c[0]
    for q in c[1:]: s = s + q * q
    return np.sqrt(s)
def sphere(p, c, r): return length(p[0]-c[0], p[1]-c[1], p[2]-c[2]) - r
def ell(p, c, r):
    x, y, z = p[0]-c[0], p[1]-c[1], p[2]-c[2]
    k0 = length(x/r[0], y/r[1], z/r[2]); k1 = length(x/r[0]**2, y/r[1]**2, z/r[2]**2)
    return np.where(k1 > 1e-6, k0*(k0-1)/np.maximum(k1, 1e-6), -min(r)).astype(F)
def box(p, c, h, r=0.):
    q = [np.abs(p[i]-c[i]) - (h[i]-r) for i in range(3)]
    return length(*[np.maximum(a, 0) for a in q]) + np.minimum(np.maximum(q[0], np.maximum(q[1], q[2])), 0) - r
def cone(p, a, b, ra, rb):
    """capsule with two radii"""
    a, b = np.array(a, F), np.array(b, F); d = b-a; L2 = float(d@d) + 1e-12
    x, y, z = p[0]-a[0], p[1]-a[1], p[2]-a[2]
    t = np.clip((x*d[0]+y*d[1]+z*d[2])/L2, 0, 1)
    return length(x-t*d[0], y-t*d[1], z-t*d[2]) - (ra + (rb-ra)*t)
def disc(p, c, n, r, h, e):
    """coin: rounded cylinder with axis n"""
    n = np.array(n, float); n = n/np.linalg.norm(n)
    x, y, z = p[0]-c[0], p[1]-c[1], p[2]-c[2]
    ax = (x*n[0]+y*n[1]+z*n[2]).astype(F)
    rad = np.sqrt(np.maximum(x*x+y*y+z*z-ax*ax, 0))
    q0, q1 = rad-(r-e), np.abs(ax)-(h-e)
    return length(np.maximum(q0, 0), np.maximum(q1, 0)) + np.minimum(np.maximum(q0, q1), 0) - e
def chain(p, pts, rad, k):
    d = None
    for i in range(len(pts)-1):
        c = cone(p, pts[i], pts[i+1], rad[i], rad[i+1])
        d = c if d is None else smin(d, c, k)
    return d
def curve(pts, n):
    """Catmull-Rom through pts, n samples"""
    P = np.array(pts, float); P = np.vstack([2*P[0]-P[1], P, 2*P[-1]-P[-2]]); out = []
    for u in np.linspace(0, len(pts)-1, n):
        i = min(int(u), len(pts)-2); t = u-i; a, b, c, d = P[i:i+4]
        out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(out)
def rot(axis, deg):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return np.array({'x': [[1,0,0],[0,c,-s],[0,s,c]], 'y': [[c,0,s],[0,1,0],[-s,0,c]], 'z': [[c,-s,0],[s,c,0],[0,0,1]]}[axis])
def local(p, M, o):
    """world points -> local frame (M columns = local axes in world)"""
    q = [p[i]-F(o[i]) for i in range(3)]; M = np.asarray(M, F)
    return [q[0]*M[0,i]+q[1]*M[1,i]+q[2]*M[2,i] for i in range(3)]
def fold(p, n, off=0.):
    """n-fold symmetry about z; returns (radial, tangential, z)"""
    a = np.arctan2(p[1], p[0]) - off; s = 2*math.pi/n
    a = a - s*np.round(a/s); r = length(p[0], p[1])
    return [r*np.cos(a), r*np.sin(a), p[2]]
def tri_dist(p, a, b, c):
    a, b, c = [np.array(v, F) for v in (a, b, c)]
    ba, cb, ac = b-a, c-b, a-c; n = np.cross(ba, ac)
    pa, pb, pc = [[p[i]-v[i] for i in range(3)] for v in (a, b, c)]
    dot = lambda u, v: u[0]*v[0]+u[1]*v[1]+u[2]*v[2]
    ins = (dot(pa, np.cross(ba, n)) >= 0) & (dot(pb, np.cross(cb, n)) >= 0) & (dot(pc, np.cross(ac, n)) >= 0)
    def e(q, d):
        t = np.clip(dot(q, d)/(d@d+1e-12), 0, 1); return sum((q[i]-t*d[i])**2 for i in range(3))
    return np.sqrt(np.where(ins, dot(pa, n)**2/(n@n+1e-12), np.minimum(np.minimum(e(pa, ba), e(pb, cb)), e(pc, ac))))
def sheet(p, tris, th, far=.12):
    """thin membrane from triangles; th per triangle, culled per chunk"""
    lo = np.array([c.min() for c in p]); hi = np.array([c.max() for c in p]); d = np.full(p[0].shape, F(far))
    for t in tris:
        t = np.asarray(t); g = np.maximum(np.maximum(t.min(0)-hi, lo-t.max(0)), 0)
        if np.linalg.norm(g) < far: d = np.minimum(d, tri_dist(p, *t)-th)
    return d

# ------------------------------------------------------------------ noise
def _h(i, j, k, s):
    n = (i.astype(np.int64)*374761393 + j.astype(np.int64)*668265263 + k.astype(np.int64)*2147483647 + s*1274126177) & 0xffffffff
    n = ((n ^ (n >> 13))*1274126177) & 0xffffffff; n = ((n ^ (n >> 16))*2246822519) & 0xffffffff
    return ((n ^ (n >> 15)) & 0xffffff).astype(F)/F(0xffffff)
def noise(P, f, s=0):
    q = P*f; i = np.floor(q); t = (q-i).astype(F); t = t*t*(3-2*t); i = i.astype(np.int64); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (t[:,0] if a else 1-t[:,0])*(t[:,1] if b else 1-t[:,1])*(t[:,2] if c else 1-t[:,2])
                r = r + w*_h(i[:,0]+a, i[:,1]+b, i[:,2]+c, s)
    return r*2-1
def fbm(P, f, o=4, s=0, g=.5):
    r, a, t = 0, 1., 0
    for k in range(o): r = r+a*noise(P+k*7.3, f*2**k, s+k); t += a; a *= g
    return r/t
def voro(P, f, s=0):
    q = P*f; i = np.floor(q).astype(np.int64); f1 = np.full(len(P), 9., F); f2 = f1.copy(); cid = np.zeros(len(P), F)
    for a in (-1,0,1):
        for b in (-1,0,1):
            for c in (-1,0,1):
                I = i+np.array([a,b,c]); d = 0
                for ax in range(3): d = d+(I[:,ax]+_h(I[:,0],I[:,1],I[:,2],s+ax)-q[:,ax])**2
                m = d < f1; f2 = np.where(m, f1, np.minimum(f2, d)); f1 = np.where(m, d, f1)
                cid = np.where(m, _h(I[:,0],I[:,1],I[:,2],s+9), cid)
    return np.sqrt(f1), np.sqrt(f2), cid
def ss(a, b, x):
    t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)

# ------------------------------------------------------------------ meshing
def evalf(fn, X, n=400000):
    out = {}
    for i in range(0, len(X), n):
        r = fn([X[i:i+n, a] for a in range(3)])
        for k, v in r.items(): out.setdefault(k, []).append(np.asarray(v, F))
    return {k: np.concatenate(v) for k, v in out.items()}
def total(r): return np.minimum.reduce(list(r.values()))
def mesh_sdf(fn, lo, hi, h):
    lo, hi = np.array(lo, F), np.array(hi, F); B = 8
    nb = np.ceil((hi-lo)/(h*B)).astype(int)+1; n = nb*B
    g = np.stack(np.meshgrid(*[np.arange(k) for k in nb], indexing='ij'), -1).reshape(-1, 3)
    d = total(evalf(fn, (lo+(g*B+(B-1)/2)*h).astype(F)))
    D = np.repeat(np.repeat(np.repeat(np.sign(d).reshape(nb), B, 0), B, 1), B, 2).astype(F)
    act = g[np.abs(d) < h*B*1.9]
    c = np.stack(np.meshgrid(*[np.arange(B)]*3, indexing='ij'), -1).reshape(-1, 3)
    I = (act[:, None]*B+c[None]).reshape(-1, 3)
    D[I[:,0], I[:,1], I[:,2]] = total(evalf(fn, (lo+I*h).astype(F)))
    S = D < 0
    for ax in range(3):
        sl = [slice(None)]*3
        for e in (0, -1): sl[ax] = e; S[tuple(sl)] = False
    D = np.where(S, np.minimum(D, -1e-6), np.maximum(D, 1e-6))
    cnt = np.zeros(np.array(S.shape)-1, np.int8)
    for a in (0,1):
        for b in (0,1):
            for e in (0,1): cnt += S[a:n[0]-1+a, b:n[1]-1+b, e:n[2]-1+e]
    C = np.argwhere((cnt > 0) & (cnt < 8)); idx = np.full(cnt.shape, -1, np.int32); idx[C[:,0],C[:,1],C[:,2]] = np.arange(len(C))
    acc = np.zeros((len(C), 3), F); w = np.zeros(len(C), F)
    cs = [np.array(q) for q in np.ndindex(2, 2, 2)]
    for a in cs:
        for ax in range(3):
            if a[ax]: continue
            b = a.copy(); b[ax] = 1; A, Bc = C+a, C+b
            da, db = D[A[:,0],A[:,1],A[:,2]], D[Bc[:,0],Bc[:,1],Bc[:,2]]; m = (da < 0) != (db < 0)
            t = np.where(m, da/np.where(m, da-db, 1), 0); q = np.tile(a.astype(F), (len(C), 1)); q[:, ax] = t
            acc += q*m[:, None]; w += m
    V = lo+(C+acc/w[:, None])*h; Q = []
    for ax in range(3):
        u, v = (ax+1) % 3, (ax+2) % 3
        s0 = [slice(1, -1)]*3; s1 = list(s0); s0[ax] = slice(0, -1); s1[ax] = slice(1, None)
        a, b = S[tuple(s0)], S[tuple(s1)]; E = np.argwhere(a != b); inside = a[E[:,0],E[:,1],E[:,2]]
        off = np.ones(3, int); off[ax] = 0; E = E+off; f = []
        for du, dv in ((1,1),(0,1),(0,0),(1,0)):
            c = E.copy(); c[:, u] -= du; c[:, v] -= dv; f.append(idx[c[:,0],c[:,1],c[:,2]])
        q = np.stack(f, 1); q[~inside] = q[~inside][:, ::-1]; Q.append(q)
    return V.astype(F), np.concatenate(Q)
def tris_of(Q): return np.concatenate([Q[:, [0,1,2]], Q[:, [0,2,3]]])
def normals(V, T):
    n = np.cross(V[T[:,1]]-V[T[:,0]], V[T[:,2]]-V[T[:,0]]); N = np.stack([sum(np.bincount(T[:,k], n[:,a], len(V)) for k in range(3)) for a in range(3)], 1)
    return (N/np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)).astype(F)
def smooth(A, Q, it, lam=.6):
    e = np.concatenate([Q[:, [i, (i+1) % 4]] for i in range(4)]); n = len(A); A = A.astype(F); one = A.ndim == 1
    if one: A = A[:, None]
    deg = np.maximum(np.bincount(e[:,0], minlength=n)+np.bincount(e[:,1], minlength=n), 1)
    for _ in range(it):
        s = np.stack([np.bincount(e[:,0], A[e[:,1],a], n)+np.bincount(e[:,1], A[e[:,0],a], n) for a in range(A.shape[1])], 1)
        A = (A+lam*(s/deg[:, None]-A)).astype(F)
    return A[:, 0] if one else A

class Surf:
    """high-poly surface with per-vertex group, displacement and curvature"""
    def __init__(s, fn, lo, hi, h, keep_largest=False):
        s.fn, s.h = fn, h; s.V, s.Q = mesh_sdf(fn, lo, hi, h); s.V = smooth(s.V, s.Q, 1, .5); s.T = tris_of(s.Q); s.regroup()
        s.N = normals(s.V, s.T); s.P0 = s.V.copy()
    def regroup(s):
        r = evalf(s.fn, s.V); s.names = list(r); s.gi = np.argmin(np.stack([r[k] for k in s.names]), 0)
    def g(s, *n): return np.isin(s.gi, [s.names.index(k) for k in n])
    def disp(s, d): s.V = s.V+s.N*np.asarray(d, F)[:, None]; s.V[:, 2] = np.maximum(s.V[:, 2], 0); s.N = normals(s.V, s.T)
    def curv(s, it): return ((s.V-smooth(s.V, s.Q, it))*s.N).sum(1)/s.h
    def paint(s): n = len(s.V); s.col = np.zeros((n, 3), F); s.rough = np.full(n, .8, F); s.met = np.zeros(n, F); s.em = np.zeros((n, 3), F)
def lin(*rgb): c = np.array(rgb, F)/255; return np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4).astype(F)
def mix(a, b, t): t = np.atleast_1d(np.asarray(t, F))[:, None]; return a*(1-t)+b*t

# ------------------------------------------------------------------ paint recipes (use P0-based noise)
def m_stone(s, m, base=(96,90,82), dark=(38,35,33), light=(158,149,134), moss=.35):
    P = s.P0[m]; c1, c2 = s.c1[m], s.c2[m]
    c = mix(lin(*dark), lin(*base), ss(-.75, .6, fbm(P, 5, 5, 3)))
    c = mix(c, lin(104,84,66), .35*ss(.05, .5, fbm(P, 3, 3, 17)))
    c = mix(c, lin(74,82,92), .35*ss(.05, .5, fbm(P, 4, 3, 27)))
    c = c*(1+.35*noise(P, 90, 5)*ss(-.2, .5, noise(P, 12, 6)))[:, None]
    c = mix(c, lin(22,19,17), .8*ss(.0, 1., -c1*1.3)); c = mix(c, lin(26,22,19), .6*ss(.0, 1., -c2*.35))
    wear = ss(.12, .8, c1+.25*fbm(P, 30, 2, 8)); c = mix(c, lin(*light), .75*wear)
    c = mix(c, lin(*light), .35*ss(.3, 1.6, c2+.5*fbm(P, 9, 2, 9)))
    gr = ss(.05, .45, fbm(P, 6, 4, 41))*ss(-.2, .7, s.N[m, 2])*ss(.3, -.6, c1)*moss; c = mix(c, lin(62,68,34), gr)
    s.col[m] = c; s.rough[m] = .86-.16*wear+.06*noise(P, 40, 4); s.met[m] = 0
def m_iron(s, m, rust=.5, base=(66,64,65)):
    P = s.P0[m]; c1, c2 = s.c1[m], s.c2[m]
    c = mix(lin(36,34,35), lin(*base), ss(-.6, .6, fbm(P, 9, 4, 13)))
    r = np.clip(ss(.0, .5, fbm(P, 6, 5, 71)-.12*c1)*rust+.55*rust*ss(.1, 1.1, -c1), 0, 1)
    c = mix(c, mix(lin(58,33,22), lin(104,58,34), ss(-.4, .5, fbm(P, 25, 3, 5))), r)
    c = mix(c, lin(16,13,12), .7*ss(.2, 1.3, -c1)); wear = ss(.15, .8, c1+.3*fbm(P, 28, 3, 6))
    c = mix(c, lin(168,162,152), .8*wear)
    s.col[m] = c; s.rough[m] = np.clip(.52+.3*r-.2*wear+.08*fbm(P, 30, 2, 2), .25, 1); s.met[m] = np.clip(.88-.45*r, 0, 1)
def m_brass(s, m, base=(150,110,52), dirt=1., tone=None):
    P = s.P0[m]; c1, c2 = s.c1[m], s.c2[m]
    c = mix(lin(92,62,30), lin(*base), ss(-.6, .5, fbm(P, 10, 4, 33)))
    if tone is not None: c = c*tone[m][:, None]
    c = mix(c, lin(52,58,40), .35*ss(.1, .5, fbm(P, 8, 3, 51))); d = dirt*ss(.1, 1.1, -c1)
    c = mix(c, lin(20,14,9), .8*np.clip(d, 0, 1)); wear = ss(.12, .8, c1+.2*fbm(P, 30, 2, 6)); c = mix(c, lin(226,184,104), .8*wear)
    s.col[m] = c; s.rough[m] = np.clip(.45+.25*d-.14*wear+.1*fbm(P, 24, 3, 2), .22, 1); s.met[m] = .92-.3*np.clip(d, 0, 1)
def m_wood(s, m, axis=0):
    P = s.P0[m].copy(); c1 = s.c1[m]; G = P*np.array([1 if a == axis else 14 for a in range(3)], F)
    g = fbm(G+1.5*fbm(P, 3, 2, 2)[:, None], 3, 4, 19); c = mix(lin(34,20,15), lin(88,48,34), ss(-.5, .5, g))
    c = mix(c, lin(60,42,32), .5*ss(0, .5, fbm(P, 5, 3, 7))); c = mix(c, lin(14,9,7), .8*ss(.1, 1., -c1))
    w = ss(.15, .9, c1+.25*g); c = mix(c, lin(152,98,66), .65*w); s.col[m] = c; s.rough[m] = .74-.1*w+.1*g; s.met[m] = 0

def chips(P, f, amt, s=0):
    """broken facets, mostly zero, used on edges"""
    a, b, c = voro(P, f, s); return -amt*ss(.55, .95, c)*ss(.75, .2, a)

# ------------------------------------------------------------------ props
def brazier():
    coals = []; R = np.random.default_rng(4)
    for i in range(135):
        r = .425*math.sqrt(R.random()); a = R.random()*6.283; z = .80+.10*(1-(r/.43)**2)+R.uniform(-.02, .015)
        M = rot('z', R.uniform(0,360))@rot('x', R.uniform(-50,50))@rot('y', R.uniform(-50,50))
        coals.append((M, (r*math.cos(a), r*math.sin(a), z), R.uniform(.035, .062, 3)))
    strap = curve([(.545,0,.88),(.50,0,.68),(.33,0,.47),(.13,0,.36),(.19,0,.25),(.33,0,.17),(.37,0,.19)], 16)
    prong = curve([(.545,0,.84),(.60,0,.93),(.555,0,1.03)], 6)
    def fn(p):
        x, y, z = p; r = length(x, y); o = {}
        q = fold(p, 8, math.pi/8); f8 = q[0]
        st = lambda R, z0, z1, e: smax(smax(f8-R, z-z1, e), z0-z, .01)
        o['stone'] = smin(st(.42, 0, .09, .05), st(.34, .05, .16, .04), .01)
        stem = chain([r, 0*r, z], [(0,0,.12),(0,0,.5)], [.085,.075], 0)
        bowl = ell(p, (0,0,.86), (.515,.515,.45)); inner = ell(p, (0,0,.87), (.475,.475,.41))
        bowl = smax(smax(bowl, -inner, .01), z-.87, .01)
        q4 = fold(p, 4, math.pi/4)
        s = np.minimum.reduce([box([a[0], a[1], a[2]], (0,0,0), (9,9,9)) if False else cone(a, strap[i], strap[i+1], .032, .032) for i in range(len(strap)-1) for a in [[q4[0], q4[1]*.62, q4[2]]]])
        pr = chain([q4[0], q4[1]*.8, q4[2]], prong, [.036,.036,.032,.025,.016,.004], .01)
        rim = length(np.maximum(np.abs(r-.515)-.022, 0), np.maximum(np.abs(z-.865)-.028, 0))-.012
        q12 = fold(p, 16, math.pi/16+.1); riv = ell(q12, (.549,0,.865), (.016,.02,.02))
        o['iron'] = np.minimum(smin(np.minimum(smin(stem, bowl, .06), rim), np.minimum(s, pr), .012), riv)
        kn = lambda c, a, b: length(np.maximum(r-a, 0), z-c)-b
        o['brass'] = np.minimum(np.minimum(kn(.30, .08, .035), kn(.47, .11, .02)), length(r-.50, z-.77)-.016)
        c = np.maximum(ell(p, (0,0,.80), (.46,.46,.075)), -(z-.6))
        for M, cc, hh in coals: c = smin(c, box(local(p, M, cc), (0,0,0), hh, .02), .008)
        o['coal'] = c
        return o
    s = Surf(fn, (-.66,-.66,-.03), (.66,.66,1.08), .0048); P = s.P0
    st, ir, br, co = s.g('stone'), s.g('iron'), s.g('brass'), s.g('coal')
    a, b, cid = voro(P, 11, 3); d = np.zeros(len(P))
    d += st*(.013*fbm(P, 6, 5, 1)+chips(P, 13, .014, 4)); d += ir*(.004*fbm(P, 14, 4, 2)-.006*ss(.6, .1, a)); d += br*.003*fbm(P, 20, 3, 3)
    d += co*(.018*fbm(P, 22, 4, 5)); s.disp(d); s.c1, s.c2 = s.curv(4), s.curv(40); s.paint()
    m_stone(s, st, moss=.5); m_iron(s, ir, .55, (84,81,80)); m_brass(s, br)
    P = P[co]; c1, c2 = s.c1[co], s.c2[co]; rr = length(P[:,0], P[:,1])
    ash = ss(-.1, .5, fbm(P, 16, 3, 9)+.5*c1*.5)*ss(-.2, .7, s.N[co, 2])
    s.col[co] = mix(np.tile(lin(24,20,19), (len(P), 1)), lin(118,108,100), .6*ash); s.rough[co] = .95
    heat = np.clip(ss(-.1, -1.9, c2+.8*fbm(P, 9, 3, 12))*1.1+.5*ss(.0, -.9, c1), 0, 1)*(1-.45*ss(.25, .46, rr))
    heat = np.clip(heat+.28*ss(.1, .5, fbm(P, 7, 3, 77))*(1-ash), 0, 1)
    e = mix(np.zeros((len(P), 3), F), lin(190,28,4), ss(.05, .45, heat)); e = mix(e, lin(255,104,16), ss(.35, .75, heat)); e = mix(e, lin(255,196,84), ss(.78, 1., heat)); s.em[co] = e
    # warm glow licking the inside of the rim
    return s, dict(tris=8600, res=512, em=512, empties={'brazier_fire': (0,0,.93)})

def skull():
    T = 36  # leaned back so the face shows from above
    M = rot('x', -T); O = np.array([0, .03, .20])
    teeth = []
    for i in range(7):
        t = (i+.5)/7; a = t*1.42; x, f = .098*math.sin(a)**.9 if a > 0 else 0, .10+.165*math.cos(a)**.8
        teeth.append((x, f, a, [.017,.0145,.0145,.0155,.0155,.019,.018][i]))
    arch = curve([(.125,-.235,.052),(.19,-.185,.055),(.232,-.09,.075),(.236,0,.088),(.205,.075,.095)], 9)
    def fn(p):
        q = local(p, M, O); X = q[0]; q = [np.abs(X), q[1], q[2]-.03]; x, y, z = q
        d = ell(q, (0,.075,.215), (.232,.30,.215)); d = smin(d, ell(q, (0,-.11,.20), (.178,.165,.178)), .09)
        d = smin(d, ell(q, (.15,.16,.12), (.09,.13,.12)), .09)                         # parietal/temporal bulge
        d = smin(d, ell(q, (0,.08,.03), (.15,.22,.075)), .07)                          # skull base
        d = smax(d, -ell(q, (.262,-.115,.105), (.082,.12,.115)), .05)                  # temporal fossa
        fc = ell(q, (0,-.165,.035), (.105,.105,.105)); fc = smin(fc, ell(q, (0,-.155,-.045), (.092,.105,.05)), .05)
        fc = smin(fc, cone(q, (.085,-.225,.045), (.135,-.225,.055), .046, .036), .05)   # cheek
        d = smin(d, fc, .05)
        d = smin(d, chain(q, [(.025,-.268,.172),(.085,-.272,.196),(.158,-.222,.168),(.170,-.205,.11)], [.02,.027,.025,.02], .02), .035)  # brow
        d = smin(d, cone(q, (0,-.262,.175), (0,-.292,.105), .023, .017), .03)           # nose bridge
        d = smin(d, chain(q, arch, [.036,.031,.021,.018,.02,.022,.02,.02,.022], .02), .022)
        d = smin(d, ell(q, (.158,.12,-.005), (.035,.055,.06)), .04)                      # mastoid
        e = local(q, rot('y', 14)@rot('z', 10), (.092,-.262,.118)); eye = ell(e, (0,0,0), (.067,.13,.058))
        d = smax(d, -eye, .022)
        n = smin(ell(q, (.021,-.285,.028), (.021,.09,.03)), ell(q, (0,-.29,.062), (.018,.08,.036)), .018)
        d = smax(d, -n, .012); d = np.minimum(d, box(q, (0,-.235,.035), (.004,.03,.045), .003))
        d = smax(d, -ell(q, (0,-.06,-.105), (.066,.12,.05)), .03)                        # palate
        t = None
        for tx, tf, a, w in teeth:
            l = local(q, rot('z', math.degrees(a)), (tx, -tf, -.094)); taper = 1-.9*np.clip(l[2]+.01, 0, .06)/.06*.35
            c = box([l[0]/taper, l[1], l[2]], (0,0,0), (w*.93,.017,.036), .012)
            root = cone(q, (tx, -tf-.004, -.07), (tx*.93, -tf+.004, -.02), .013, .007)
            d = smin(d, root, .02); t = c if t is None else np.minimum(t, c)
        o = {'bone': d, 'tooth': t}
        r = box(local(p, rot('z', 12)@rot('x', 6), (0,-.13,.045)), (0,0,0), (.17,.10,.052), .03)
        r = smin(r, box(local(p, rot('z', -25), (.03,.05,.015)), (0,0,0), (.17,.15,.03), .02), .02)
        o['rock'] = np.maximum(r, .012-d) if False else r
        return {k: smax(v, -(p[2]), .004) for k, v in o.items()}
    s = Surf(fn, (-.3,-.42,-.02), (.3,.42,.62), .0033); P = s.P0; bo, to, ro = s.g('bone'), s.g('tooth'), s.g('rock')
    L = (P-O)@M; L[:, 2] -= .03
    # sutures (wiggly seams) and cracks
    wob = .012*fbm(P, 28, 3, 3)+.006*noise(P, 90, 8); cor = np.abs(L[:,1]-.02+.12*np.abs(L[:,0])+wob*1.5)
    sag = np.abs(L[:,0]+wob); top = ss(.24, .30, L[:,2]); sag = np.where(L[:,1] > .02, sag, 1)
    line = np.maximum(ss(.0065, .001, cor), ss(.0065, .001, sag))*top
    ck = np.abs(fbm(P, 4.5, 4, 91)); crack = ss(.012, .001, ck)*ss(.1, .35, fbm(P, 3, 2, 5))
    d = bo*(.0045*fbm(P, 9, 4, 1)+.0022*fbm(P, 40, 3, 2)-.004*line-.007*crack-.0025*ss(.35, .05, voro(P+.02*fbm(P, 20, 3, 4)[:, None], 60, 5)[0])*ss(.1, .4, fbm(P, 7, 3, 6))-.004*ss(.15, .4, fbm(P, 16, 4, 66)))
    d += to*(.0015*fbm(P, 30, 3, 3)); d += ro*(.018*fbm(P, 9, 5, 1)+chips(P, 14, .02, 2)); s.disp(d)
    s.c1, s.c2 = s.curv(4), s.curv(60); s.paint(); m_stone(s, ro, moss=.5)
    m = bo | to; P = P[m]; c1, c2, L = s.c1[m], s.c2[m], L[m]
    c = mix(lin(120,98,66), lin(182,164,128), ss(-.45, .4, fbm(P, 7, 4, 13))); c = mix(c, lin(82,58,36), .7*ss(.0, .45, fbm(P, 5, 4, 23)))
    c = mix(c, lin(168,140,92), .5*to[m]); c = mix(c, lin(48,30,18), .85*np.maximum(line, crack)[m])
    c = mix(c, lin(44,28,17), .75*ss(.05, 1., -c1)); c = mix(c, lin(52,34,22), .7*ss(.2, 2.6, -c2))
    c = mix(c, lin(92,64,40), .5*ss(.10, -.10, L[:,2])*(~to[m])); w = ss(.1, .8, c1+.2*fbm(P, 30, 2, 4)); c = mix(c, lin(228,215,182), .6*w)
    q = np.stack([np.abs(L[:,0]), L[:,1], L[:,2]], 1)                                     # sockets go dark
    ey = ss(1.10, .80, np.sqrt((((q-np.array([.090,-.180,.118]))/np.array([.066,.105,.057]))**2).sum(1)))
    no = ss(1.1, .7, np.sqrt((((q-np.array([.008,-.255,.04]))/np.array([.034,.05,.055]))**2).sum(1)))
    c = mix(c, lin(13,9,8), .93*np.maximum(ey, no)*ss(.35, -.35, 0*c1)); s.col[m] = c; s.rough[m] = .62+.2*ss(0, 1, -c1)+.08*fbm(P, 20, 2, 2)
    return s, dict(tris=7600, res=512, center=True)

def candles():
    R = np.random.default_rng(11)
    C = [(-.13,.06,.105,.46,0), (.12,.10,.085,.31,1), (.03,-.13,.095,.19,2), (.235,-.075,.062,.12,3)]
    dr = []
    for x, y, r, h, i in C:
        for k in range(9 if i < 3 else 5):
            a = 6.283*(k+R.uniform(-.3, .3))/(9 if i < 3 else 5); rr = r*1.0; l = R.uniform(.25, 1.)*h; w = R.uniform(.011, .019)
            ca, sa = math.cos(a), math.sin(a)
            dr.append(((x+rr*.95*ca, y+rr*.95*sa, h-.012), (x+rr*1.04*ca, y+rr*1.04*sa, max(h-l, .02)), w*.8, w*1.35))
    pud = [(0,0,.30,.23),(-.2,.02,.16,.15),(.2,-.06,.15,.14),(.02,-.2,.17,.12),(-.12,-.17,.10,.09),(.26,.09,.09,.08),(.08,.2,.14,.08)]
    def fn(p):
        x, y, z = p; w = None
        for cx, cy, r, h, i in C:
            rr = length(x-cx, y-cy); an = np.arctan2(y-cy, x-cx)
            top = h+.018*np.sin(an*2+i*1.7)+.010*np.sin(an*5+i)
            c = smax(rr-(r-.006*np.sin(z*17+i*2)), z-top, .022)
            c = smax(c, -ell(p, (cx,cy,h+.012), (r*.80,r*.80,.05)), .02)
            w = c if w is None else smin(w, c, .03)
        for a, b, ra, rb in dr: w = smin(w, cone(p, a, b, ra, rb), .012)
        u = None
        for cx, cy, a, b in pud:
            e = ell(p, (cx,cy,0), (a,b,.032)); u = e if u is None else smin(u, e, .04)
        w = smin(w, u, .035); k = None
        for cx, cy, r, h, i in C:
            c = chain(p, [(cx,cy,h-.06),(cx,cy,h+.012),(cx+.012,cy-.004,h+.04)], [.0095,.0085,.007], .005); k = c if k is None else np.minimum(k, c)
        return {'wax': smax(w, -z, .003), 'wick': k}
    s = Surf(fn, (-.42,-.36,-.02), (.42,.36,.54), .0032); P = s.P0; w, k = s.g('wax'), s.g('wick')
    s.disp(ss(.0, .03, P[:,2])*w*(.012*fbm(P, 8, 4, 1)-.004*ss(.1, .4, fbm(P, 22, 3, 44))+.0015*fbm(P, 45, 2, 2))+k*.002*noise(P, 120, 3)); s.c1, s.c2 = s.curv(5), s.curv(60); s.paint()
    c = mix(lin(120,100,66), lin(184,164,122), ss(-.5, .4, fbm(P, 6, 4, 3))); topg = np.zeros(len(P)); pool = np.zeros(len(P))
    for cx, cy, r, h, i in C:
        rr = length(P[:,0]-cx, P[:,1]-cy); near = ss(r*1.25, r*1.05, rr); topg = np.maximum(topg, near*ss(h-.14, h, P[:,2])); pool = np.maximum(pool, ss(r*.8, r*.3, rr)*ss(h-.07, h-.04, P[:,2]))
    c = mix(c, lin(222,188,128), .5*topg); c = mix(c, lin(212,160,88), .5*pool)
    c = mix(c, lin(70,46,28), .7*ss(.1, 1.2, -s.c1)); c = mix(c, lin(84,58,36), .45*ss(.2, 2.5, -s.c2)); c = mix(c, lin(240,222,180), .5*ss(.15, 1., s.c1))
    c = mix(c, lin(88,66,46), .55*ss(.05, .0, P[:,2])*ss(-.3, .4, fbm(P, 9, 4, 8)))
    c = mix(c, lin(58,46,34), .5*ss(.05, .45, fbm(P, 11, 5, 88))*(1-topg)); c = mix(c, lin(40,28,20), .8*np.maximum.reduce([ss(.035, .008, length(P[:,0]-q[0], P[:,1]-q[1]))*ss(q[3]-.07, q[3]-.05, P[:,2]) for q in C]))
    s.col[:] = c; s.rough[:] = .5+.2*ss(0, 1, -s.c1)-.18*pool; s.col[k] = lin(22,17,15); s.rough[k] = .95
    tips = {f'candles_fire{i+1}': (cx+.012, cy-.004, h+.045) for i, (cx, cy, r, h, _) in enumerate(C)}
    s.em[w] = (lin(255,120,30)*.07*(np.clip(pool+.45*topg, 0, 1))[:, None])[w]              # light shining through the wax
    return s, dict(tris=5600, res=512, em=256, empties=tips)

def corner():
    W, H, t = .55, .40, .04
    riv = [(.12,.12),(.12,.43),(.43,.12),(.70,.275),(.93,.275)]
    def fn(p):
        a, b, z = p[0]+W/2, W/2-p[1], p[2]          # a,b measured inwards from the two outer faces
        lo, hi = np.minimum(a, b), np.maximum(a, b)   # symmetric under a<->b
        beam = lambda e: np.maximum(np.maximum(-lo-e, lo-W-e), z-H-e)
        def B(l0, l1, h0, h1, z0, z1, e): return box([lo, hi, z], ((l0+l1)/2,(h0+h1)/2,(z0+z1)/2), ((l1-l0)/2,(h1-h0)/2,(z1-z0)/2), e)
        cap = np.maximum(B(-t, W+t, -t, W+t, -.1, H+t, .014), -beam(0))
        cap = np.maximum(cap, -B(-1, W-.02, -1, W-.02, -1, H, 0)) if False else cap
        tip = np.abs(lo-W/2)
        arm = smax(np.maximum(tip-.13, z-H-.03), hi-(1.13-tip*.9), .012); arm = np.maximum(arm, H-.0-z)
        arm = np.maximum(arm, .3-hi)
        zt = np.abs(z-.21); side = smax(np.maximum(zt-.095, np.maximum(-lo-.03, lo)), hi-(1.10-zt*.9), .012); side = np.maximum(side, .3-hi)
        band = np.maximum(np.maximum(np.maximum(-lo-.052, lo-W-.052), z-H-.052), np.abs(hi-.80)-.05)
        band = np.maximum(smax(band, np.abs(hi-.80)-.05, .012), -beam(0))
        o = {'iron': smin(cap, np.minimum(np.minimum(arm, side), band), .008)}
        r = None
        for u, v in [(.09,.09),(.09,.46),(.46,.46),(.275,.665),(.275,.93),(.12,.80),(.43,.80)]:
            zz = H+(t if v < .6 else .03 if v != .80 else .052)
            e = ell([lo, hi, z], (u,v,zz), (.036,.036,.026)); r = e if r is None else np.minimum(r, e)
        for v, zc in [(.03,.09),(.03,.33),(.50,.09),(.50,.33),(.665,.21),(.95,.21),(.80,.10),(.80,.32)]:
            r = np.minimum(r, ell([lo, hi, z], (-(t if v < .6 else .03 if v != .80 else .052),v,zc), (.024,.032,.032)))
        r = np.minimum(r, ell([lo, hi, z], (W+.052,.80,.21), (.024,.032,.032)))
        o['riv'] = r
        # brass boss on the corner
        q = [lo-W/2, hi-W/2, z-H-t]; dd = np.maximum(np.abs(q[0]), np.abs(q[1])); pl = np.maximum(dd-.135, q[2]-.02)
        pyr = np.maximum((dd*.55+q[2]-.075)/1.14, dd-.105); o['brass'] = np.maximum(smin(pl, pyr, .01), -q[2]-.02)
        return {k: np.maximum(v, -z) for k, v in o.items()}
    s = Surf(fn, (-.36,-.92,-.02), (.92,.36,.56), .0046); P = s.P0; ir, rv, br = s.g('iron'), s.g('riv'), s.g('brass')
    a = voro(P, 13, 3)[0]; flat = ss(.0, .3, 1+0*a)
    d = ir*(.004*fbm(P, 9, 4, 2)-.008*ss(.65, .1, a)*flat+chips(P, 13, .012, 7)-.004*ss(.4, .1, voro(P, 40, 9)[0])*ss(.0, .4, fbm(P, 5, 3, 3)))+(rv|br)*(.005*fbm(P, 18, 3, 4)+chips(P, 16, .008, 5))
    s.disp(d); s.c1, s.c2 = s.curv(4), s.curv(40); s.paint(); m_iron(s, ir, .6, (84,81,80)); m_iron(s, rv, .3, (104,99,94)); m_brass(s, br, (132,98,50), 1.4)
    return s, dict(tris=5200, res=512)

def chest():
    R = np.random.default_rng(8); cx = -.10; Wd, Dp, Hh = .32, .20, .30; op = 68
    def coin(x, y, z, tilt): 
        n = np.array([R.normal(0, tilt), R.normal(0, tilt), 1.]); return ((x, y, z), n, R.uniform(.041, .048), .0095)
    inside, out = [], []
    hz = lambda x, y: .285+.085*(1-(x/.31)**2)*(1-(y/.2)**2)
    for i in range(74):
        x, y = R.uniform(-.27, .27), R.uniform(-.15, .16); inside.append(coin(cx+x, y, hz(x, y)+R.uniform(-.004, .012), .30))
    for i in range(34):
        a, r = R.uniform(0, 6.283), abs(R.normal(0, 1)); x, y = -.12+.20*r*math.cos(a), -.30+.05*r*math.sin(a)
        if abs(x+.1) > .33 or y > -.225 or y < -.40: continue
        out.append(coin(x, y, .012+max(0, .035*(1-r)), .06 if r > .8 else .22))
    out += [coin(.30, -.18, .010, .05), coin(.23, -.26, .010, .05), coin(.40, -.10, .010, .05), coin(.36,-.245,.01,.05)]
    tone_c = [c[0] for c in inside+out]; tone_v = R.uniform(.7, 1.15, len(tone_c))
    ML = rot('x', -op); hinge = np.array([cx, Dp, Hh])
    def fn(p):
        x, y, z = p; q = [x-cx, y, z]; o = {}
        body = np.maximum(box(q, (0,0,Hh/2+.012), (Wd,Dp,Hh/2-.012), .01), -box(q, (0,0,.23), (Wd-.032,Dp-.032,.18), .004))
        l = local(p, ML, hinge); l = [l[0], l[1]+Dp, l[2]]                         # lid frame: axis along x, centre at l=(0,0,0)
        rr = length(l[1], l[2]*1.12); lid = np.maximum(np.maximum(rr-Dp, np.abs(l[0])-Wd), -l[2])
        lid = np.maximum(lid, -np.maximum(np.maximum(rr-Dp+.032, np.abs(l[0])-Wd+.032), -l[2]-.1))
        o['wood'] = body; o['lid'] = lid
        ax = np.abs(q[0]); bx = np.minimum(np.abs(ax-.17)-.028, np.abs(ax-Wd+.02)-.030); e = .013
        shell = np.maximum(box(q, (0,0,Hh/2), (Wd+e,Dp+e,Hh/2), .012), -box(q, (0,0,Hh/2), (Wd-.002,Dp-.002,Hh), .0))
        strap = np.maximum(shell, np.minimum(bx, np.minimum(np.abs(z-.022)-.024, np.abs(z-Hh+.018)-.020)))
        ls = np.maximum(np.maximum(np.abs(rr-Dp-.003)-.012, np.minimum(bx, 9)), np.maximum(-l[2], ax-Wd-e))
        lend = np.maximum(np.maximum(np.abs(ax-Wd)-e, rr-Dp-.01), np.maximum(-l[2], -(rr-Dp+.035)))
        lrim = np.maximum(np.maximum(np.abs(rr-Dp-.004)-.013, np.abs(l[2]-.014)-.016), ax-Wd-e)
        lside = np.maximum(np.maximum(np.abs(ax-Wd)-e, rr-Dp-.01), np.abs(l[2]-.014)-.016)
        riv = None
        for zz in (.022, .10, .19, .28):
            for xx in (.17, .30): 
                c = sphere([ax, y, z], (xx,-Dp-.012,zz), .0125); riv = c if riv is None else np.minimum(riv, c)
        for yy in (-.1, .0, .1): riv = np.minimum(riv, sphere([ax, y, z], (Wd+.012,yy,Hh-.018), .0125))
        ring = lambda c, R1, r1: length(length(y-c[1], z-c[2])-R1, ax-c[0])-r1
        o['iron'] = np.minimum.reduce([strap, ls, lend, lrim, lside, riv, ring((Wd+.028,0,.16), .045, .010), box([ax,y,z], (Wd+.015,0,.205), (.018,.022,.014), .006)])
        lock = np.maximum(box(q, (0,-Dp-.016,.225), (.055,.014,.062), .008), -np.minimum(np.maximum(length(q[0], z-.235)-.013, y+Dp+.012), box(q, (0,-Dp-.03,.21), (.0055,.02,.022))))
        o['brass'] = lock
        g = np.maximum(ell(q, (0,0,.22), (.30,.19,.135)), box(q, (0,0,.25), (Wd-.03,Dp-.03,.15)))
        for c, n, r1, h1 in inside: g = np.minimum(g, disc(p, c, n, r1, h1, .003))
        for c, n, r1, h1 in out: g = np.minimum(g, disc(p, c, n, r1, h1, .003))
        g = np.minimum(g, ell(p, (-.12,-.25,0), (.13,.06,.02))); o['gold'] = g
        # goblet
        G = (.34,-.045); r = length(x-G[0], y-G[1]); u = [r, 0*r, z]
        cup = np.maximum(np.maximum(ell(u, (0,0,.245), (.092,1,.125)), -ell(u, (0,0,.25), (.078,1,.108))), z-.285)
        cup = np.minimum(cup, length(r-.088, z-.283)-.0085)
        foot = smin(smax(r-.078, z-.014, .008), chain(u, [(0,0,.0),(0,0,.035),(0,0,.13)], [.055,.02,.016], .02), .02)
        foot = np.minimum(foot, ell(u, (0,0,.078), (.03,1,.019))); foot = np.minimum(foot, length(r-.093, z-.225)-.007)
        o['gob'] = smin(cup, foot, .015); o['wine'] = np.maximum(r-.082, np.abs(z-.232)-.012)
        gq = fold([x-G[0], y-G[1], z], 6, .3); o['gem'] = ell(gq, (.088,0,.253), (.012,.013,.016))
        return {k: np.maximum(v, -z) for k, v in o.items()}
    s = Surf(fn, (-.5,-.44,-.02), (.47,.44,.66), .0036); P = s.P0
    wo, li, ir, br, go, gb, wi, ge = [s.g(k) for k in ('wood','lid','iron','brass','gold','gob','wine','gem')]
    l = (P-hinge)@ML; l[:, 1] += Dp; ang = np.arctan2(l[:,2], l[:,1])
    gap = lambda u, w: ss(w, .0, np.abs((u+.5) % 1-.5))
    gr = wo*gap(P[:,2]/.098, .05)+li*gap(ang/(math.pi/7), .035)
    P2 = P.copy(); P2[:, 1:] *= 12; grain = fbm(P2, 4, 4, 3)
    d = (wo|li)*(-.009*gr)+(wo|li)*(.0035*grain+chips(P, 14, .010, 2))+ir*(.003*fbm(P, 16, 4, 2)-.004*ss(.6, .1, voro(P, 22, 3)[0]))+(gb|br)*.002*fbm(P, 20, 3, 5)
    s.disp(d); s.c1, s.c2 = s.curv(3), s.curv(40); s.paint(); m_wood(s, wo); m_wood(s, li); m_iron(s, ir, .5, (84,81,80)); m_brass(s, br)
    tone = np.ones(len(P), F); gi = np.where(go)[0]; best = np.full(len(gi), 9.)
    for c, v in zip(tone_c, tone_v):
        dd = np.linalg.norm(P[gi]-np.array(c), axis=1); b = dd < best; tone[gi[b]] = v; best[b] = dd[b]
    m_brass(s, go, (190,142,62), 1.2, tone); m_brass(s, gb, (158,122,70)); s.col[wi] = lin(48,6,8); s.rough[wi] = .2; s.met[wi] = 0
    s.col[ge] = lin(126,14,16); s.rough[ge] = .22; s.met[ge] = 0
    return s, dict(tris=13500, res=512, center=True)

def dragon():
    # f = forward (towards the player) = -y
    V = lambda x, f, z: (x, -f, z)
    HM = rot('z', 36)@rot('x', 10)@rot('y', 20); HO = np.array(V(-.05, .27, 1.20)); HS = 1.30   # head frame (y = backwards) and scale
    neck = curve([V(0,-.10,.60),V(0,.09,.70),V(0,.13,.86),V(-.015,.08,1.01),V(-.04,.12,1.12),V(-.06,.21,1.18)], 13)
    nrad = np.interp(np.linspace(0,1,13), [0,.2,.4,.6,.8,1], [.19,.205,.16,.128,.112,.10])
    tail = curve([V(0,-.32,.46),V(-.10,-.47,.36),V(-.32,-.49,.27),V(-.49,-.32,.25),V(-.525,-.06,.245),V(-.50,.20,.24),V(-.44,.36,.26),V(-.40,.47,.33)], 20)
    trad = np.linspace(1, 0, 20)**.9*.13+.010
    horn = curve([(.055,.05,.055),(.105,.14,.13),(.165,.245,.165),(.200,.35,.215),(.190,.42,.30)], 11); hrad = np.linspace(1, 0, 11)**.85*.036+.005
    horn2 = curve([(.082,.055,.0),(.145,.12,.015),(.185,.205,.055)], 6)
    horn3 = curve([(.070,.05,-.06),(.115,.105,-.075),(.145,.175,-.06)], 5)
    W0, W1, W2 = V(.12,-.05,.80), V(.34,-.27,.98), V(.44,-.04,1.38)
    fing = [curve([W2, V(.64,.08,1.12), V(.71,.10,.70)], 9), curve([W2, V(.68,-.13,1.14), V(.76,-.24,.54)], 9),
            curve([W2, V(.60,-.33,1.12), V(.62,-.56,.46)], 9), curve([W1, V(.27,-.42,.78), V(.12,-.46,.46)], 9)]
    tris = []
    def patch(A, B, sag, sc, n=5):
        A, B = np.array(A), np.array(B); m = len(A)-1; G = np.zeros((n+1, m+1, 3))
        for i in range(n+1):
            u = i/n; e = 1-sc*math.sin(math.pi*u)
            for j in range(m+1):
                t = j/m*e*m; k = min(int(t), m-1); a = A[k]+(A[k+1]-A[k])*(t-k); b = B[k]+(B[k+1]-B[k])*(t-k)
                G[i, j] = a+(b-a)*u+np.array(sag)*math.sin(math.pi*u)*(j/m)**.7
        for i in range(n):
            for j in range(m): tris.extend([(G[i,j],G[i+1,j],G[i+1,j+1]), (G[i,j],G[i+1,j+1],G[i,j+1])])
    patch(fing[0], fing[1], (-.035,0,0), .20); patch(fing[1], fing[2], (-.05,0,0), .22); patch(fing[2], np.vstack([fing[3]]), (-.02,.0,.0), .16)
    tris.append((W0, W1, W2)); patch(np.linspace(W2, W1, 9), np.linspace(W2, W0, 9), (0,.03,0), 0, 3)
    tris[:] = [t for t in tris if np.linalg.norm(np.cross(np.subtract(t[1], t[0]), np.subtract(t[2], t[0]))) > 1e-6]
    def spikes(C, i0, i1, h0, h1, skip=1):
        r = []
        for i in range(i0, i1, skip):
            t = C[min(i+1, len(C)-1)]-C[i-1]; t = t/np.linalg.norm(t); r.append((i, t))
        return r
    dors = []                                                                              # dorsal plates: position, back direction, size
    NC = curve(neck, 40)
    for i in range(3, 38, 3):
        t = NC[i+1]-NC[i-1]; t /= np.linalg.norm(t); b = np.cross(t, [1,0,0]); b *= np.sign(b[1]+.35*b[2]); b /= np.linalg.norm(b)
        rr = np.interp(i/39*12, range(13), nrad); dors.append((NC[i]+b*rr*.8, b, t, .062 if i < 30 else .045, rr))
    for a, bz in ((V(0,-.22,.66), .055), (V(0,-.32,.60), .055)): dors.append((np.array(a), np.array([0,.6,.8]), np.array([0,-.8,.6]), bz, .1))
    TC = curve(tail, 60)
    for i in range(6, 50, 4):
        t = TC[i+1]-TC[i-1]; t /= np.linalg.norm(t); b = np.array([0,0,1.])-t*t[2]; b /= np.linalg.norm(b); rr = np.interp(i/59*19, range(20), trad); dors.append((TC[i]+b*rr*.7, b, -t, .034+.40*rr, rr))
    def paw(p, c, yaw, sz, n=4, drop=0.):
        d = None; cl = None
        for i in range(n):
            a = math.radians(yaw+(-36+72*i/(n-1))); dx, df = math.sin(a), math.cos(a); q = lambda l, z: (c[0]+dx*l*sz, c[1]-df*l*sz, c[2]+z*sz)
            t = chain(p, [q(.0,.25), q(.55,.42), q(1.05,.16)], [.30*sz,.235*sz,.20*sz], .1*sz)
            k = chain(p, [q(1.08,.22), q(1.42,.16), q(1.60,-.16-drop)], [.155*sz,.11*sz,.02*sz], .03*sz)
            d = t if d is None else smin(d, t, .06*sz); cl = k if cl is None else np.minimum(cl, k)
        return d, cl
    up_teeth = [(.040,-.285,.034), (.052,-.235,.022), (.056,-.19,.026), (.062,-.145,.018), (.066,-.10,.020)]
    lo_teeth = [(.026,-.225,.032), (.036,-.18,.020), (.044,-.135,.022)]
    def fn(p):
        x, y, z = p; q = [np.abs(x), y, z]; o = {}
        # plinth
        pl = smin(box(p, (0,0,.05), (.56,.56,.055), .02), box(p, (0,0,.13), (.485,.485,.085), .022), .012)
        mould = np.abs(np.maximum(np.abs(x), np.abs(y))-.485)-.012; pl = np.minimum(pl, np.maximum(box(p, (0,0,.186), (.512,.512,.026), .014), -9)); o['plinth'] = pl
        # torso, haunches
        b = chain(p, neck, nrad, .05); b = smin(b, ell(p, V(0,-.22,.50), (.19,.24,.18)), .10); b = smin(b, ell(q, V(.085,.17,.72), (.10,.10,.13)), .06)
        b = smin(b, chain(p, tail, trad, .03), .06)
        hl = ell(local(q, rot('y', 14), V(.245,-.16,.44)), (0,0,0), (.115,.21,.185)); hl = smin(hl, cone(q, V(.30,.0,.47), V(.335,.045,.44), .085, .068), .06)
        hl = smin(hl, chain(q, [V(.335,.045,.43),V(.35,-.13,.29),V(.35,-.02,.24)], [.062,.042,.045], .03), .04); b = smin(b, hl, .045)
        fl = chain(q, [V(.165,.10,.73),V(.275,-.0,.54),V(.255,.17,.40),V(.235,.30,.265)], [.105,.072,.058,.046], .04)
        fl = smin(fl, ell(q, V(.185,.09,.70), (.105,.12,.14)), .05); b = smin(b, fl, .05)
        b = smin(b, cone(q, V(.275,-.02,.54), V(.31,-.10,.58), .035, .006), .02)                # elbow spur
        d1, c1 = paw(q, V(.235,.30,.215), 6, .125, 4, .35); d2, c2 = paw(q, V(.355,.03,.21), 14, .115, 3); b = smin(smin(b, d1, .03), d2, .03)
        # wing arms
        w = chain(q, [W0, W1, W2], [.062,.045,.036], .02); b = smin(b, w, .04); f = None
        for i, c in enumerate(fing):
            k = chain(q, c, np.linspace(.027, .010, 9) if i < 3 else np.linspace(.03,.02,9), .01); f = k if f is None else smin(f, k, .015)
        m = sheet(q, tris, .0105); b = smin(b, smin(f, m, .022), .02)
        # head
        h = [v/F(HS) for v in local(p, HM, HO)]; hx = h[0]; h = [np.abs(hx), h[1], h[2]]
        sk = ell(h, (0,.02,.0), (.088,.12,.074)); sk = smin(sk, ell(h, (.055,.03,-.035), (.048,.08,.05)), .03)
        sk = smin(sk, chain(h, [(0,-.06,.012),(0,-.17,-.006),(0,-.275,-.022)], [.072,.060,.050], .03), .045)
        sk = smin(sk, cone(h, (.030,-.10,-.02), (.026,-.27,-.03), .042, .032), .02)           # upper lip
        sk = smin(sk, ell(h, (.026,-.292,.004), (.021,.026,.019)), .018)                         # nostril bumps
        sk = smin(sk, cone(h, (0,-.05,.062), (0,-.24,.022), .013, .011), .02)                 # nose ridge
        sk = smin(sk, chain(h, [(.028,-.135,.036),(.068,-.080,.060),(.098,-.01,.074),(.130,.055,.100)], [.013,.023,.022,.005], .012), .016)  # brow
        sk = smin(sk, cone(h, (.060,-.09,-.022), (.092,.02,-.028), .020, .026), .02)            # cheek bone
        sk = smax(sk, -ell(h, (.034,-.318,.008), (.0095,.02,.0085)), .006)
        sk = smax(sk, -ell(h, (.084,-.072,.022), (.032,.040,.027)), .012)
        jaw = chain(h, [(.055,.035,-.075),(.044,-.08,-.127),(.024,-.215,-.168)], [.034,.028,.024], .02); jaw = smin(jaw, cone(h, (0,-.05,-.125), (0,-.222,-.172), .026, .023), .03)
        jaw = smin(jaw, chain(h, [(0,-.215,-.176),(0,-.24,-.215),(0,-.225,-.25)], [.018,.012,.003], .01), .02)
        sk = smin(sk, jaw, .018); b = smin(b, sk*HS, .035)
        o['body'] = b; hn = chain(h, horn, hrad, .008); hn = np.minimum(hn, chain(h, horn2, np.linspace(.024,.004,6), .006)); hn = np.minimum(hn, chain(h, horn3, np.linspace(.019,.003,5), .006))
        for i in range(3): hn = np.minimum(hn, cone(h, (0,-.02+.055*i,.062), (0,.045+.06*i,.112-.006*i), .017, .003))
        hn = hn*HS
        hn = np.minimum(hn, chain(q, [W2, V(.43,.03,1.44), V(.40,.09,1.465)], [.026,.017,.004], .01))
        for P0, bk, tg, sz, rr in dors:
            sd = np.cross(bk, tg); l = [(x-P0[0])*sd[0]+(y-P0[1])*sd[1]+(z-P0[2])*sd[2], (x-P0[0])*tg[0]+(y-P0[1])*tg[1]+(z-P0[2])*tg[2], (x-P0[0])*bk[0]+(y-P0[1])*bk[1]+(z-P0[2])*bk[2]]
            hn = np.minimum(hn, cone([l[0]*1.6, l[1], l[2]], (0,.2*sz,-.2*sz), (0,-.75*sz,1.45*sz), .52*sz, .06*sz)*.8)
        for c in fing[:3]:
            v = (c[-1]-c[-2]); v /= np.linalg.norm(v); hn = np.minimum(hn, cone(q, c[-1], c[-1]+v*.05, .014, .003))
        o['horn'] = hn; te = np.minimum(c1, c2)
        for tx, ty, l in up_teeth: te = np.minimum(te, cone(h, (tx,ty,-.050), (tx*1.02,ty+.004,-.058-l*1.25), .0105, .002)*HS)
        for tx, ty, l in lo_teeth: te = np.minimum(te, cone(h, (tx,ty,-.152+.024*(ty+.225)/.09), (tx*1.05,ty,-.136+.024*(ty+.225)/.09+l), .009, .002)*HS)
        o['claw'] = te; o['eye'] = ell(h, (.068,-.068,.022), (.025,.029,.022))*HS
        return {k: np.maximum(v, -z) for k, v in o.items()}
    s = Surf(fn, (-.82,-.66,-.02), (.82,.70,1.72), DR_H); P = s.P0; bo, ho, cl, ey, pl = [s.g(k) for k in ('body','horn','claw','eye','plinth')]
    pts = [P[:,0], P[:,1], P[:,2]]; ax = np.abs(P[:,0]); f = -P[:,1]; z = P[:,2]; q = [ax, P[:,1], z]
    # distances to landmark parts steer the skin detail
    N = s.N; wing = ss(.05, .02, evalf(lambda p: {'a': sheet([np.abs(p[0]), p[1], p[2]], tris, .0105)}, P)['a'])*(ax > .1)
    h = (P-HO)@HM/HS; hd = ss(.16, .10, np.linalg.norm(np.stack([h[:,0]*1.0, np.where(h[:,1] < 0, h[:,1]*.45, h[:,1]), h[:,2]], 1), axis=1))
    D = np.linalg.norm(P[:, None]-NC[None, ::2], axis=2).astype(F) if len(P) < 4e6 else None; ni = D.argmin(1)*2; nd = D.min(1); del D
    arcl = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(NC, axis=0), axis=1))]); T = np.gradient(NC, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)
    al = arcl[ni]+((P-NC[ni])*T[ni]).sum(1); rel = P-NC[ni]; front = np.cross(T[ni], [1.,0,0]); front *= np.where((front*[0,-1,-.3]).sum(1) > 0, 1, -1)[:, None]
    fr = (rel*front).sum(1)/np.maximum(np.linalg.norm(rel, axis=1), 1e-5)
    nk = np.interp(ni/39*12, range(13), nrad)
    belly = bo*ss(.62, .78, fr)*(1-hd)*ss(.08, .10, ni/39)*ss(1.35, 1.1, nd/nk)*ss(.17, .13, ax)*(1-wing)
    a1, a2, cid = voro(P+.02*fbm(P, 5, 2, 3)[:, None], 27, 5); b1, b2, bid = voro(P, 48, 6); edge = a2-a1; be = b2-b1
    scale = .0085*ss(0, .45, edge)*(.5+.7*cid)-.003; small = .0045*ss(0, .45, be)-.002
    big = np.clip(1-hd-.7*ss(.35, .2, z), 0, 1)
    plate = ((al*17) % 1); bands = .020*(plate**.7)-.006
    vein = -.004*ss(.05, .0, np.abs(fbm(P, 9, 3, 14)))
    d = bo*((1-wing)*(1-belly)*(big*scale+(1-big)*small)+belly*bands+wing*(vein+.004*fbm(P, 12, 4, 6))+.004*fbm(P, 14, 4, 1)+.8*chips(P, 7, .012, 8))
    hr = np.linalg.norm(h, axis=1); ring = np.abs(h[:,0]) > .04
    d += ho*(.0011*np.sin(hr*230+2*fbm(P, 12, 2, 5))*ss(.10, .16, hr)*ss(.55, .5, hr)*ring*(hr < .6)+.003*fbm(P, 20, 3, 2)); d += cl*.0015*fbm(P, 30, 3, 2)
    seam = np.abs(((z-.0)/.105) % 1-.5) < 0
    ck = ss(.03, .003, np.abs(fbm(P, 3.2, 4, 31)))*ss(.0, .3, fbm(P, 2, 2, 7))
    d += pl*(.014*fbm(P, 6, 5, 1)+chips(P, 8, .035, 4)-.012*ck); d -= (bo & (wing < .5))*.007*ck; s.disp(d)
    s.c1, s.c2 = s.curv(4), s.curv(50); s.paint()
    m_stone(s, bo, (124,117,107), (56,52,48), (190,180,160), moss=.35); m_stone(s, pl, (104,97,87), (46,42,39), moss=.7); m_stone(s, ho, (150,136,112), (74,64,54), (210,196,166), .1); m_stone(s, cl, (134,122,102), (70,60,50), (200,188,160), .0)
    mb = bo & (wing > .5); s.col[mb] = mix(s.col[mb], lin(58,47,43), .45); s.col[bo] = mix(s.col[bo], lin(116,104,86), (.35*belly)[bo])
    s.col *= (.62+.38*ss(.25, 1.0, P[:,2]))[:, None]**(~pl)[:, None]
    mouth = ss(.05, .02, np.sqrt((h[:,0]/1.)**2+((h[:,1]+.12)*.32)**2+((h[:,2]+.085)*1.1)**2)); s.col[bo] = mix(s.col[bo], lin(20,9,7), (.85*mouth)[bo])
    s.col[ey] = lin(255,120,20); s.em[ey] = lin(205,62,4); s.rough[ey] = .3
    near = ss(.045, .02, np.sqrt((np.abs(h[:,0])-.078)**2+(h[:,1]+.068)**2+(h[:,2]-.017)**2)); s.em[bo] = (lin(150,34,4)*.5*near[:, None])[bo]
    return s, dict(tris=20200, res=1024, em=256, scale=.9)
DR_H = .0054

PROPS = dict(brazier=brazier, skull=skull, candles=candles, dragon=dragon, corner=corner, chest=chest)

# ------------------------------------------------------------------ Blender side
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; return sc
def to_mesh(name, V, Q):
    me = bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(F).ravel())
    me.loops.add(Q.size); me.loops.foreach_set('vertex_index', Q.astype(np.int32).ravel()); me.polygons.add(len(Q))
    me.polygons.foreach_set('loop_start', np.arange(0, Q.size, Q.shape[1], dtype=np.int32))
    me.update(calc_edges=True); me.validate(); me.shade_smooth(); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob
def attr(me, n, C): a = me.attributes.new(n, 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([C, np.ones((len(C), 1), F)], 1).astype(F).ravel())
def build(name):
    t0 = time.time(); sc = reset(); s, cfg = PROPS[name](); print(name, 'hi verts', len(s.V), 'sdf %.0fs' % (time.time()-t0), flush=True)
    hi = to_mesh('hi', s.V, s.Q); attr(hi.data, 'c', np.clip(s.col, 0, 1)); attr(hi.data, 'orm', np.clip(np.stack([np.ones(len(s.V)), s.rough, s.met], 1), 0, 1)); attr(hi.data, 'em', np.clip(s.em, 0, 1))
    if 'scale' in cfg or 'center' in cfg:
        s.V = s.V*F(cfg.get('scale', 1))
        if 'center' in cfg: s.V[:, :2] -= (s.V[:, :2].min(0)+s.V[:, :2].max(0))/2
        hi.data.vertices.foreach_set('co', s.V.astype(F).ravel()); hi.data.update()
    lo = to_mesh(name, s.V, s.Q); bpy.context.view_layer.objects.active = lo; lo.select_set(True)
    dm = lo.modifiers.new('d', 'DECIMATE'); dm.ratio = cfg['tris']/len(s.T); dm.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
    # drop crumbs and the invisible underside
    import bmesh
    bm = bmesh.new(); bm.from_mesh(lo.data); seen = set(); kill = []
    for v in bm.verts:
        if v in seen: continue
        st, isl = [v], []; seen.add(v)
        while st:
            a = st.pop(); isl.append(a)
            for e in a.link_edges:
                b = e.other_vert(a)
                if b not in seen: seen.add(b); st.append(b)
        if len(isl) < 14: kill += isl
    bmesh.ops.delete(bm, geom=kill, context='VERTS')
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < -.9 and max(v.co.z for v in f.verts) < .012], context='FACES')
    bm.to_mesh(lo.data); bm.free(); lo.data.validate(); lo.data.shade_smooth()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0025, area_weight=.3, margin_method='FRACTION'); bpy.ops.object.mode_set(mode='OBJECT')
    # high-poly material: emission of painted attribute, colour multiplied with AO
    mh = bpy.data.materials.new('mh'); mh.use_nodes = True; nt = mh.node_tree; nt.nodes.clear(); N = nt.nodes.new
    out, em, at, ao, gm, mx = N('ShaderNodeOutputMaterial'), N('ShaderNodeEmission'), N('ShaderNodeAttribute'), N('ShaderNodeAmbientOcclusion'), N('ShaderNodeMath'), N('ShaderNodeVectorMath')
    ao.inputs['Distance'].default_value = .22; ao.samples = 8; gm.operation = 'MULTIPLY_ADD'; gm.inputs[1].default_value = .86; gm.inputs[2].default_value = .14; mx.operation = 'SCALE'
    nt.links.new(ao.outputs['AO'], gm.inputs[0]); nt.links.new(at.outputs['Color'], mx.inputs[0]); nt.links.new(gm.outputs[0], mx.inputs['Scale']); nt.links.new(em.outputs[0], out.inputs[0]); hi.data.materials.append(mh)
    bpy.ops.mesh.primitive_plane_add(size=6); fl = bpy.context.object; fl.name = 'floor'
    ml = bpy.data.materials.new(name); ml.use_nodes = True; lt = ml.node_tree; lo.data.materials.append(ml); L = lt.nodes.new; bs = [n for n in lt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
    def bake(key, res, kind, samples, colour):
        im = bpy.data.images.new(f'{name}_{key}', res, res, alpha=False); im.colorspace_settings.name = 'sRGB' if colour else 'Non-Color'
        n = L('ShaderNodeTexImage'); n.image = im; lt.nodes.active = n; [setattr(k, 'select', k == n) for k in lt.nodes]
        bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active = lo; sc.cycles.samples = samples
        bpy.ops.object.bake(type=kind, use_selected_to_active=True, cage_extrusion=.02 if name == 'candles' else .012, max_ray_distance=.05 if name == 'candles' else .03, margin=6, margin_type='EXTEND', normal_space='TANGENT'); im.pack(); return n
    at.attribute_name = 'c'; nt.links.new(mx.outputs[0], em.inputs[0]); nc = bake('color', cfg['res'], 'EMIT', 12, True)
    nt.links.new(at.outputs['Color'], em.inputs[0]); at.attribute_name = 'orm'; no = bake('orm', cfg['res']//2 if name in ('candles','skull','dragon') else cfg['res'], 'EMIT', 2, False)
    nn = bake('normal', cfg['res'], 'NORMAL', 2, False)
    lt.links.new(nc.outputs[0], bs.inputs['Base Color']); sp = L('ShaderNodeSeparateColor'); lt.links.new(no.outputs[0], sp.inputs[0])
    lt.links.new(sp.outputs[1], bs.inputs['Roughness']); lt.links.new(sp.outputs[2], bs.inputs['Metallic']); nm = L('ShaderNodeNormalMap'); lt.links.new(nn.outputs[0], nm.inputs['Color']); lt.links.new(nm.outputs[0], bs.inputs['Normal'])
    if cfg.get('em'):
        at.attribute_name = 'em'; ne = bake('emit', cfg['em'], 'EMIT', 4, True); lt.links.new(ne.outputs[0], bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value = 1
    bpy.data.objects.remove(hi); bpy.data.objects.remove(fl)
    for k, v in cfg.get('empties', {}).items():
        e = bpy.data.objects.new(k, None); e.location = v; e.parent = lo; e.empty_display_size = .05; sc.collection.objects.link(e)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(WORK, name+'.blend'), compress=True); print(name, 'tris', len(lo.data.polygons), 'dims', [round(v, 2) for v in lo.dimensions], 'total %.0fs' % (time.time()-t0), flush=True)

def lights(sc, warm_from=-1, S=1.):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.10,.12,.16,1); w.node_tree.nodes['Background'].inputs[1].default_value = .5
    def area(loc, col, e, size, tgt):
        from mathutils import Vector
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.color = col; l.size = size; o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
    area((warm_from*3.2*S,-1.2*S,3.0*S), (1,.55,.25), 260*S*S, .8, (0,0,.4)); area((3*S,1.5*S,4*S), (.45,.62,1), 90*S*S, 2.5, (0,0,.3))
def camera(sc, tgt, dist, lens, el=55):
    c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); e = math.radians(el)
    o.location = (tgt[0], tgt[1]-dist*math.cos(e), tgt[2]+dist*math.sin(e)); o.rotation_euler = (math.radians(90-el), 0, 0); sc.collection.objects.link(o); sc.camera = o
def beams(sc, x, y):
    m = bpy.data.materials.new('beam'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.045,.02,.012,1)
    for c, d in (((.8, 0), (2.15, .55)), ((0, -.8), (.55, 2.15))):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x+c[0], y+c[1], .2)); o = bpy.context.object; o.scale = (d[0]-.004, d[1]-.004, .398); o.data.materials.append(m)
def table(sc):
    bpy.ops.mesh.primitive_plane_add(size=40); f = bpy.context.object; m = bpy.data.materials.new('t'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; n = m.node_tree.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 60; n.inputs['Detail'].default_value = 8
    r = m.node_tree.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.018,.016,.014,1); r.color_ramp.elements[1].color = (.085,.075,.062,1); m.node_tree.links.new(n.outputs[0], r.inputs[0]); m.node_tree.links.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .85; f.data.materials.append(m)
def shoot(sc, path, w, h, spp=24):
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .4
    sc.render.filepath = path; bpy.ops.render.render(write_still=True)
def test(name, el=55, tag=''):
    bpy.ops.wm.open_mainfile(filepath=os.path.join(WORK, name+'.blend')); sc = bpy.context.scene; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; ob = bpy.data.objects[name]; table(sc); lights(sc); (name == 'corner' and beams(sc, 0, 0))
    d = ob.dimensions; import mathutils; bb = [mathutils.Vector(c) for c in ob.bound_box]; c = sum(bb, mathutils.Vector())/8; camera(sc, c, 9*max(d)*.62, 165, el); shoot(sc, os.path.join(WORK, name+tag+'.png'), 640, 640)

def quantize(path):
    """normals to int8, uvs to uint16 (KHR_mesh_quantization, read natively by three.js); positions stay float"""
    import json, struct
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); bin_ = b[28+n:]
    raw = [bin_[v.get('byteOffset', 0):v.get('byteOffset', 0)+v['byteLength']] for v in j['bufferViews']]
    for m in j['meshes']:
        for pr in m['primitives']:
            for k, a in pr['attributes'].items():
                a = j['accessors'][a]; i = a['bufferView']
                if k == 'NORMAL':
                    v = np.frombuffer(raw[i], F).reshape(-1, 3); q = np.zeros((len(v), 4), np.int8); q[:, :3] = np.round(np.clip(v, -1, 1)*127); a['componentType'] = 5120
                elif k == 'TEXCOORD_0':
                    q = np.round(np.clip(np.frombuffer(raw[i], F).reshape(-1, 2), 0, 1)*65535).astype(np.uint16); a['componentType'] = 5123
                else: continue
                a['normalized'] = True; a.pop('min', 0); a.pop('max', 0); raw[i] = q.tobytes(); j['bufferViews'][i]['byteStride'] = 4
    out = b''
    for v, r in zip(j['bufferViews'], raw): v['byteOffset'] = len(out); v['byteLength'] = len(r); out += r+b'\0'*(-len(r) % 4)
    j['buffers'][0]['byteLength'] = len(out)
    for k in ('extensionsUsed', 'extensionsRequired'): j[k] = sorted(set(j.get(k, [])+['KHR_mesh_quantization']))
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' '*(-len(js) % 4)
    open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28+len(js)+len(out))+struct.pack('<II', len(js), 0x4E4F534A)+js+struct.pack('<II', len(out), 0x004E4942)+out)
def export():
    sc = reset()
    for n in PROPS:
        with bpy.data.libraries.load(os.path.join(WORK, n+'.blend')) as (a, b): b.objects = [o for o in a.objects if o.startswith(n)]
        for o in b.objects: sc.collection.objects.link(o)
    p = os.path.join(OUT, 'props.glb')
    bpy.ops.export_scene.gltf(filepath=p, export_format='GLB', export_image_format='WEBP', export_image_quality=78, export_yup=True, export_apply=False, export_materials='EXPORT', export_extras=False, export_cameras=False, export_lights=False, export_animations=False)
    quantize(p); print('GLB', os.path.getsize(p)/1e6, 'MB', {n: len(bpy.data.objects[n].data.polygons) for n in PROPS}, flush=True)
def preview():
    """renders the exported file, not the sources"""
    sc = reset(); bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, 'props.glb')); table(sc)
    pos = dict(brazier=(-1.45,.75), dragon=(0,.75), chest=(1.4,.75), skull=(-1.25,-.85), candles=(-.25,-.85), corner=(.95,-.65))
    for n, (x, y) in pos.items(): bpy.data.objects[n].location = (x, y, 0)
    beams(sc, *pos['corner']); lights(sc, S=1.5); camera(sc, (0,.05,.3), 10, 85); shoot(sc, os.path.join(OUT, 'preview.png'), 1500, 1200, 32)

if __name__ == '__main__':
    a = sys.argv[1:]; only = '--only' in a; el = [float(x[5:]) for x in a if x.startswith('--el=')]; names = [x for x in a if x in PROPS] or list(PROPS)
    if '--export' not in a and '--test' not in a:
        for n in names: build(n)
    if only or '--test' in a:
        for n in names: test(n, *(el or [55]))
    else: export(); preview()
