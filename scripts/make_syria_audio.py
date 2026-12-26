"""Launch score + sound design for the Syrian-lines announcement. 100 BPM, maqsum, D Hijaz.
Scene changes are carried by the music; their whooshes are deliberately very soft.
Reads src/v5/timeline.json.  Usage: make_syria_audio.py <music.wav> <sfx.wav>"""
import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, synth
from scipy.io import wavfile
tl = json.load(open("src/v5/timeline.json")); A, V, TOT = tl["acts"], tl["ev"], tl["total"]; synth.init(TOT)
from synth import *
N = synth.N; S16 = .15; K, D, H, P_, B, PAD = (bus() for _ in range(6)); kicks = []
sec = lambda t: "intro" if t < V["title"] else "build" if t < V["drop"] else "party" if t < A["tab"]+.1 else "walk" if t < A["sy"]+.1 else "party" if t < A["steps"]+.1 else "walk" if t < V["logo"] else "end"
MAQ = [(0, "D", 1), (2, "T", .9), (3, "k", .3), (6, "T", .95), (7, "k", .28), (8, "D", .95), (11, "k", .32), (12, "T", 1), (14, "k", .4), (15, "k", .3)]
ROOT = [38, 38, 43, 38, 39, 39, 38, 38]; CH = {38: [62, 66, 69], 39: [63, 67, 70], 43: [62, 67, 70]}
R1 = [(0, 74), (2, 78), (4, 79), (6, 81), (9, 82), (10, 81), (12, 79), (14, 78)]; R2 = [(0, 81), (3, 79), (4, 78), (6, 75), (8, 78), (10, 75), (12, 74)]
for s in range(int(V["logo"]/S16)):
    t = s*S16; k = s % 16; bar = s//16; z = sec(t); r = ROOT[bar % 8]; full = z == "party"
    if any(0 < x-t <= .32 for x in (V["drop"],)): continue
    if z == "intro":
        if k in (0, 8): put(D, dum(), t, .55)
        if k in (2, 6, 10): put(P_, pluck([62, 63, 66][(2, 6, 10).index(k)], 1.6, .6), t, .4, .15)
        continue
    if k % 4 == 0: put(K, kick(), t, .8 if full else .62); kicks.append(t)
    for q, w, g in MAQ:
        if q == k: put(D, dum() if w == "D" else tek(1 if w == "T" else .8), t, g*(.78 if full else .66)*rng.uniform(.93, 1.04), 0 if w == "D" else (.3 if w == "T" else -.32))
    if full and k in (4, 12): put(H, clap(), t, .48)
    if k % 2 == 0: put(H, shaker(), t, .55 if k % 4 == 2 else .3, .4 if k % 4 else -.4)
    if k in ((0, 3, 6, 8, 11, 14) if full else (0, 3, 8, 11)): put(B, bass(r, .32), t, .6)
    for q, m in (R1 if bar % 2 == 0 else R2):
        if q == k and (full or q % 4 == 0): put(P_, pluck(m, 1.2, .35), t, .44 if full else .38, -.2); full and put(P_, pluck(m-12, 1.1, .5), t+.007, .26, .3)
    if k == 0: put(PAD, fade(saws(CH[r], 2.42, 2200 if full else 1200), .08, .25), t, .32 if full else .26)
x = tt(1.4); u = x/x[-1]; put(PAD, fade(lp(noise(1.4), 3500)*u**2.4, .02, .02), V["drop"]-1.42, .22)                              # gentle lift into the reveal
for h, g in ((V["drop"], .8), (V["logo"], .5)):
    for m in (50, 62, 66, 69, 74, 78): put(P_, pluck(m, 3.0, .28, .9985), h+(m-50)*.0008, .4*g, (m % 5-2)/4)
    put(K, kick(), h, 1.0*g); put(D, dum(), h, 1.0*g)
L = V["logo"]; put(PAD, fade(saws([50, 62, 66, 69, 74], TOT-L-.1, 2600)*np.exp(-tt(TOT-L-.1)*.4), .35, .9), L, .4)
for i, m in enumerate((74, 78, 81, 86, 90, 93)): put(P_, pluck(m, 1.8, .22), L+1.2+i*.3, .24, (-.4, .4)[i % 2])
duck = np.ones(N); e = 1-.5*np.exp(-tt(.3)*12)
for t in kicks: i = int(t*SR); j = min(N, i+len(e)); duck[i:j] = np.minimum(duck[i:j], e[:j-i])
wet = hp(verb(P_*.5+D*.2+H*.12+PAD*.2, 1.8), 220)
mix = K*.6+D*.95+H*.9+(hp(P_, 90)*1.75+B*.4+hp(PAD, 130)*.95)*duck[:, None]+wet*.8
mix = np.tanh(mix*.9/np.percentile(np.abs(mix), 99.9)*1.1); tv = np.arange(N)/SR; mix *= np.where((tv >= A['sy']-.05) & (tv < A['sy']+3.5), .52+.48*np.clip((tv-A['sy'])/3.5, 0, 1), 1.)[:, None]  # ease into the first demo
mix[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
wavfile.write(sys.argv[1], SR, (mix/np.abs(mix).max()*.89*32767).astype(np.int16))
# ── sound design (all levels relative to a tap = 1)
F = bus()
SOFT = .1                                                                             # scene-change whoosh: barely there
for x in ("tab", "sy", "mt", "steps", "end"): put(F, lp(whoosh(.9, 220, 1500), 2200), A[x]-.1, SOFT)
put(F, sweep(260, 760, .16), V["new"], .4); put(F, bell(81, .6), V["new"]+.08, .2)
for i, m in enumerate((74, 78, 81, 86)): put(F, bell(m, 1.0), V["drop"]+.1+i*.07, .2, (-.4, .4)[i % 2])
for i in range(2): put(F, thud(), V["drop"]+.3+i*.12, .28, (-.4, .4)[i])
put(F, sweep(300, 700, .14), V["drop"]+.7, .25)
put(F, tapS(), V["tabTap"], .7); put(F, bell(81), V["tabTap"]+.3, .2)
for p in ("sy", "mt"):
    for i in range(10): put(F, click(.86+.045*i), V[p+"Type"]+i*V["typeStep"], .6, (-.15, .15)[i % 2])
    put(F, bell(86), V[p+"Packs"]+.1, .16); put(F, tapS(), V[p+"Card"], .7); put(F, tapS(), V[p+"Ok"], .8)
    put(F, lp(whoosh(.5, 250, 1200), 2000), V[p+"Sheet"], .08)
    for i, m in enumerate((78, 81, 86)): put(F, bell(m), V[p+"Ok"]+.1+i*.07, .22)
for i, t in enumerate(V["st"]): put(F, thud(), t+.12, .25); put(F, bell((74, 78, 81)[i]), t+.42, .24)
put(F, sweep(260, 760, .16), V["url"], .28)
F = F+hp(verb(F, 1.1), 300)*.18; F = np.tanh(F*.9)
wavfile.write(sys.argv[2], SR, (np.clip(F*.75, -1, 1)*32767).astype(np.int16)); print("audio ok", TOT)
