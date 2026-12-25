"""Find where each script line starts/ends in a voice recording, without speech recognition:
synthesize the same lines with Piper (reference, known boundaries), then align the
reference to the recording with DTW on MFCCs (subsequence, so extra speech is tolerated).
Usage: python align_voice.py <piper_voice_dir> <script.json> <recording.wav> <out.json>"""
import json, os, sys
import numpy as np, librosa
from piper import PiperVoice, SynthesisConfig
vdir, script, rec, out = sys.argv[1:5]
name = [f for f in os.listdir(vdir) if f.endswith(".onnx")][0]
voice = PiperVoice.load(f"{vdir}/{name}", config_path=f"{vdir}/{name}.json")
SR = 16000; HOP = 160
SUBSEQ = os.environ.get("SUBSEQ", "0") == "1"
ref, bounds = [], []
for ln in json.load(open(script)):
    chunks = list(voice.synthesize(ln["ssml"], syn_config=SynthesisConfig()))
    a = np.concatenate([c.audio_float_array for c in chunks])
    a = librosa.resample(a, orig_sr=chunks[0].sample_rate, target_sr=SR)
    a, _ = librosa.effects.trim(a, top_db=35)
    s = sum(len(r) for r in ref); ref.append(a); ref.append(np.zeros(int(float(os.environ.get("GAP", "0.3")) * SR), np.float32))
    bounds.append((s, s + len(a)))
ref = np.concatenate(ref)
y, _ = librosa.load(rec, sr=SR)
def feat(x):
    m = librosa.feature.mfcc(y=x, sr=SR, n_mfcc=20, hop_length=HOP, n_fft=400)[1:]
    m = (m - m.mean(1, keepdims=True)) / (m.std(1, keepdims=True) + 1e-6)
    return np.vstack([m, librosa.feature.delta(m)])
X, Y = feat(ref), feat(y)
D, wp = librosa.sequence.dtw(X=X, Y=Y, metric="cosine", subseq=SUBSEQ)
wp = wp[::-1]
def map_t(sample):
    fr = sample // HOP
    idx = np.searchsorted(wp[:, 0], fr)
    return float(wp[min(idx, len(wp) - 1), 1] * HOP / SR)
res = [{"line": i + 1, "start": round(map_t(a), 2), "end": round(map_t(b), 2)} for i, (a, b) in enumerate(bounds)]
cost = float(D[-1, wp[-1, 1]] / len(wp))
json.dump({"lines": res, "rec_len": round(len(y) / SR, 2), "match_start": round(wp[0, 1] * HOP / SR, 2),
           "match_end": round(wp[-1, 1] * HOP / SR, 2), "avg_cost": round(cost, 3)}, open(out, "w"), indent=1, ensure_ascii=False)
for r in res: print(r)
print("recording", round(len(y) / SR, 2), "s; reference matched", round(wp[0, 1] * HOP / SR, 2), "->", round(wp[-1, 1] * HOP / SR, 2), "s; avg cost", round(cost, 3))
