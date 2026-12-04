#!/usr/bin/env python3
"""agentyell sample reel v2 — v3 rules applied.
Generated video clips (aerial + house push-in) + stills with varied moves,
full subtitles in safe zone, hook from frame 0, BGM (self-synthesized pad+arp)
ducked under narration, pop accents on telop changes, loudnorm -14 LUFS."""
import subprocess, os, math, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont

BASE = os.path.expanduser("~/workspace/agentyell/sample2")
V1IMG = os.path.expanduser("~/workspace/agentyell/sample/img")
FONT = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
W, H, FPS = 1080, 1920, 30
NAVY = (16, 42, 86, 235)
YELLOW = (255, 213, 0, 255)
WHITE = (255, 255, 255, 255)

def probe_dur(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "csv=p=0", path], capture_output=True, text=True)
    return float(r.stdout.strip())

NAR = [probe_dur(os.path.join(BASE, "audio", f"l{i}.mp3")) for i in range(1, 8)]
GAP, INTRO, TAIL = 0.3, 2.2, 1.2
# voice start times
starts, t = [], INTRO
for d in NAR:
    starts.append(t); t += d + GAP
TOTAL = starts[-1] + NAR[-1] + TAIL
L5THIRD = NAR[4] / 3.0
print("narration:", [round(x, 2) for x in NAR], "starts:", [round(x, 2) for x in starts], "TOTAL:", round(TOTAL, 2))

# ---------- telop PNGs ----------
def text_w(dr, s, font, sw):
    b = dr.textbbox((0, 0), s, font=font, stroke_width=sw)
    return b[2] - b[0], b

def fit(dr, lines, start, maxw=800, sw=6):
    size = start
    while size > 30:
        f = ImageFont.truetype(FONT, size)
        if max(text_w(dr, ln, f, sw)[0] for ln in lines) <= maxw:
            return f, size
        size -= 2
    return ImageFont.truetype(FONT, size), size

def canvas():
    return Image.new("RGBA", (W, H), (0, 0, 0, 0))

def draw_center(dr, lines, colors, font, size, cy, sw=6):
    lh = int(size * 1.3)
    y = cy - lh * len(lines) // 2
    for ln, col in zip(lines, colors):
        wdt, b = text_w(dr, ln, font, sw)
        dr.text(((W - wdt) / 2 - b[0], y), ln, font=font, fill=col, stroke_width=sw, stroke_fill=(0, 0, 0, 255))
        y += lh

def save(img, name):
    p = os.path.join(BASE, "telop", name)
    img.save(p); return p

telops = {}
# hook (frame 0, center)
img = canvas(); dr = ImageDraw.Draw(img)
f, sz = fit(dr, ["実家を売ったら", "税金400万円!?"], 96, maxw=860, sw=8)
draw_center(dr, ["実家を売ったら", "税金400万円!?"], [WHITE, YELLOW], f, sz, 820, sw=8)
telops["hook"] = save(img, "hook.png")
# top band (location)
img = canvas(); dr = ImageDraw.Draw(img)
dr.rounded_rectangle([40, 288, W - 40, 288 + 118], radius=20, fill=NAVY)
f = ImageFont.truetype(FONT, 54)
ln = "兵庫・川西市 ― 相続した実家"
wdt, b = text_w(dr, ln, f, 0)
dr.text(((W - wdt) / 2 - b[0], 288 + 30), ln, font=f, fill=WHITE)
telops["band"] = save(img, "band.png")
# emphasis 1
img = canvas(); dr = ImageDraw.Draw(img)
f, sz = fit(dr, ["税金400万円!?"], 96, maxw=860, sw=8)
draw_center(dr, ["税金400万円!?"], [YELLOW], f, sz, 620, sw=8)
telops["e1"] = save(img, "e1.png")
# emphasis 2 band
img = canvas(); dr = ImageDraw.Draw(img)
dr.rounded_rectangle([40, 288, W - 40, 288 + 250], radius=20, fill=NAVY)
f1 = ImageFont.truetype(FONT, 64)
for ln, col, yy in [("相続空き家特例", WHITE, 288 + 28), ("＝最大3,000万円控除", YELLOW, 288 + 128)]:
    wdt, b = text_w(dr, ln, f1, 0)
    dr.text(((W - wdt) / 2 - b[0], yy), ln, font=f1, fill=col)
telops["e2"] = save(img, "e2.png")
# subtitles (bottom, block bottom = 1180)
SUBS = {
    "s1a": ["相続した実家、売れたのは", "いいんですけど"],
    "s1b": ["税金、400万円って", "言われて"],
    "s2":  ["ちょっと待って。その家、", "お父さん一人で住んでた？"],
    "s3a": ["はい。亡くなるまでずっと", "一人暮らしで"],
    "s3b": ["昭和五十年代に", "建てた家です"],
    "s4a": ["なら相続空き家の特例が", "使えるかも"],
    "s4b": ["相続した空き家を売ると", "譲渡所得から"],
    "s4c": ["最大3,000万円", "引ける制度です"],
    "s5a": ["①相続から3年経つ年の", "年末までに売ること"],
    "s5b": ["②昭和56年5月31日以前に", "建てられた家"],
    "s5c": ["③耐震リフォームするか、", "解体してから売ること"],
    "s6":  ["知らずに売ってたら", "400万円払ってた…"],
}
for name, lines in SUBS.items():
    img = canvas(); dr = ImageDraw.Draw(img)
    f, sz = fit(dr, lines, 66)
    lh = int(sz * 1.3)
    y = 1180 - lh * len(lines)
    for ln in lines:
        wdt, b = text_w(dr, ln, f, 6)
        dr.text(((W - wdt) / 2 - b[0], y), ln, font=f, fill=WHITE, stroke_width=6, stroke_fill=(0, 0, 0, 255))
        y += lh
    telops[name] = save(img, name + ".png")
# end card
img = canvas(); dr = ImageDraw.Draw(img)
dr.rectangle([0, 0, W, H], fill=(10, 26, 54, 150))
lines = [("相続した家の売却は", 74, WHITE), ("売る前に相談を", 74, YELLOW),
         ("合同会社エージェントエール", 52, WHITE), ("兵庫県知事免許(1)第300618号", 38, WHITE)]
y = 760
for ln, sz, col in lines:
    f = ImageFont.truetype(FONT, sz)
    wdt, b = text_w(dr, ln, f, 4)
    dr.text(((W - wdt) / 2 - b[0], y), ln, font=f, fill=col, stroke_width=4, stroke_fill=(0, 0, 0, 255))
    y += int(sz * 1.45)
telops["end"] = save(img, "end.png")
print("telops done")

# ---------- BGM + pop synthesis (numpy) ----------
SR = 44100
dur = TOTAL + 0.3
n = int(SR * dur)
tt = np.arange(n) / SR
CHORDS = [  # (freqs, root)
    ([130.81, 196.00, 246.94, 329.63], 65.41),   # Cmaj7
    ([110.00, 164.81, 196.00, 261.63], 55.00),   # Am7
    ([87.31, 130.81, 164.81, 220.00], 43.65),    # Fmaj7
    ([98.00, 146.83, 196.00, 293.66], 49.00),    # G6
]
CH = 3.85
bgm = np.zeros(n)
for ci in range(int(dur / CH) + 1):
    freqs, root = CHORDS[ci % 4]
    s0 = int(ci * CH * SR); s1 = min(n, int((ci + 1) * CH * SR) + int(0.3 * SR))
    seg = np.arange(s1 - s0) / SR
    env = np.minimum(1.0, seg / 0.8) * np.minimum(1.0, np.maximum(0.0, (CH + 0.3 - seg) / 0.8))
    pad = sum(np.sin(2 * np.pi * fr * seg) for fr in freqs) * 0.030
    pad *= (1 + 0.18 * np.sin(2 * np.pi * 0.1 * seg))
    bass = np.sin(2 * np.pi * root * seg) * 0.055
    arp = np.zeros_like(seg)
    pat = [0, 2, 1, 3, 2, 3, 1, 2]
    step = CH / 8
    for k, idx in enumerate(pat):
        a0 = int(k * step * SR); a1 = min(len(seg), a0 + int(0.55 * SR))
        if a1 <= a0: continue
        at = np.arange(a1 - a0) / SR
        fr = freqs[idx] * (2 if idx >= 2 else 1)
        arp[a0:a1] += np.sin(2 * np.pi * fr * at) * np.exp(-3.2 * at) * 0.05
    bgm[s0:s1] += (pad * env) + bass * env + arp
bgm = np.tanh(bgm * 1.1) * 0.55
bgm = bgm / (np.max(np.abs(bgm)) + 1e-9) * 0.5
stereo = np.stack([bgm, bgm], axis=1)
import wave
def write_wav(path, data):
    w = wave.open(path, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(data, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
write_wav(os.path.join(BASE, "audio", "bgm.wav"), stereo)
pt = np.arange(int(0.09 * SR)) / SR
pop = np.sin(2 * np.pi * 1150 * pt) * np.exp(-60 * pt) * 0.7
write_wav(os.path.join(BASE, "audio", "pop.wav"), np.stack([pop, pop], axis=1))
print("bgm/pop done")

# ---------- video pass ----------
CLIP_A = os.path.join(BASE, "clips", "media-generation-aerial-approach-0-d90bea21-af6b-445f-a78f-b3073ab9663f.mp4")
CLIP_H = os.path.join(BASE, "clips", "media-generation-house-pushin-0-8cba7f0d-f8b0-47bb-96ae-6e7d37c1ebba.mp4")
IMG = {k: os.path.join(V1IMG, v) for k, v in {
    "tatami": "media-generation-img2-tatami-0-ce5ac5cc-ca7c-4710-8d27-04fed8754995.webp",
    "docs": "media-generation-img3-key-docs-0-93d2a715-7afa-4a58-bb21-52c8d6cf6731.webp",
    "old": "media-generation-img1-house-old-0-26563e85-fd72-4b5d-b22c-0046e97e911f.webp",
    "bright": "media-generation-img4-house-bright-0-9a0d6aea-ce1f-40f5-8f46-f14200ada410.webp",
}.items()}

inputs, filters = [], []
_n = [0]
def add(args):
    i = _n[0]; inputs.extend(args); _n[0] += 1; return i

ia = add(["-i", CLIP_A]); ih = add(["-i", CLIP_H])
iimg = {k: add(["-loop", "1", "-i", p]) for k, p in IMG.items()}
itel = {k: add(["-i", p]) for k, p in telops.items() if k != "end"}
iend = add(["-loop", "1", "-t", f"{TOTAL:.3f}", "-i", telops["end"]])

def zp(idx, d, zexpr, xexpr="iw/2-(iw/zoom/2)", yexpr="ih/2-(ih/zoom/2)"):
    fr = max(1, round(d * FPS))
    return (f"[{idx}:v]scale=1296:2304,zoompan=z='{zexpr.format(fr=fr)}':x='{xexpr.format(fr=fr)}':y='{yexpr.format(fr=fr)}'"
            f":d={fr}:s={W}x{H}:fps={FPS},setsar=1")

scenes = []
filters.append(f"[{ia}:v]trim=0.5:4.02,setpts=(PTS-STARTPTS)/1.6,scale={W}:{H}:flags=lanczos,fps={FPS},setsar=1[sc0]")
scenes.append("[sc0]")
filters.append(f"[{ih}:v]trim=0.8:{0.8 + NAR[0] + GAP:.3f},setpts=PTS-STARTPTS,scale={W}:{H}:flags=lanczos,fps={FPS},setsar=1[sc1]")
scenes.append("[sc1]")
filters.append(zp(iimg["tatami"], NAR[1] + GAP, "1.12-0.12*on/{fr}") + "[sc2]"); scenes.append("[sc2]")
filters.append(zp(iimg["tatami"], NAR[2] + GAP, "1+0.12*on/{fr}", xexpr="(iw-iw/zoom)*on/{fr}") + "[sc3]"); scenes.append("[sc3]")
filters.append(zp(iimg["docs"], NAR[3] + GAP, "1.05+0.22*on/{fr}") + "[sc4]"); scenes.append("[sc4]")
filters.append(zp(iimg["docs"], L5THIRD, "1.27-0.12*on/{fr}") + "[sc5]"); scenes.append("[sc5]")
filters.append(zp(iimg["old"], L5THIRD, "1+0.10*on/{fr}") + "[sc6]"); scenes.append("[sc6]")
filters.append(zp(iimg["bright"], L5THIRD + GAP, "1.10-0.08*on/{fr}") + "[sc7]"); scenes.append("[sc7]")
filters.append(zp(iimg["old"], NAR[5] + GAP, "1.12-0.09*on/{fr}") + "[sc8]"); scenes.append("[sc8]")
filters.append(zp(iimg["bright"], NAR[6] + TAIL, "1+0.06*on/{fr}") + "[sc9]"); scenes.append("[sc9]")
filters.append("".join(scenes) + f"concat=n={len(scenes)}:v=1:a=0,format=yuv420p[vcat]")

S = starts
windows = [
    ("hook", 0.0, INTRO),
    ("band", 0.6, INTRO),
    ("s1a", S[0], S[0] + NAR[0] / 2), ("s1b", S[0] + NAR[0] / 2, S[0] + NAR[0]),
    ("e1", S[0] + 1.2, S[0] + NAR[0] - 0.2),
    ("s2", S[1], S[1] + NAR[1]),
    ("s3a", S[2], S[2] + NAR[2] / 2), ("s3b", S[2] + NAR[2] / 2, S[2] + NAR[2]),
    ("s4a", S[3], S[3] + 2.0), ("s4b", S[3] + 2.0, S[3] + 4.0), ("s4c", S[3] + 4.0, S[3] + NAR[3]),
    ("e2", S[3] + 0.9, S[3] + NAR[3]),
    ("s5a", S[4], S[4] + L5THIRD), ("s5b", S[4] + L5THIRD, S[4] + 2 * L5THIRD), ("s5c", S[4] + 2 * L5THIRD, S[4] + NAR[4]),
    ("s6", S[5], S[5] + NAR[5]),
]
cur = "[vcat]"
for i, (name, a, b) in enumerate(windows):
    nxt = f"[ov{i}]" if i < len(windows) - 1 else "[vpre]"
    filters.append(f"{cur}[{itel[name]}:v]overlay=0:0:enable='between(t,{a:.3f},{b:.3f})'{nxt}")
    cur = nxt
filters.append(f"[{iend}:v]format=rgba,fade=t=in:st={S[6]:.3f}:d=0.4:alpha=1[ecf]")
filters.append(f"{cur}[ecf]overlay=0:0:enable='gte(t,{S[6]:.3f})',format=yuv420p[vout]")

vid = os.path.join(BASE, "video.mp4")
cmd = ["ffmpeg", "-y"] + inputs + ["-filter_complex", ";".join(filters),
       "-map", "[vout]", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
       "-r", str(FPS), "-t", f"{TOTAL:.3f}", vid]
r = subprocess.run(cmd, capture_output=True, text=True)
print("video pass:", "OK" if r.returncode == 0 else r.stderr[-1200:])
if r.returncode: raise SystemExit(1)

# ---------- audio pass ----------
ainputs, af = [], []
_m = [0]
def aadd(args):
    i = _m[0]; ainputs.extend(args); _m[0] += 1; return i
inar = [aadd(["-i", os.path.join(BASE, "audio", f"l{i}.mp3")]) for i in range(1, 8)]
isil0 = aadd(["-f", "lavfi", "-t", str(INTRO), "-i", "anullsrc=r=44100:cl=stereo"])
isilg = aadd(["-f", "lavfi", "-t", str(GAP), "-i", "anullsrc=r=44100:cl=stereo"])
isilt = aadd(["-f", "lavfi", "-t", str(TAIL), "-i", "anullsrc=r=44100:cl=stereo"])
BGM_FILE = os.path.join(BASE, "audio", "bgmer322.mp3")  # 「踊る理髪師」BGMer (free, credit optional)
if not os.path.exists(BGM_FILE):
    BGM_FILE = os.path.join(BASE, "audio", "bgm.wav")  # fallback: self-synthesized pad
print("BGM source:", BGM_FILE)
ibgm = aadd(["-i", BGM_FILE])
ipop = aadd(["-i", os.path.join(BASE, "audio", "pop.wav")])

parts = [f"[sil0]"]
af.append(f"[{isil0}:a]aresample=44100,aformat=channel_layouts=stereo[sil0]")
for i in range(7):
    af.append(f"[{inar[i]}:a]aresample=44100,aformat=channel_layouts=stereo[n{i}]")
    parts.append(f"[n{i}]")
    if i < 6:
        af.append(f"[{isilg}:a]aresample=44100,aformat=channel_layouts=stereo[sg{i}]")
        parts.append(f"[sg{i}]")
af.append(f"[{isilt}:a]aresample=44100,aformat=channel_layouts=stereo[silt]")
parts.append("[silt]")
af.append("".join(parts) + f"concat=n={len(parts)}:v=0:a=1[voice]")
af.append("[voice]asplit=2[vmain][vsc]")
af.append(f"[{ibgm}:a]atrim=0:{TOTAL:.3f},aresample=44100,aformat=channel_layouts=stereo,lowpass=f=7500,afade=t=in:st=0:d=0.5,afade=t=out:st={TOTAL - 1.2:.3f}:d=1.2,volume=0.7[bgm0]")
af.append("[bgm0][vsc]sidechaincompress=threshold=0.012:ratio=10:attack=15:release=400:makeup=1[duck]")
pop_times = [0.03, S[0] + 1.2, S[3] + 0.9, S[4], S[4] + L5THIRD, S[4] + 2 * L5THIRD, S[6]]
af.append(f"[{ipop}:a]asplit={len(pop_times)}" + "".join(f"[p{i}]" for i in range(len(pop_times))))
pop_labels = []
for i, pt_ in enumerate(pop_times):
    ms = int(pt_ * 1000)
    vol = 0.55 if i in (0, 6) else 0.38
    af.append(f"[p{i}]adelay={ms}|{ms},volume={vol}[pd{i}]")
    pop_labels.append(f"[pd{i}]")
af.append("".join(pop_labels) + f"amix=inputs={len(pop_labels)}:normalize=0[pops]")
af.append(f"[vmain][duck][pops]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[mix]")
mix = os.path.join(BASE, "audio", "mix.wav")
cmd = ["ffmpeg", "-y"] + ainputs + ["-filter_complex", ";".join(af), "-map", "[mix]", "-t", f"{TOTAL:.3f}", mix]
r = subprocess.run(cmd, capture_output=True, text=True)
print("audio pass:", "OK" if r.returncode == 0 else r.stderr[-1200:])
if r.returncode: raise SystemExit(1)

out = os.path.expanduser("~/workspace/agentyell/sample-reel-02.mp4")
r = subprocess.run(["ffmpeg", "-y", "-i", vid, "-i", mix, "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", out],
                   capture_output=True, text=True)
print("mux:", "OK" if r.returncode == 0 else r.stderr[-800:])
print("OUT:", out)
