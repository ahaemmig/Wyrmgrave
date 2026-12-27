"""The objects at the edges of the single boards (bones, runes, trees, ice, wings, spikes, eggs).
Same method and helpers as make-props.py.

  python make-boards.py                 build all, export out/board-<name>.glb
  python make-boards.py --only anvil    rebuild + test render of this one
"""
import importlib.util, os, sys, math
_s = importlib.util.spec_from_file_location('mp', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'make-props.py'))
mp = importlib.util.module_from_spec(_s); _s.loader.exec_module(mp)
import numpy as np, bpy
from importlib import import_module
globals().update({k: getattr(mp, k) for k in dir(mp) if not k.startswith('__')})

def m_bone(s, m):
    P = s.P0[m]; c1, c2 = s.c1[m], s.c2[m]
    c = mix(lin(112,92,62), lin(186,168,132), ss(-.45, .4, fbm(P, 7, 4, 13))); c = mix(c, lin(78,56,36), .6*ss(.0, .45, fbm(P, 5, 4, 23)))
    c = mix(c, lin(40,26,17), .8*ss(.05, 1., -c1)); c = mix(c, lin(46,31,20), .7*ss(.2, 2.4, -c2)); c = mix(c, lin(230,218,186), .6*ss(.1, .8, c1))
    s.col[m] = c; s.rough[m] = .66+.15*ss(0, 1, -c1)
def finish(s, d):
    s.disp(d); s.c1, s.c2 = s.curv(4), s.curv(45); s.paint()
def longbone(p, a, b, r):
    """a thigh bone: shaft with two knobs at each end"""
    a, b = np.array(a, float), np.array(b, float); u = (b-a)/np.linalg.norm(b-a); v = np.cross(u, [0,0,1.]); v = v/(np.linalg.norm(v)+1e-9)
    d = cone(p, a, b, r, r*.9)
    for e, k in ((a, 1), (b, -1)):
        for q in (-1, 1): d = smin(d, sphere(p, e+v*q*r*1.05, r*1.45), r*1.1)
    return d
def plinth(p, R=.46, H=.2):
    x, y, z = p; q = fold(p, 8, math.pi/8)
    a = smax(smax(q[0]-R, z-H*.55, .03), -z, .01); return smin(a, smax(smax(q[0]-R*.88, z-H, .03), -z, .01), .012)

def bones():
    """ribs and spine standing out of a heap of bones"""
    R = np.random.default_rng(5); L = []
    for i in range(34):
        a, r = R.uniform(0, 6.283), .40*math.sqrt(R.random()); l = R.uniform(.12, .23); t = R.uniform(0, 6.283); up = R.uniform(-.35, .35)
        c = np.array([r*math.cos(a), r*math.sin(a), .05+.27*(1-(r/.44)**2)*R.uniform(.5, 1)]); u = np.array([math.cos(t), math.sin(t), up])*l
        p0, p1 = c-u, c+u; p0[2], p1[2] = max(p0[2], .03), max(p1[2], .03); L.append((p0, p1, R.uniform(.020, .032)))
    sp = curve([(0,.16,.20),(.01,.13,.55),(0,.06,.88),(-.01,-.04,1.14),(0,-.16,1.30)], 15)
    ribs = []
    for i in range(6):
        z = .60+.115*i; w = [.27,.31,.32,.30,.26,.19][i]; k = np.interp(z, sp[:,2], sp[:,1])
        for sd in (-1, 1):
            if (i, sd) in ((1, 1), (4, -1)): continue
            e = 1. if (i, sd) != (3, 1) else .55
            ribs.append((curve([(0,k,z),(sd*w*.65,k+.03,z+.03),(sd*w,k-.13,z-.05),(sd*w*.82,k-.30,z-.14),(sd*w*.42,k-.38,z-.19)], 12)[:int(12*e)], .021))
    def fn(p):
        x, y, z = p; h = ell(p, (0,0,0), (.47,.45,.24)); o = {'earth': smax(h, -z, .004)}; d = None
        for a, b, r in L: c = longbone(p, a, b, r); d = c if d is None else np.minimum(d, c)
        v = None
        for i, c in enumerate(sp):
            u = sp[min(i+1, 14)]-sp[max(i-1, 0)]; u /= np.linalg.norm(u)
            e = smin(cone(p, c-u*.022, c+u*.022, .042, .042), cone(p, c, c+np.array([0,.095,.01]), .018, .008), .02); e = smin(e, cone(p, c-np.array([.075,0,0]), c+np.array([.075,0,0]), .014, .014), .02); v = e if v is None else smin(v, e, .012)
        for c, r in ribs: v = smin(v, chain(p, c, np.linspace(r, r*.62, len(c)), .004), .012)
        o['bone'] = np.minimum(d, v); return {k: np.maximum(a, -z) for k, a in o.items()}
    s = Surf(fn, (-.62,-.62,-.02), (.62,.62,1.42), .0052); P = s.P0; b, e = s.g('bone'), s.g('earth')
    finish(s, b*(.004*fbm(P, 16, 4, 1)-.005*ss(.012, .001, np.abs(fbm(P, 6, 4, 91)))*ss(.1, .3, fbm(P, 4, 2, 5)))+e*.03*fbm(P, 8, 5, 2)); m_stone(s, e, (74,62,50), (30,25,21), (120,106,88)); m_bone(s, b)
    return s, dict(tris=11000, res=1024)

def rune_glow(s, m, d, col, w=.012):
    """d: distance to carved lines"""
    k = ss(w*1.5, w*.5, d)*m; s.em[:] = np.maximum(s.em, lin(*col)*k[:, None]); s.col[:] = mix(s.col, lin(*col)*.6, .8*k)
def segs(u, v, S):
    d = np.full(u.shape, 9., F)
    for a, b, c, e in S:
        dx, dy = c-a, e-b; t = np.clip(((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy), 0, 1); d = np.minimum(d, length(u-a-t*dx, v-b-t*dy))
    return d
RUNES = [[(0,-1,0,1),(0,1,.6,.5),(0,.35,.6,-.15)], [(-.5,-1,-.5,1),(.5,-1,.5,1),(-.5,.3,.5,-.3)], [(-.1,-1,-.1,1),(-.1,.9,.5,.4),(.5,.4,-.1,0),(-.1,0,.55,-1)], [(0,-1,0,1),(-.55,.35,0,1),(.55,.35,0,1)], [(0,1,.6,.35),(.6,.35,0,-.3),(0,1,-.6,.35),(-.6,.35,0,-.3),(0,-.3,.6,-1),(0,-.3,-.6,-1)]]
def runes(u, v, k, sc): return segs(u/sc, v/sc, RUNES[k % 5])*sc

def pillar():
    """dwarf rune stone: square pillar with bronze bands and glowing runes"""
    def fn(p):
        x, y, z = p; q = [np.abs(x), np.abs(y), z]; m = np.maximum(q[0], q[1]); w = .27-.045*np.clip(z, 0, 1.3); cut = (q[0]+q[1])/math.sqrt(2)
        bx = lambda R, c, a, b, e=.012: smax(smax(smax(m-R, cut-c, .008), z-b, e), a-z, .01)
        o = {'stone': np.minimum.reduce([bx(.42,.52,0,.12,.02), bx(.35,.43,.10,.24,.02), smax(smax(m-w, cut-w*1.24, .01), z-1.22, .02)])}
        top = np.maximum((m*.9+(z-1.60)*.62)/1.09, 1.30-z); o['stone'] = np.minimum(o['stone'], np.minimum(smax(top, cut-.40, .01), bx(.31,.38,1.20,1.32,.015)))
        o['brass'] = np.minimum(np.minimum(bx(w+.022, (w+.022)*1.24, .27, .36), bx(w+.022, (w+.022)*1.24, 1.09, 1.19)), bx(.33,.405,1.235,1.285))
        k = None
        for zz in (.315, 1.14):
            for t in (-.13, 0, .13):
                r = np.minimum(ell(q, (.0+abs(t), .27-.045*zz+.02, zz), (.022,.018,.022)), ell(q, (.27-.045*zz+.02, abs(t), zz), (.018,.022,.022))); k = r if k is None else np.minimum(k, r)
        o['brass'] = np.minimum(o['brass'], k); return {k: np.maximum(a, -z) for k, a in o.items()}
    s = Surf(fn, (-.5,-.5,-.02), (.5,.5,1.72), .0055); P = s.P0; st, br = s.g('stone'), s.g('brass')
    fx = np.abs(P[:,0]) > np.abs(P[:,1]); u = np.where(fx, P[:,1]*np.sign(P[:,0]), -P[:,0]*np.sign(P[:,1])); side = fx*1+(P[:,0]+P[:,1] > 0)*2
    d = np.full(len(P), 9., F)
    for i, z in enumerate((.94, .725, .51)):
        for sd in range(4): a = side == sd; d[a] = np.minimum(d[a], runes(u[a], P[a,2]-z, i+sd, .082))
    d[(P[:,2] < .39) | (P[:,2] > 1.07)] = 9
    kn = np.abs(np.abs(((u*9) % 1)-.5)-np.abs(((P[:,2]*9) % 1)-.5))/9; kb = (P[:,2] > .125)*(P[:,2] < .225)
    finish(s, st*(.006*fbm(P, 9, 5, 1)+chips(P, 9, .018, 4)-.016*ss(.014, .006, d)-.008*kb*ss(.012, .004, kn))+br*(.004*fbm(P, 18, 3, 3)))
    m_stone(s, st, (104,100,98), (44,42,42), (176,168,156), .15); m_brass(s, br, (150,106,48)); rune_glow(s, st, d, (255,142,38))
    return s, dict(tris=7000, res=1024, em=512)

def anvil():
    R = np.random.default_rng(3)
    def fn(p):
        x, y, z = p; q = [np.abs(x), np.abs(y), z]; r = length(x, y); an = np.arctan2(y, x)
        o = {'wood': smax(smax(r-.235-.012*np.sin(an*7)-.008*np.sin(an*13+1), z-.24, .02), -z, .005)}
        o['iron'] = smax(np.maximum(np.abs(r-.25)-.014, np.abs(z-.17)-.026), -9+0*z, .001); o['iron'] = np.minimum(o['iron'], np.maximum(np.abs(r-.25)-.012, np.abs(z-.05)-.02))
        a = box(p, (0,0,.275), (.20,.12,.035), .012); a = smin(a, smax(length(np.maximum(q[0]-.05, 0), q[1]*1.25)-(.052+.9*(z-.36)**2*6), np.abs(z-.36)-.09, .01), .025)
        a = smin(a, box(p, (.05,0,.475), (.20,.088,.05), .01), .02); horn = chain([x, y*.92, z], [(-.12,0,.475),(-.30,0,.488),(-.44,0,.515)], [.062,.043,.008], .01); a = smin(a, smax(horn, z-.523, .008), .02)
        a = np.maximum(a, -box(p, (.205,.02,.52), (.013,.013,.06), 0)); o['iron'] = np.minimum(o['iron'], a)
        M = rot('z', 24)@rot('y', 0); l = local(p, M, (.06,-.015,.0)); o['wood2'] = cone(l, (-.04,0,.575), (.36,-.06,.552), .017, .021)
        hd = box(local(p, M, (.06,-.015,.0)), (-.07,0,.578), (.046,.088,.05), .012); o['steel'] = hd
        return {k: np.maximum(v, -z) for k, v in o.items()}
    s = Surf(fn, (-.5,-.32,-.02), (.52,.34,.68), .0036); P = s.P0; w, w2, ir, st = s.g('wood'), s.g('wood2'), s.g('iron'), s.g('steel'); a = voro(P, 22, 3)[0]
    finish(s, w*.007*fbm(P*np.array([1,1,.15]), 26, 4, 2)+ir*(.003*fbm(P, 14, 4, 2)-.004*ss(.6, .1, a)+chips(P, 16, .007, 7))+st*(.003*fbm(P, 20, 3, 4)))
    m_wood(s, w, 2); m_wood(s, w2, 0); m_iron(s, ir, .35, (84,84,88)); m_iron(s, st, .15, (120,118,116)); kn = np.zeros(len(P))
    return s, dict(tris=6000, res=512)

def tree():
    """old twisted tree with roots, glowing mushrooms and moss"""
    R = np.random.default_rng(12); B = []; tr = curve([(0,0,.0),(.05,.03,.32),(-.05,.05,.66),(.04,.02,.98),(.0,-.02,1.22)], 16); B.append((tr, np.linspace(.22, .115, 16)))
    for a, l, h in ((20,.62,.10),(75,.5,.05),(140,.6,.08),(200,.66,.10),(255,.55,.05),(310,.62,.09)):
        t = math.radians(a); c, s_ = math.cos(t), math.sin(t); w = R.uniform(-.12, .12)
        B.append((curve([(0,0,.34),(.16*c,.16*s_,.19),(.34*c-w*s_,.34*s_+w*c,h),(l*c,l*s_,.0)], 10), np.linspace(.12, .022, 10)))
    tips = []
    for p0, d, l in (((.0,-.02,1.18),(-.75,.10,.55),.62),((.0,-.02,1.18),(.62,-.2,.7),.60),((.02,.02,.95),(.9,.3,.42),.52),((-.04,.05,.68),(-.95,-.15,.35),.50),((0,-.02,1.2),(-.1,.45,.9),.48)):
        d = np.array(d)/np.linalg.norm(d); p0 = np.array(p0); q = p0+d*l; m = (p0+q)/2+R.uniform(-.09, .09, 3); C = curve([p0, m, q], 9); B.append((C, np.linspace(.085, .026, 9)))
        for k in range(3): e = q+d*.2+R.uniform(-.2, .2, 3); B.append((curve([C[5+k], (C[5+k]+e)/2+R.uniform(-.05, .05, 3), e], 6), np.linspace(.034, .008, 6))); tips.append(e)
    mush = [(.27,-.18,.06,.05),(.34,-.10,.045,.04),(.20,-.27,.04,.036),(-.30,-.2,.055,.048),(-.36,-.1,.04,.034),(.14,-.17,.42,.05),(-.15,-.13,.62,.042),(.10,-.15,.78,.036)]
    def fn(p):
        x, y, z = p; d = None
        for c, r in B: k = chain(p, c, r, .02); d = k if d is None else smin(d, k, .055)
        an = np.arctan2(y, x); d = d-.016*np.sin(an*9+z*7+2*np.sin(z*5))*ss(.4, .1, length(x, y)-.05)
        d = smax(d, -ell(p, (.02,-.20,.56), (.062,.10,.11)), .03)
        o = {'wood': d}; m = None
        for a, b, h, r in mush:
            st = cone(p, (a*.9,b*.9,h-.05), (a,b,h), r*.24, r*.2); cp = smax(ell(p, (a,b,h), (r,r,r*.75)), h-z, .004); k = np.minimum(st, cp); m = k if m is None else np.minimum(m, k)
        o['mush'] = m; o['earth'] = ell(p, (0,0,0), (.50,.46,.085)); return {k: np.maximum(v, -z) for k, v in o.items()}
    s = Surf(fn, (-.98,-.78,-.02), (.98,.78,1.98), .0062); P = s.P0; w, m, e = s.g('wood'), s.g('mush'), s.g('earth'); G = P*np.array([1,1,.22])
    finish(s, w*(.017*fbm(G, 17, 4, 2)+.008*fbm(P, 9, 3, 7))+e*.03*fbm(P, 9, 5, 2)+m*.0015*fbm(P, 30, 2, 2))
    m_wood(s, w, 2); s.col[w] = s.col[w]*np.array([.82,.95,.95]); m_stone(s, e, (58,54,38), (26,24,17), (96,92,62), .9)
    g = ss(-.05, .45, fbm(P, 6, 4, 41)+.5*s.N[:,2]-.12*P[:,2])*w; s.col = mix(s.col, mix(lin(38,52,20), lin(96,116,44), ss(-.3, .5, fbm(P, 40, 2, 9))), .85*g); s.rough = np.maximum(s.rough, .9*g)
    s.col[m] = lin(96,190,168); s.rough[m] = .45; s.em[m] = lin(60,205,170)*(.35+.65*ss(-.3, .6, s.N[m,2]))[:, None]; hollow = ss(1.5, .8, np.sqrt((((P-np.array([.02,-.16,.56]))/np.array([.062,.09,.11]))**2).sum(1))); s.em = np.maximum(s.em, lin(40,170,130)*(.45*hollow*w)[:, None])
    return s, dict(tris=13000, res=1024, em=512)

def runestone():
    def fn(p):
        x, y, z = p; l = local(p, rot('x', 11)@rot('y', -4), (0,.05,0)); w = .25*np.sqrt(np.clip(1.04-(np.clip(l[2], 0, 9)/.80)**3.2, .0, 1.2)); a = smax(np.abs(l[1])-.085, np.maximum(np.abs(l[0])-w, l[2]-.78), .045)
        e = ell(p, (0,0,0), (.36,.24,.07)); k = np.minimum.reduce([ell(p, c, r) for c, r in (((.27,-.10,.03),(.08,.07,.06)),((-.26,-.09,.02),(.09,.06,.05)),((.12,-.18,.02),(.05,.05,.04)))])
        return {'stone': smax(smin(a, k, .01), -z, .004), 'earth': smax(e, -z, .004)}
    s = Surf(fn, (-.42,-.32,-.02), (.42,.34,.90), .0042); P = s.P0; st, e = s.g('stone'), s.g('earth'); L = (P-np.array([0,.05,0]))@(rot('x', 11)@rot('y', -4)); u, v = L[:,0], L[:,2]-.50
    r, a = length(u, v), np.arctan2(v, u); sp = np.abs(((r/.047-a/6.283) % 1)-.5)*.047; sp = np.where(r < .155, sp, 9); d = np.minimum(sp, np.abs(r-.175)); lf = segs(u, L[:,2], [(0,.13,0,.29),(0,.19,.09,.27),(0,.19,-.09,.27)]); d = np.minimum(d, lf); d[(s.N[:,1] > -.4) | e] = 9
    finish(s, st*(.012*fbm(P, 8, 5, 1)+chips(P, 10, .016, 4)-.011*ss(.013, .005, d))+e*.02*fbm(P, 10, 4, 3)); m_stone(s, st, (92,98,88), (38,42,37), (160,166,146), 1.); m_stone(s, e, (58,60,38), (26,26,17), (96,98,62), 1.); rune_glow(s, st, d, (96,255,176), .0095)
    return s, dict(tris=4200, res=512, em=512)

def crystals():
    R = np.random.default_rng(21); C = []
    for a, t, l, r in ((0,4,1.18,.15),(40,24,.82,.11),(120,30,.72,.10),(200,26,.86,.12),(285,28,.70,.10),(330,38,.52,.075),(75,44,.46,.07),(160,48,.42,.06),(245,46,.46,.065)):
        t0, a0 = math.radians(t), math.radians(a); u = np.array([math.sin(t0)*math.cos(a0), math.sin(t0)*math.sin(a0), math.cos(t0)]); v = np.cross(u, [.3,.9,.1]); v /= np.linalg.norm(v); C.append((np.stack([v, np.cross(u, v), u], 1), np.array([.10*math.cos(a0)*(t > 5), .10*math.sin(a0)*(t > 5), -.05]), l, r))
    def fn(p):
        x, y, z = p; d = None
        for M, o, l, r in C:
            q = local(p, M, o); f = fold([q[0], q[1], q[2]], 6); rr = r*(.86+.14*np.clip(q[2]/l, 0, 1)); c = np.maximum(f[0]-rr, (f[0]*1.0+(q[2]-l)*.55)/1.14); c = smax(c, -q[2]-.05, .01); d = c if d is None else np.minimum(d, c)
        e = ell(p, (0,0,0), (.47,.43,.13)); e = smin(e, ell(p, (.24,-.18,0), (.22,.18,.10)), .08); return {'ice': np.maximum(d, -z), 'snow': np.maximum(e, -z)}
    s = Surf(fn, (-.78,-.72,-.02), (.78,.72,1.24), .0052); P = s.P0; i, n = s.g('ice'), s.g('snow'); ck = np.abs(fbm(P, 3.5, 4, 31)); a, b, cid = voro(P, 7, 5)
    finish(s, i*(.004*fbm(P, 5, 3, 1)+chips(P, 9, .016, 4)-.004*ss(.012, .002, ck))+n*(.02*fbm(P, 7, 4, 2)))
    c = mix(lin(52,96,138), lin(146,196,224), ss(-.5, .5, fbm(P, 4, 4, 3)+.35*(cid-.5))); c = mix(c, lin(30,62,104), .6*ss(.5, .0, P[:,2])); c = mix(c, lin(226,244,252), .85*np.maximum(ss(.1, .7, s.c1), .7*ss(.02, .004, ck))); fr = ss(.2, .75, s.N[:,2]+.4*fbm(P, 12, 3, 8)); c = mix(c, lin(214,230,240), .55*fr)
    s.col[:] = c; s.rough[:] = .14+.4*fr+.1*ss(-.2, .5, fbm(P, 18, 3, 2)); sn = mix(lin(150,172,196), lin(222,234,244), ss(-.4, .4, fbm(P, 9, 4, 6)+.5*s.N[:,2])); s.col[n] = sn[n]; s.rough[n] = .9
    s.em[i] = (lin(40,120,190)*(.30*ss(.75, .1, P[:,2])+.22*ss(.02, .004, ck)+.05)[:, None])[i]
    return s, dict(tris=5200, res=1024, em=256)

def wings():
    """winged sun of white stone and gold on a plinth"""
    fe = []
    for row, (n, l0, l1, r, z0, th) in enumerate(((9,.92,.40,.040,.88,0.),(8,.60,.30,.036,.90,-.028),(6,.36,.20,.032,.92,-.052))):
        for i in range(n):
            t = i/(n-1); a = math.radians(74-t*96); l = l0+(l1-l0)*t**.8; o = np.array([.11+.10*(1-t), .02+th, z0+.13*(1-t)-.12*t]); e = o+np.array([math.cos(a)*l*.86, .05-.02*row, math.sin(a)*l]); m = (o+e)/2+np.array([.05,.0,.05])*l; fe.append((curve([o, m, e], 7), r*(1.15-.3*t)))
    def fn(p):
        x, y, z = p; q = [np.abs(x), y, z]; o = {}; o['stone'] = smin(plinth(p, .42, .22), smax(length(x, y)-.15+.05*np.sin(np.clip(z-.2, 0, .5)*6.28), np.abs(z-.42)-.24, .02), .02)
        f = None
        for c, r in fe:
            k = chain([q[0], q[1]*2.1, q[2]], [(a[0], a[1]*2.1, a[2]) for a in c], np.array([.8,1.15,1.35,1.4,1.3,1.05,.4])*r, .004)*.62; f = k if f is None else np.minimum(f, k)
        for c in ([(.10,.0,.80),(.17,.015,.98),(.24,.02,1.05),(.30,.03,1.00)],): f = smin(f, chain(q, curve(c, 8), np.linspace(.06, .035, 8), .02), .03)
        o['feather'] = f; rr = length(x, z-.86); g = length(np.maximum(rr-.19, 0), np.maximum(np.abs(y+.05)-.035, 0))-.012; g = np.minimum(g, length(rr-.205, y+.075)-.022); an = np.arctan2(x, z-.86); st = np.abs(((an/6.283*16) % 1)-.5)/16*6.283*rr
        g = np.minimum(g, np.maximum(np.maximum(st-.030*(1-np.clip((rr-.2)/.15, 0, 1)), rr-.35), np.abs(y+.05)-.014)); g = smin(g, ell(p, (0,-.075,.86), (.10,.05,.10)), .015); o['gold'] = np.minimum(g, np.minimum(length(length(x, y)-.155, z-.24)-.024, length(length(x, y)-.12, z-.62)-.022)); return {k: np.maximum(v, -z) for k, v in o.items()}
    s = Surf(fn, (-1.12,-.48,-.02), (1.12,.48,2.0), .0056); P = s.P0; st, fe_, go = s.g('stone'), s.g('feather'), s.g('gold')
    finish(s, st*(.005*fbm(P, 9, 4, 1)+chips(P, 10, .012, 4))+fe_*(.003*fbm(P, 12, 3, 2))+go*.002*fbm(P, 20, 3, 3))
    for m in (st, fe_): m_stone(s, m, (196,190,178), (134,126,116), (240,236,226), 0.); vn = ss(.03, .003, np.abs(fbm(P[m], 3.5, 4, 61))); s.col[m] = mix(s.col[m], lin(176,138,72), .5*vn); s.rough[m] = .5
    m_brass(s, go, (214,160,70), .6); tip = fe_*ss(1.05, 1.7, P[:,2]+.3*np.abs(P[:,0])); s.em[:] = lin(255,214,140)*(.05*fe_+.10*tip)[:, None]; co = ss(.10, .05, length(P[:,0], P[:,2]-.86))*(P[:,1] < -.07)*go; s.em = np.maximum(s.em, lin(255,206,110)*(.8*co)[:, None])
    return s, dict(tris=14000, res=1024, em=256, scale=.92)

def column():
    """broken marble column with a gold ring"""
    def fn(p):
        x, y, z = p; r = length(x, y); f = fold(p, 14); fl = r-.165+.012*np.clip(z, 0, 1)+.018*np.cos(np.arctan2(y, x)*14); top = .62+.10*np.sin(x*9+1)+.09*np.sin(y*11)+.05*np.sin(x*23+y*17)
        o = {'stone': np.minimum(smax(smax(box(p, (0,0,.045), (.25,.25,.045), .012), -z, .003), 0*z-9, .001), smax(fl, z-top, .015))}; o['stone'] = np.minimum(o['stone'], length(np.maximum(r-.185, 0), z-.115)-.032)
        M = rot('z', 35)@rot('x', 82); l = local(p, M, (.27,-.20,.10)); rl = length(l[0], l[1]); o['stone'] = np.minimum(o['stone'], smax(rl-.115+.012*np.cos(np.arctan2(l[1], l[0])*12), np.abs(l[2])-.12+.03*np.sin(l[0]*30), .012))
        o['gold'] = np.minimum(length(r-.182, z-.165)-.017, np.maximum(np.abs(r-.166)-.012, np.abs(z-.42)-.022)); return {k: np.maximum(v, -z) for k, v in o.items()}
    s = Surf(fn, (-.34,-.46,-.02), (.50,.34,.92), .0042); P = s.P0; st, g = s.g('stone'), s.g('gold'); finish(s, st*(.005*fbm(P, 9, 4, 1)+chips(P, 11, .014, 4))+g*.002*fbm(P, 20, 3, 3)); m_stone(s, st, (194,188,176), (128,120,110), (240,236,226), .1); vn = ss(.03, .003, np.abs(fbm(P, 4, 4, 61))); s.col[st] = mix(s.col[st], lin(176,138,72), (.5*vn)[st]); s.rough[st] = .55; m_brass(s, g, (214,160,70), .6)
    return s, dict(tris=5000, res=512)

def spikes():
    """black horns of rock with lava in the cracks"""
    R = np.random.default_rng(9); H = []
    for a, r0, h, w, o in ((95,.02,1.55,.16,-.04),(15,.24,1.12,.12,.04),(165,.24,1.20,.125,.04),(230,.28,.72,.095,.05),(310,.28,.80,.10,.05),(270,.30,.50,.08,.08),(55,.30,.78,.09,.05),(130,.30,.70,.085,.05)):
        t = math.radians(a); c, s_ = math.cos(t), math.sin(t); b = r0+w*.2; H.append((curve([(r0*c,r0*s_,-.02),((b+.10)*c,(b+.10)*s_,h*.38),((b+.09)*c,(b+.09)*s_-.03,h*.72),((r0+o)*c,(r0+o)*s_-.10,h)], 12), np.linspace(1, .05, 12)**.8*w))
    def fn(p):
        x, y, z = p; d = None
        for c, r in H: k = chain(p, c, r, .01); d = k if d is None else smin(d, k, .035)
        e = ell(p, (0,0,0), (.50,.46,.20)); return {'rock': np.maximum(smin(d, e, .08), -z)}
    s = Surf(fn, (-.72,-.72,-.02), (.72,.72,1.66), .0058); P = s.P0; m = s.g('rock'); G = P*np.array([1,1,.5]); a, b, cid = voro(G+.03*fbm(P, 6, 3, 3)[:, None], 6.5, 5); cr = b-a; hot = ss(1.0, .05, P[:,2]+.35*fbm(P, 3, 3, 9)); lava = ss(.10, .02, cr)*hot
    finish(s, .010*fbm(P, 10, 5, 1)+.004*np.sin(P[:,2]*60+3*fbm(P, 4, 2, 6))*ss(.2, .5, P[:,2])+chips(P, 9, .02, 4)-.022*ss(.10, .02, cr)*(.35+.65*hot)); m_stone(s, m, (52,44,44), (18,14,15), (118,98,92), 0.)
    s.col = mix(s.col, lin(40,8,4), .8*lava); e = mix(np.zeros((len(P), 3), F), lin(200,26,4), ss(.1, .6, lava)); e = mix(e, lin(255,120,22), ss(.6, 1., lava)); s.em = e+lin(150,24,4)*(.12*ss(.26, .06, cr)*hot)[:, None]
    return s, dict(tris=9000, res=1024, em=512)

def eggs():
    """three dragon eggs in a nest of gold and branches"""
    R = np.random.default_rng(2); E3 = [((-.15,.05,.21),(.135,.135,.19),(8,-10,0)),((.15,.08,.19),(.12,.12,.168),(6,14,0)),((.02,-.15,.165),(.11,.11,.15),(24,4,0))]; T = []
    for i in range(46):
        a = R.uniform(0, 6.283); r = R.uniform(.25, .36); l = R.uniform(.3, .75); z = R.uniform(.02, .12)-.12*(r-.3); pts = [(r*math.cos(a+l*k)*R.uniform(.96, 1.05), r*math.sin(a+l*k)*R.uniform(.96, 1.05), max(.02, z+R.uniform(-.02, .03))) for k in (-1, 0, 1)]; T.append((curve(pts, 5), R.uniform(.011, .019)))
    co = [((r*math.cos(a), r*math.sin(a), .075+R.uniform(0, .02)), (R.normal(0, .3), R.normal(0, .3), 1)) for a, r in zip(R.uniform(0, 6.283, 34), .24*np.sqrt(R.random(34)))]+[((.38,-.16,.011),(.05,0,1)),((.33,-.27,.011),(0,.06,1)),((-.40,-.10,.011),(0,0,1)),((.42,-.06,.013),(.2,0,1))]
    def fn(p):
        x, y, z = p; o = {}; d = None
        for c, r, a in E3:
            l = local(p, rot('x', a[0])@rot('y', a[1]), c); w = 1-.20*np.clip(l[2]/r[2], -1, 1); k = ell([l[0]/w, l[1]/w, l[2]], (0,0,0), r)*.85; d = k if d is None else np.minimum(d, k)
        o['egg'] = d; t = None
        for c, r in T: k = chain(p, c, [r]*len(c), .003); t = k if t is None else np.minimum(t, k)
        o['wood'] = np.minimum(t, ell(p, (0,0,0), (.33,.33,.06))); g = None
        for c, n in co: k = disc(p, c, n, .042, .0085, .004); g = k if g is None else np.minimum(g, k)
        o['gold'] = g; return {k: np.maximum(v, -z) for k, v in o.items()}
    s = Surf(fn, (-.52,-.46,-.02), (.52,.46,.46), .0036); P = s.P0; e, w, g = s.g('egg'), s.g('wood'), s.g('gold'); a, b, cid = voro(P*np.array([1,1,.8]), 21, 5); ed = b-a; ck = np.abs(fbm(P, 5, 4, 77)); gl = ss(.02, .003, ck)*ss(-.05, .25, fbm(P, 3, 2, 8))
    finish(s, e*(.009*ss(0, .4, ed)-.006*gl)+w*.004*fbm(P, 24, 3, 2)+g*.001*fbm(P, 30, 2, 2)); m_wood(s, w); m_brass(s, g, (206,152,62), .8); hue = np.zeros(len(P), F)
    k = np.stack([np.linalg.norm(P-np.array(c), axis=1) for c, _, _ in E3]).argmin(0); base = np.stack([lin(98,22,18), lin(34,30,36), lin(120,78,30)])[k]; c = base*(.55+.8*cid)[:, None]; c = mix(c, lin(12,7,6), .8*ss(.22, .0, ed)); c = mix(c, lin(214,160,110), .5*ss(.15, .9, s.c1)); s.col[e] = c[e]; s.rough[e] = (.34+.3*ss(.3, 0, ed))[e]
    s.em[e] = (mix(np.zeros((len(P), 3), F), lin(255,96,16), gl))[e]; return s, dict(tris=8600, res=512, em=512)

SETS = dict(skeleton=['bones'], dwarf=['pillar', 'anvil'], elf=['tree', 'runestone'], ice=['crystals'], heaven=['wings', 'column'], hell=['spikes'], dragon=['eggs'])
mp.PROPS.clear(); mp.PROPS.update({n: globals()[n] for v in SETS.values() for n in v})
if __name__ == '__main__':
    a = sys.argv[1:]; names = [x for x in a if x in mp.PROPS] or list(mp.PROPS)
    if '--export' not in a:
        for n in names: build(n)
    if '--only' in a:
        for n in names: test(n)
    else:
        for k, v in SETS.items():
            mp.PROPS.clear(); mp.PROPS.update({n: globals()[n] for n in v}); mp.export(); os.replace(os.path.join(OUT, 'props.glb'), os.path.join(OUT, f'board-{k}.glb'))
