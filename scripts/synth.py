"""Hand-made instruments and UI sounds shared by the film scores (no samples, no third-party audio)."""
import numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
SR = 48000; N = 0; rng = np.random.default_rng(21)
def init(seconds):
    global N; N = int(seconds * SR)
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
def sweep(f0, f1, d, k=8): t = tt(d); return fade(np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*k/d))/SR)*np.exp(-t*4/d))
def whoosh(d, f0=400, f1=5000):
    t = tt(d); y = noise(d); o = np.zeros(len(t)); n = 20
    for i in range(n): a, b = i*len(t)//n, (i+1)*len(t)//n; u = i/n; f = f0+(f1-f0)*np.sin(np.pi*u); o[a:b] = bp(y, f*.6, f*1.6)[a:b]
    return fade(o*np.sin(np.pi*t/d)**1.6, .01, .02)
def click(p=1.): t = tt(.05); return fade(np.sin(2*np.pi*1900*p*t)*np.exp(-t*190) + bp(noise(.05), 2500, 9000)*np.exp(-t*320)*.6, .0005)
def tapS(): t = tt(.12); return fade(np.sin(2*np.pi*np.cumsum(180+260*np.exp(-t*90))/SR)*np.exp(-t*42) + click()[:0].sum() + bp(noise(.12), 1800, 6000)*np.exp(-t*240)*.5)
def bell(m, d=.9): t = tt(d); f = hz(m); return fade((np.sin(2*np.pi*f*t) + .45*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*9) + .25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*18))*np.exp(-t*5))
def thud(): t = tt(.3); return fade(np.sin(2*np.pi*np.cumsum(60+90*np.exp(-t*40))/SR)*np.exp(-t*14) + bp(noise(.3), 200, 1400)*np.exp(-t*40)*.6)
