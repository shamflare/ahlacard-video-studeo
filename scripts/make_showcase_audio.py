"""Original score + sound design for the AhlaCard showcase film. Everything is synthesised here.
120 BPM, D Hijaz, maqsum rhythm on a modelled darbuka, Karplus-Strong plucked strings (qanun/oud colour).
Reads src/v4/timeline.json, so it follows any re-timing.  Usage: make_showcase_audio.py <music.wav> <sfx.wav>"""
import json, sys
import numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR = 48000; tl = json.load(open("src/v4/timeline.json")); A, V, TOT = tl["acts"], tl["ev"], tl["total"]
N = int(TOT * SR); rng = np.random.default_rng(11); BEAT = .5; S16 = BEAT / 4
def bus(): return np.zeros((N, 2))
def put(b, x, t, g=1., pan=0.):
    i = int(round(t * SR))
    if i < 0 or i >= N: return
    j = min(N, i + len(x)); x = x[:j - i] * g
    b[i:j, 0] += x * np.cos((pan + 1) * np.pi / 4) * 1.414; b[i:j, 1] += x * np.sin((pan + 1) * np.pi / 4) * 1.414
def tt(d): return np.arange(int(d * SR)) / SR
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x, axis=0)
def noise(d): return rng.standard_normal(int(d * SR))
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def fade(x, a=.002, r=.01):
    n = len(x); e = np.ones(n); k = max(1, int(a * SR)); e[:k] = np.linspace(0, 1, k); k = max(1, int(r * SR)); e[-k:] *= np.linspace(1, 0, k); return x * e
def verb(x, d=1.6, damp=5200):
    t = tt(d); ir = np.stack([lp(rng.standard_normal(len(t)), damp) * np.exp(-t * 5.2 / d) for _ in range(2)], 1); ir /= np.sqrt((ir ** 2).sum(0))
    return np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
# ── instruments
def kick(): t = tt(.42); return fade(np.sin(2*np.pi*np.cumsum(47 + 120*np.exp(-t*38))/SR) * np.exp(-t*8.5) + bp(noise(.42), 1500, 5000)*np.exp(-t*260)*.25)
def dum():  t = tt(.5);  return fade(np.sin(2*np.pi*np.cumsum(92 + 46*np.exp(-t*45))/SR)*np.exp(-t*9) + .35*np.sin(2*np.pi*212*t)*np.exp(-t*20) + bp(noise(.5), 500, 1800)*np.exp(-t*90)*.22)
def tek(b=1.): t = tt(.16); return fade((bp(noise(.16), 2600, 7800)*np.exp(-t*62) + .55*np.sin(2*np.pi*905*t)*np.exp(-t*55) + .3*np.sin(2*np.pi*1610*t)*np.exp(-t*75)) * b)
def clap():
    t = tt(.3); e = sum(np.where(t >= d, np.exp(-(t-d)*k), 0) for d, k in ((0, 160), (.011, 160), (.023, 19))); return fade(bp(noise(.3), 900, 5200) * e * .7)
def shaker(): t = tt(.07); return fade(hp(noise(.07), 6500) * np.sin(np.pi*np.clip(t/.07, 0, 1))**2 * .4)
def pluck(m, d=1.1, bright=.5, damp=.996):
    f = hz(m); P = SR / f - .5; n = int(P); fr = P - n; L = int(d*SR); ex = np.zeros(L); b = rng.uniform(-1, 1, n); b = lfilter([1-bright*.75], [1, -bright*.75], b[::-1]); ex[:n] = b - b.mean()
    a = np.zeros(n + 3); a[0] = 1; g = damp; a[n] = -g*.5*(1-fr); a[n+1] = -g*.5; a[n+2] = -g*.5*fr
    y = lfilter([1], a, ex); y = y - lfilter([.005], [1, -.995], y); return fade(y / (np.abs(y).max()+1e-9), .001, .08)
def bass(m, d): t = tt(d); f = hz(m); s = np.sin(2*np.pi*f*t) + .42*np.sin(4*np.pi*f*t) + .2*np.sin(6*np.pi*f*t); return fade(np.tanh(s*1.4)*np.exp(-t*1.6), .004, .03)
def saws(ms, d, cut):
    t = tt(d); s = sum(2*((t*hz(m)*2**(c/1200)+rng.random()) % 1)-1 for m in ms for c in (-11, 0, 9)); return lp(s/len(ms)/3, cut)
# ── energy map
sec = lambda t: "hook" if t < A["qty"]+.2 else "qty" if t < A["num"]+.2 else "num" if t < V["offers"] else "burst" if t < A["bills"]+.2 else "bills" if t < A["end"]+.3 else "end"
K, D, H, P_, B, PAD = (bus() for _ in range(6)); kicks = []
MAQ = [(0, "D", 1), (2, "T", .9), (3, "k", .32), (6, "T", .95), (7, "k", .3), (8, "D", .95), (10, "k", .3), (11, "k", .35), (12, "T", 1), (14, "k", .42), (15, "k", .35)]
ROOT = [38, 38, 39, 38, 43, 42, 39, 38]                                  # D D Eb D | G F# Eb D
CH = {38: [62, 66, 69], 39: [63, 67, 70], 43: [62, 67, 70], 42: [62, 66, 69]}
RIFF = [(0, 74), (3, 75), (4, 78), (6, 79), (8, 81), (10, 79), (11, 78), (12, 75), (14, 74)]
RIFF2 = [(0, 81), (2, 82), (4, 81), (6, 79), (7, 78), (8, 79), (10, 78), (12, 75), (13, 78), (14, 74)]
stop = V["logo"]
for s in range(int(stop / S16)):
    t = s * S16; k = s % 16; bar = s // 16; z = sec(t)
    pre = any(0 < x - t <= .26 for x in (A["qty"]+.2, V["offers"], V["logo"]))                 # a breath before each drop
    full = z in ("qty", "burst", "bills")
    if not pre:
        if full and k % 4 == 0 or z == "num" and k in (0, 8) or z == "end" and k % 4 == 0: put(K, kick(), t, .95 if full else .7); kicks.append(t)
        for q, w, g in MAQ:
            if q == k and (z != "hook" or t >= V["p1009"]-.01): put(D, dum() if w == "D" else tek(1 if w == "T" else .8), t, g*(.62 if z in ("hook", "num") else .8)*rng.uniform(.93, 1.04), 0 if w == "D" else (.28 if w == "T" else -.32))
        if full and k in (4, 12): put(H, clap(), t, .5)
        if full or z == "num" and t > V["detected"]: put(H, shaker(), t, (.62 if k % 4 == 2 else .34)*rng.uniform(.8, 1.1), .45 if k % 2 else -.45)
    r = ROOT[bar % 8]
    if z != "hook" and not pre and k in ((0, 3, 6, 8, 11, 14) if full else (0, 8)): put(B, bass(r if r >= 38 else r+12, .26 if full else .8), t, .62)
    if not pre and (z in ("qty", "burst", "bills", "end")):
        for q, m in (RIFF if bar % 2 == 0 else RIFF2):
            if q == k: put(P_, pluck(m, 1.0, .35), t, .42, -.2); (z in ("burst", "bills")) and put(P_, pluck(m-12, 1.0, .5), t+.006, .26, .3)
    if z == "hook" and k in (0, 6, 10) and t > .4: put(P_, pluck([62, 63, 66][(0, 6, 10).index(k)], 1.4, .6), t, .4, .15)
    if z == "num" and k in (0, 4, 8, 12) and not pre: put(P_, pluck([74, 75, 78, 79][k//4] - (0 if bar % 2 else 12), 1.2, .55), t, .32, .2)
    if k == 0 and z != "hook": put(PAD, fade(saws(CH[r], 2.05, 2100 if full else 900), .08, .25), t, .3 if full else .24)
# builds + final chord
for x, d in ((A["qty"]+.2, 1.5), (V["offers"], 1.7), (V["logo"], 1.0)):
    t = tt(d); u = t/d; y = noise(d); out = np.zeros(len(t)); n = 24
    for i in range(n):
        a, b = i*len(t)//n, (i+1)*len(t)//n; f = 500*16**(i/n); out[a:b] = bp(y, f, min(f*2.2, 20000))[a:b]
    put(H, fade(out*u**2.2, .01, .012), x-d, .5)
L = V["logo"]
for m, p in ((38, 0), (50, 0), (62, -.4), (66, .4), (69, -.2), (74, .2), (78, 0)): put(P_, pluck(m, 2.9, .3, .9985), L + (m-38)*.0011, .5, p)
put(PAD, fade(saws([50, 62, 66, 69, 74], TOT-L-.1, 2600)*np.exp(-tt(TOT-L-.1)*.75), .01, .8), L, .55); put(K, kick(), L, 1.2); put(D, dum(), L, 1)
for i, m in enumerate((86, 90, 93, 98)): put(P_, pluck(m, 1.6, .2), L+1.0+i*.125, .22, (-.5, .5)[i % 2])
# sidechain
duck = np.ones(N); e = 1 - .62*np.exp(-tt(.3)*13)
for t in kicks: i = int(t*SR); j = min(N, i+len(e)); duck[i:j] = np.minimum(duck[i:j], e[:j-i])
wet = verb(P_*.5 + D*.16 + H*.12 + PAD*.2, 1.7); wet = hp(wet, 220)
mix = K*.62 + D*.95 + H*.95 + (hp(P_, 90)*1.75 + B*.4 + hp(PAD, 160)*.95)*duck[:, None] + wet*.8
mix = np.tanh(mix*.9/np.percentile(np.abs(mix), 99.9)*1.15); mix[-int(.25*SR):] *= np.linspace(1, 0, int(.25*SR))[:, None]
wavfile.write(sys.argv[1], SR, (mix/np.abs(mix).max()*.89*32767).astype(np.int16))
# ── sound design
F = bus()
def sweep(f0, f1, d, k=8): t = tt(d); return fade(np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*k/d))/SR)*np.exp(-t*4/d))
def whoosh(d, f0=400, f1=5000):
    t = tt(d); y = noise(d); o = np.zeros(len(t)); n = 20
    for i in range(n): a, b = i*len(t)//n, (i+1)*len(t)//n; u = i/n; f = f0+(f1-f0)*np.sin(np.pi*u); o[a:b] = bp(y, f*.6, f*1.6)[a:b]
    return fade(o*np.sin(np.pi*t/d)**1.6, .01, .02)
def click(p=1.): t = tt(.05); return fade(np.sin(2*np.pi*1900*p*t)*np.exp(-t*190) + bp(noise(.05), 2500, 9000)*np.exp(-t*320)*.6, .0005)
def tapS(): t = tt(.12); return fade(np.sin(2*np.pi*np.cumsum(180+260*np.exp(-t*90))/SR)*np.exp(-t*42) + click()[:0].sum() + bp(noise(.12), 1800, 6000)*np.exp(-t*240)*.5)
def bell(m, d=.9): t = tt(d); f = hz(m); return fade((np.sin(2*np.pi*f*t) + .45*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*9) + .25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*18))*np.exp(-t*5))
def thud(): t = tt(.3); return fade(np.sin(2*np.pi*np.cumsum(60+90*np.exp(-t*40))/SR)*np.exp(-t*14) + bp(noise(.3), 200, 1400)*np.exp(-t*40)*.6)
put(F, sweep(300, 900, .16), V["bubble"], .5); put(F, bell(81, .5), V["bubble"]+.07, .25)
for x, p in (("p1009", .4), ("p1500", -.4)): put(F, whoosh(.3), V[x]-.2, .35, p); put(F, thud(), V[x]+.05, .75, p)
for d in (0, .12):
    t = tt(.2); put(F, fade(np.sign(np.sin(2*np.pi*118*t))*np.exp(-t*14)*.5 + bp(noise(.2), 900, 3000)*np.exp(-t*40)*.5), V["none"]+d, .5)
for x in ("qty", "num", "bills", "end"): put(F, whoosh(.75, 250, 3800), A[x]-.05, .75)
put(F, whoosh(V["scrollDur"], 700, 2200), V["scroll"]+.1, .22)
for x in ("tapBigo", "tapBuy", "tapDetect", "tapOffers"): put(F, tapS(), V[x], .8)
put(F, whoosh(.4, 300, 1600), V["sheet"], .35)
for i in range(4): put(F, click(1+i*.09), V["type"]+i*V["typeStep"], .8)
put(F, bell(78), V["total"], .3); put(F, bell(81), V["profit"], .32); put(F, bell(86), V["profit"]+.1, .32)
for i in range(4): put(F, whoosh(.2, 900, 5200), V["any"]+i*V["anyStep"]-.04, .4); put(F, click(1.3), V["any"]+i*V["anyStep"]+.1, .6)
for i in range(10): put(F, click(.86+.045*i), V["numType"]+i*V["numStep"], .8, (-.15, .15)[i % 2])
for i, m in enumerate((74, 78, 81, 86)): put(F, bell(m), V["detected"]+i*.055, .3, (-.3, .3)[i % 2])
put(F, whoosh(.36, 500, 7500), V["offers"]-.2, .9); put(F, thud(), V["offers"], .9)
for i in range(6): put(F, whoosh(.16, 1500, 6500), V["offers"]+.12+i*.06, .38, (.6, -.6)[i % 2]); put(F, bell(86+[0, 2, 4, 5, 7, 9][i], .4), V["offers"]+.2+i*.06, .13, (.6, -.6)[i % 2])
put(F, whoosh(.5, 400, 3000), V["offScroll"]-.5, .3); put(F, whoosh(V["offScrollDur"], 700, 2000), V["offScroll"]+.2, .2)
b0, st = V["billFrom"], V["billStep"]
for i in range(6): put(F, whoosh(.3, 500, 4500), b0+i*st-.08, .42, (.4, -.4)[i % 2])
t = tt(.28); put(F, fade(np.sign(np.sin(2*np.pi*(95+40*np.sin(2*np.pi*31*t))*t))*bp(noise(.28), 2000, 9000)*np.exp(-t*11)), b0+.05, .4, .4)          # zap
for d, f in ((0, 700), (.13, 950)): t = tt(.1); put(F, fade(np.sin(2*np.pi*np.cumsum(f+f*1.6*(t/.1)**2)/SR)*np.exp(-t*26)), b0+st+.06+d, .5, -.4)      # drops
t = tt(.45); put(F, fade(lp(noise(.45), 900)*np.sin(np.pi*t/.45)*(1+.5*np.sin(2*np.pi*17*t))), b0+2*st+.02, 1.1, .4)                                  # flame
for i in range(4): put(F, fade(np.sin(2*np.pi*[1200, 1600, 1400, 2100][i]*tt(.045))), b0+3*st+.06+i*.06, .22, -.4)                                    # data
t = tt(.34); put(F, fade((np.sin(2*np.pi*440*t)+np.sin(2*np.pi*480*t))*.5*(np.sin(2*np.pi*22*t) > -.3)), b0+4*st+.05, .28, .4)                       # ring
t = tt(.2); put(F, fade(bp(noise(.2), 1500, 8000)*np.exp(-t*20)), b0+5*st+.05, .4, -.4); put(F, click(.6), b0+5*st+.04, .8, -.4)                      # tv
for x, p in (("r1", .4), ("r2", -.4), ("r3", .4)): put(F, whoosh(.26, 400, 3500), V[x]-.1, .4, p); put(F, thud(), V[x]+.1, .7)
put(F, thud(), L, 1); put(F, whoosh(.9, 1500, 8000), L+.5, .16); put(F, sweep(260, 760, .16), L+.55, .35)
F = F + hp(verb(F, 1.0), 300)*.16; F = np.tanh(F*.9)
wavfile.write(sys.argv[2], SR, (F/np.abs(F).max()*.85*32767).astype(np.int16)); print("audio ok", TOT)
