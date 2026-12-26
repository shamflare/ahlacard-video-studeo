"""Cut the two recordings into phrases and place them on src/v4/timeline.json ("voice").
"dip:T" = the quietest point within 0.16 s of T. Usage: python place_showcase_voice.py <voice.wav> <mouth.json> [timeline.json part1.mp3 part2.mp3 …]"""
import json, subprocess, sys, tempfile, os
import numpy as np
from scipy.io import wavfile
SR = 48000; TL = sys.argv[3] if len(sys.argv) > 3 else "src/v4/timeline.json"; SRC = sys.argv[4:] or ["voiceover/showcase/part1.mp3", "voiceover/showcase/part2.mp3"]; tl = json.load(open(TL)); tmp = tempfile.mkdtemp(); parts = {}
def rd(p): return wavfile.read(p)[1].astype(np.float64) / 32768
for k, src in enumerate(SRC, 1):
    p = f"{tmp}/{k}.wav"; subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src, "-ac", "1", "-ar", str(SR), p], check=True); x = rd(p)
    a = np.abs(x); parts[k] = x * (0.12 / np.sqrt(np.mean(x[np.convolve(a, np.ones(2400)/2400, "same") > .01] ** 2)))   # equal speech level
def res(x, v):
    if isinstance(v, str):
        c = float(v[4:]); a = int((c-.16)*SR); s = np.convolve(x[a:int((c+.16)*SR)]**2, np.ones(960)/960, "same"); k = 960+s[960:-960].argmin(); print("  dip", round((a+k)/SR, 3), round(10*np.log10(s[k]+1e-12), 1), "dB"); return (a+k)/SR
    return v
out = np.zeros(int(tl["total"]*SR)); prev = 0
for i, v in enumerate(tl["voice"]):
    x = parts[v["part"]]; y = x[int(res(x, v["from"])*SR):int(res(x, v["to"])*SR)].copy(); n = int(.012*SR); y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)
    p = f"{tmp}/p{i}.wav"; wavfile.write(p, SR, (np.clip(y, -1, 1)*32767).astype(np.int16)); subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", p, "-af", f"rubberband=tempo={tl['voiceTempo']}:pitchq=quality:formant=preserved", p+"o.wav"], check=True); y = rd(p+"o.wav")
    s = int(v["at"]*SR); assert v["at"] >= prev-.02, ("overlap", v["text"], prev); out[s:s+len(y)] += y; prev = v["at"]+len(y)/SR; print(f'{v["at"]:6.2f} → {prev:6.2f}  {v["text"]}')
wavfile.write(sys.argv[1], SR, (np.clip(out, -1, 1)*32767).astype(np.int16))
h = SR//30; e = np.array([20*np.log10(np.sqrt(np.mean(out[i:i+h]**2))+1e-9) for i in range(0, len(out)-h+1, h)]); o = np.clip((e+42)/26, 0, 1); a = 0.; r = []
for q in o: a = q if q > a else a*.5+q*.5; r.append(round(float(a), 3))
json.dump({"open": r, "wide": [round(.35+.35*float(np.sin(i*.9)), 2) if q > .1 else 0 for i, q in enumerate(r)]}, open(sys.argv[2], "w"))
