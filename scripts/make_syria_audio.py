"""Quiz-show score + sound design for the Syrian-lines film. 100 BPM, maqsum, D Hijaz.
Reads src/v5/timeline.json.  Usage: make_syria_audio.py <music.wav> <sfx.wav>"""
import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, synth
from scipy.io import wavfile
tl = json.load(open("src/v5/timeline.json")); A, V, TOT = tl["acts"], tl["ev"], tl["total"]; synth.init(TOT)
from synth import *
N = synth.N; BEAT = .6; S16 = BEAT/4; HIT = (V["a1Dig"][2], V["a2Dig"][2])
K, D, H, P_, B, PAD, T_ = (bus() for _ in range(7)); kicks = []
def sec(t):
    if t < V["panels"]: return "intro"
    if t < A["tab"]: return "vs"
    if t < A["q1"]: return "tab"
    for q, a, h, e in ((A["q1"], A["a1"], HIT[0], A["q2"]), (A["q2"], A["a2"], HIT[1], A["save"])):
        if t < a: return "quiz"
        if t < h: return "roll"
        if t < e: return "party"
    return "save" if t < A["score"] else "score" if t < V["logo"]-.01 else "end"
MAQ = [(0, "D", 1), (2, "T", .9), (3, "k", .3), (6, "T", .95), (7, "k", .28), (8, "D", .95), (11, "k", .32), (12, "T", 1), (14, "k", .4), (15, "k", .3)]
ROOT = [38, 38, 43, 38, 39, 39, 38, 38]; CH = {38: [62, 66, 69], 39: [63, 67, 70], 43: [62, 67, 70]}
R1 = [(0, 74), (2, 78), (4, 79), (6, 81), (9, 82), (10, 81), (12, 79), (14, 78)]; R2 = [(0, 81), (3, 79), (4, 78), (6, 75), (8, 78), (10, 75), (12, 74)]
for s in range(int(V["logo"]/S16)):
    t = s*S16; k = s % 16; bar = s//16; z = sec(t); r = ROOT[bar % 8]; full = z in ("party",); mid = z in ("tab", "save", "score", "vs")
    pre = any(0 < x-t <= .32 for x in (*HIT, V["logo"]))
    if pre: continue
    if full and k % 4 == 0 or mid and k in (0, 8): put(K, kick(), t, .95 if full else .75); kicks.append(t)
    if full or mid:
        for q, w, g in MAQ:
            if q == k: put(D, dum() if w == "D" else tek(1 if w == "T" else .8), t, g*(.85 if full else .6)*rng.uniform(.93, 1.04), 0 if w == "D" else (.3 if w == "T" else -.32))
        if full and k in (4, 12): put(H, clap(), t, .55)
        if k % 2 == 0: put(H, shaker(), t, .6 if k % 4 == 2 else .32, .4 if k % 4 else -.4)
        if k in ((0, 3, 6, 8, 11, 14) if full else (0, 6, 8)): put(B, bass(r, .32), t, .6)
        for q, m in (R1 if bar % 2 == 0 else R2):
            if q == k and (full or z in ("save", "score", "tab") and q % 4 == 0): put(P_, pluck(m, 1.2, .35), t, .44 if full else .36, -.2); full and put(P_, pluck(m-12, 1.1, .5), t+.007, .26, .3)
        if k == 0: put(PAD, fade(saws(CH[r], 2.42, 2200 if full else 1100), .08, .25), t, .32 if full else .24)
    if z == "quiz":                                                                    # clock + suspense
        if k % 2 == 0: put(T_, click(.78 if k % 4 else 1.05), t, .55, .25 if k % 4 else -.25)
        if k in (0, 8): put(D, dum(), t, .7)
        if k in (0, 4, 8, 12): put(P_, pluck([50, 51, 54, 51][k//4], 1.3, .7), t, .34, -.1)
for h in HIT:                                                                          # darbuka roll into the answer
    a = V["a1Dig"][0] if h == HIT[0] else V["a2Dig"][0]; a -= .5; t = a
    while t < h-.3:
        u = (t-a)/(h-a); put(D, tek(.8+.4*rng.random()), t, .14+.62*u**1.6, rng.uniform(-.4, .4)); t += .15-.095*u
    x = tt(h-a-.28); u = x/x[-1]; f = 60*2**(u*1.0); put(PAD, fade(lp(sum(2*((np.cumsum(f*m)/SR) % 1)-1 for m in (1, 1.0595, 1.5))/3, 1500)*u**1.5, .02, .015), a, .5)
    for m in (50, 62, 66, 69, 74, 78): put(P_, pluck(m, 2.2, .25, .998), h, .4, (m % 5-2)/4)
    put(K, kick(), h, 1.2); put(D, dum(), h, 1.1); put(PAD, fade(saws([50, 62, 66, 69, 74], 1.6, 3200)*np.exp(-tt(1.6)*2.2), .004, .2), h, .7)
for s0, s1 in ((A["q1"]+.3, A["a1"]), (A["q2"]+.3, A["a2"])): x = tt(s1-s0); put(PAD, fade(saws([38, 45, 51], s1-s0, 520)*(.55+.45*np.sin(2*np.pi*6.6*x))*(.5+.5*x/x[-1]), .4, .3), s0, .5)
L = V["logo"]
for m, p in ((38, 0), (50, 0), (62, -.4), (66, .4), (69, -.2), (74, .2), (78, 0)): put(P_, pluck(m, 3.4, .3, .9987), L+(m-38)*.0011, .5, p)
put(PAD, fade(saws([50, 62, 66, 69, 74], TOT-L-.1, 2600)*np.exp(-tt(TOT-L-.1)*.6), .01, .9), L, .55); put(K, kick(), L, 1.2); put(D, dum(), L, 1)
for i, m in enumerate((86, 90, 93, 98)): put(P_, pluck(m, 1.6, .2), L+1.2+i*.15, .22, (-.5, .5)[i % 2])
duck = np.ones(N); e = 1-.55*np.exp(-tt(.3)*12)
for t in kicks: i = int(t*SR); j = min(N, i+len(e)); duck[i:j] = np.minimum(duck[i:j], e[:j-i])
wet = hp(verb(P_*.5+D*.2+H*.12+PAD*.2+T_*.3, 1.8), 220)
mix = K*.62+D*.95+H*.95+T_*.8+(hp(P_, 90)*1.75+B*.4+hp(PAD, 130)*.95)*duck[:, None]+wet*.8
mix = np.tanh(mix*.9/np.percentile(np.abs(mix), 99.9)*1.15); mix[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
wavfile.write(sys.argv[1], SR, (mix/np.abs(mix).max()*.89*32767).astype(np.int16))
# ── sound design
F = bus()
put(F, whoosh(.5, 300, 3000), V["title"]-.1, .5); put(F, thud(), V["title"]+.35, .8)
put(F, whoosh(.5, 300, 5000), V["panels"]-.15, .9); put(F, thud(), V["panels"]+.3, 1.1); put(F, whoosh(.4, 500, 3000), V["ask"]-.35, .4)
for x in ("tab", "q1", "a1", "q2", "a2", "save", "score", "end"): put(F, whoosh(.8, 250, 3600), A[x]-.05, .7)
put(F, tapS(), V["tabTap"], .85); put(F, bell(81), V["tabTap"]+.3, .28); put(F, bell(86), V["tabTap"]+.4, .28); put(F, thud(), V["tabTap"]+.95, .5)
for q, c in ((V["q1Dig"], V["c1"]), (V["q2Dig"], V["c2"])):
    for i in range(3): put(F, whoosh(.18, 900, 4000), q+i*.3-.03, .3, (i-1)*.4); put(F, thud(), q+i*.3+.13, .5, (i-1)*.4)
    for i in range(2): put(F, whoosh(.3, 400, 2500), q+1.12+i*.18, .3, (.4, -.4)[i])
    for i, m in enumerate((74, 74, 74)): x = tt(.5); put(F, fade((np.sin(2*np.pi*hz(m)*x)+.3*np.sin(4*np.pi*hz(m)*x))*np.exp(-x*9)), c+i*V["count"], .62); put(F, dum(), c+i*V["count"], .4)
    x = tt(.5); put(F, fade((np.sin(2*np.pi*hz(86)*x)+.3*np.sin(4*np.pi*hz(86)*x))*np.exp(-x*7)), c+3*V["count"], .6)
for digs, rest in ((V["a1Dig"], V["a1Rest"]), (V["a2Dig"], V["a2Rest"])):
    for i, d in enumerate(digs): put(F, click(.9+.1*i), d, 1.0); put(F, tapS(), d, .35)
    for i in range(7): put(F, click(1+.05*i), rest+i*V["restStep"], .7, (-.15, .15)[i % 2])
    h = digs[2]
    for i, m in enumerate((74, 78, 81, 86, 90)): put(F, bell(m, 1.1), h+.04+i*.06, .3, (-.4, .4)[i % 2])
    put(F, whoosh(1.0, 1500, 8000), h, .35)
    for i in range(14): put(F, bp(noise(.03), 2000, 9000)*np.exp(-tt(.03)*120), h+.1+rng.random()*1.2, .25, rng.uniform(-.8, .8))         # confetti
for p, s in ((V["p1"], V["s1"]), (V["p2"], V["s2"])):
    for i in range(14): put(F, click(1.2+.03*i), p+.15+1.1*(1-(1-i/14)**.45), .34)
    put(F, bell(86), p+1.25, .22); put(F, whoosh(2.6, 600, 1900), s, .2)
put(F, tapS(), V["tapCard"], .85); put(F, whoosh(.45, 300, 1600), V["sheet"], .4); put(F, bell(78), V["number"], .32); put(F, bell(81), V["profit"], .3); put(F, bell(86), V["profit"]+.1, .3)
for base, ms in ((V["red"], (74, 78, 81)), (V["yellow"], (79, 81, 86))):
    put(F, whoosh(.4, 300, 3000), base-.4, .45); put(F, thud(), base, .6)
    for i, m in enumerate(ms): put(F, sweep(300+80*i, 900+120*i, .14), base+.25+i*V["chip"], .4); put(F, bell(m), base+.28+i*V["chip"], .3)
for i in range(3): put(F, whoosh(.3, 400, 3000), V["s0"]+i*.4-.05, .35); put(F, thud(), V["s0"]+i*.4+.18, .6)
for i, m in enumerate((81, 86, 90)): put(F, bell(m), V["s0"]+1.35+i*.08, .3)
put(F, sweep(260, 800, .16), V["comment"], .5)
for i in range(3): put(F, sweep(500, 300, .1), V["comment"]+.6+i*.785, .22)
put(F, thud(), L, 1); put(F, whoosh(.9, 1500, 8000), L+.5, .16); put(F, sweep(260, 760, .16), L+1.5, .35)
F = F+hp(verb(F, 1.1), 300)*.18; F = np.tanh(F*.9)
wavfile.write(sys.argv[2], SR, (F/np.abs(F).max()*.85*32767).astype(np.int16)); print("audio ok", TOT)
