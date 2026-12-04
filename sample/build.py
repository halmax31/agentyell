#!/usr/bin/env python3
"""Build agentyell sample reel v2:
Earth-style aerial intro (2.5s, silent) + Ken Burns slideshow body,
telop PNGs (auto-fit font), 2-voice narration."""
import subprocess, os
from PIL import Image, ImageDraw, ImageFont

BASE = os.path.expanduser("~/workspace/agentyell/sample")
FONT = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
W, H, FPS = 1080, 1920, 30
GAP = 0.7
TAIL = 1.5
INTRO_DUR = 2.5

SEGMENTS = [
    ("seg1.mp3", 5.448, ["実家を売ったら", "税金400万円って言われた"]),
    ("seg2.mp3", 7.920, ["ちょっと待って"]),
    ("seg3.mp3", 2.808, None),
    ("seg4.mp3", 7.200, ["相続空き家特例", "＝最大3,000万円控除"]),
    ("seg5.mp3", 1.608, None),
    ("seg6.mp3", 5.280, ["相続した家の売却は", "売る前に相談を"]),
]
IMG = {
    0: "media-generation-img0-aerial-0-6102cfd7-61b3-4dc9-b7c4-082c4a73203e.webp",
    1: "media-generation-img1-house-old-0-26563e85-fd72-4b5d-b22c-0046e97e911f.webp",
    2: "media-generation-img2-tatami-0-ce5ac5cc-ca7c-4710-8d27-04fed8754995.webp",
    3: "media-generation-img3-key-docs-0-93d2a715-7afa-4a58-bb21-52c8d6cf6731.webp",
    4: "media-generation-img4-house-bright-0-9a0d6aea-ce1f-40f5-8f46-f14200ada410.webp",
}
SCENES = [(1, [0, 1]), (2, [2]), (3, [3, 4]), (4, [5])]
INTRO_TELOP = ["兵庫・川西市 ― 相続した実家"]

def seg_slot(i):
    d = SEGMENTS[i][1]
    return d + (TAIL if i == len(SEGMENTS) - 1 else GAP)

def fit_font(dr, lines, start):
    size = start
    while size > 36:
        font = ImageFont.truetype(FONT, size)
        widest = max(dr.textbbox((0, 0), ln, font=font, stroke_width=6)[2] for ln in lines)
        if widest <= W - 140:
            return font, size
        size -= 4
    return ImageFont.truetype(FONT, size), size

def make_telop(lines, name, start=100, y0=150):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dr = ImageDraw.Draw(img)
    font, size = fit_font(dr, lines, start)
    line_h = int(size * 1.25)
    band_h = line_h * len(lines) + 70
    dr.rounded_rectangle([40, y0, W - 40, y0 + band_h], radius=28, fill=(0, 0, 0, 150))
    y = y0 + 35
    for ln in lines:
        bbox = dr.textbbox((0, 0), ln, font=font, stroke_width=6)
        tw = bbox[2] - bbox[0]
        dr.text(((W - tw) / 2 - bbox[0], y), ln, font=font, fill=(255, 255, 255, 255),
                stroke_width=6, stroke_fill=(0, 0, 0, 255))
        y += line_h
    path = os.path.join(BASE, "telop_" + name + ".png")
    img.save(path)
    print(name, "font size:", size)
    return path

telop_paths = {}
for i, (_, _, lines) in enumerate(SEGMENTS):
    if lines:
        telop_paths[i] = make_telop(lines, f"seg{i+1}")
intro_telop = make_telop(INTRO_TELOP, "intro", start=72, y0=1560)

# ---- inputs ----
inputs, filters = [], []
_n = [0]
def add_input(args):
    idx = _n[0]
    inputs.extend(args)
    _n[0] += 1
    return idx

intro_img_idx = add_input(["-i", os.path.join(BASE, "img", IMG[0])])
scene_img_idx = {}
for img_no, _ in SCENES:
    scene_img_idx[img_no] = add_input(["-i", os.path.join(BASE, "img", IMG[img_no])])
audio_idx = {}
for i, (fn, _, _) in enumerate(SEGMENTS):
    audio_idx[i] = add_input(["-i", os.path.join(BASE, "audio", fn)])
telop_idx = {}
for i, p in telop_paths.items():
    telop_idx[i] = add_input(["-i", p])
intro_telop_idx = add_input(["-i", intro_telop])
sil_idx = {}
for i in range(len(SEGMENTS)):
    dur = TAIL if i == len(SEGMENTS) - 1 else GAP
    sil_idx[i] = add_input(["-f", "lavfi", "-t", str(dur), "-i", "anullsrc=r=44100:cl=stereo"])
intro_sil_idx = add_input(["-f", "lavfi", "-t", str(INTRO_DUR), "-i", "anullsrc=r=44100:cl=stereo"])

# ---- video: intro scene (strong zoom-in) ----
iframes = round(INTRO_DUR * FPS)
filters.append(
    f"[{intro_img_idx}:v]scale=1728:3072,"
    f"zoompan=z='1+0.6*on/{iframes}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={iframes}:s={W}x{H}:fps={FPS}[kbintro]")
filters.append(f"[kbintro][{intro_telop_idx}:v]overlay=0:0[iscene]")
filters.append("[iscene]format=yuv420p[sceneI]")

# ---- video: body scenes ----
scene_labels = ["[sceneI]"]
for s, (img_no, seg_ids) in enumerate(SCENES):
    dur = sum(seg_slot(i) for i in seg_ids)
    frames = max(1, round(dur * FPS))
    cur = f"kb{s}"
    filters.append(
        f"[{scene_img_idx[img_no]}:v]scale=1296:2304,"
        f"zoompan=z='1+0.09*on/{frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS}[{cur}]")
    off = 0.0
    for i in seg_ids:
        if i in telop_paths:
            nxt = f"ov{s}_{i}"
            filters.append(
                f"[{cur}][{telop_idx[i]}:v]overlay=0:0:enable='between(t,{off:.3f},{off + SEGMENTS[i][1]:.3f})'[{nxt}]")
            cur = nxt
        off += seg_slot(i)
    filters.append(f"[{cur}]format=yuv420p[scene{s}]")
    scene_labels.append(f"[scene{s}]")
filters.append("".join(scene_labels) + f"concat=n={len(scene_labels)}:v=1:a=0[vout]")

# ---- audio: intro silence, then seg/silence pairs ----
filters.append(f"[{intro_sil_idx}:a]aresample=44100,aformat=channel_layouts=stereo[isil]")
aparts, n = ["[isil]"], 1
for i in range(len(SEGMENTS)):
    filters.append(f"[{audio_idx[i]}:a]aresample=44100,aformat=channel_layouts=stereo[a{i}]")
    filters.append(f"[{sil_idx[i]}:a]aresample=44100,aformat=channel_layouts=stereo[s{i}]")
    aparts += [f"[a{i}]", f"[s{i}]"]
    n += 2
filters.append("".join(aparts) + f"concat=n={n}:v=0:a=1[aout]")

total = INTRO_DUR + sum(seg_slot(i) for i in range(len(SEGMENTS)))
out = os.path.expanduser("~/workspace/agentyell/sample-reel-01.mp4")
cmd = ["ffmpeg", "-y"] + inputs + [
    "-filter_complex", ";".join(filters),
    "-map", "[vout]", "-map", "[aout]",
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-r", str(FPS),
    "-c:a", "aac", "-b:a", "160k", "-t", f"{total:.3f}", "-movflags", "+faststart", out]
print("expected duration:", round(total, 2))
r = subprocess.run(cmd, capture_output=True, text=True)
print(r.stderr[-1500:] if r.returncode else "ffmpeg OK")
raise SystemExit(r.returncode)
