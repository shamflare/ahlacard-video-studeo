"""Original UI sound effects for the transfer tutorial, placed on the timeline events.
Usage: python make_sfx.py <out.wav>   (reads src/v3/timeline.json)"""
import json, sys, wave
import numpy as np
SR = 48000
tl = json.load(open("src/v3/timeline.json")); ev = tl["events"]; N = int(tl["total"] * SR)
out = np.zeros(N); rng = np.random.default_rng(3)

def add(sig, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig)); out[i:j] += sig[: j - i] * g

def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def tone(f, dur, a=0.003, d=0.08):
    n = int(dur * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * env(n, a, d)
def click():  # soft key click
    n = int(0.03 * SR); return np.diff(np.concatenate([[0], rng.standard_normal(n)])) * env(n, 0.0005, 0.006) * 0.5 + tone(2400, 0.03, 0.0005, 0.006) * 0.3
def pop(): n = int(0.12 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(500 + 900 * np.exp(-t * 40)) / SR) * env(n, 0.001, 0.035)
def whoosh(dur=0.35):
    n = int(dur * SR); k = np.linspace(0, 1, n); x = rng.standard_normal(n); y = np.zeros(n); a = 0.0
    for i in range(n):
        c = 0.02 + 0.4 * k[i] * (1 - k[i]) * 4 * 0.25; a += c * (x[i] - a); y[i] = a
    return y * np.sin(np.pi * k) * 1.6
def chime(notes, step=0.09): 
    s = np.zeros(int((step * len(notes) + 0.6) * SR))
    for i, f in enumerate(notes):
        t = tone(f, 0.6, 0.004, 0.22) + 0.3 * tone(2 * f, 0.6, 0.004, 0.12); k = int(i * step * SR); s[k:k + len(t)] += t
    return s
def coin(): return tone(1800, 0.25, 0.001, 0.07) * 0.6 + tone(2700, 0.25, 0.001, 0.05) * 0.4

add(click(), ev["copyTap"], 1.0); add(pop(), ev["copied"], 0.8)
add(pop(), ev["amountChip"], 0.6)
add(click(), ev["pasteMenu"], 0.7); add(pop(), ev["name"], 0.8)
add(click(), ev["space1"], 1.0)
for k in range(4): add(click(), ev["amount"] + k * 5 / 30, 1.0)
add(click(), ev["space2"], 1.0); add(pop(), ev["pin"], 0.8)
add(click(), ev["sendTap"], 1.0); add(whoosh(), ev["sendTap"] + 0.08, 0.6)
add(chime([660, 880, 1320]), ev["verified"], 0.55)
for k in range(6): add(coin(), ev["walletUp"] + k * 0.07, 0.35)
add(chime([988, 1319], 0.12), ev["replyIn"], 0.5)
out = out / max(1e-9, np.abs(out).max()) * 0.8
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print("sfx ok")
