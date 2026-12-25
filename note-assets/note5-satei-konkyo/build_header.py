"""note#5 header 1280x670: 「査定額の根拠、聞いていい」+ house / document / ruler.
Same visual family as note4-enpou/build_header.py (BG/navy/pink/yellow/mascot).
Drawn at 2x and downscaled for anti-aliasing.
Forbidden copy: 「高く売れる」「必ず売れる」must never appear (asserted below).
"""
import math
from PIL import Image, ImageDraw, ImageFont

S = 2  # supersample factor
W, H = 1280 * S, 670 * S
B = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
R = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"


def F(p, s):
    return ImageFont.truetype(p, s * S)


def xy(*vals):
    return [v * S for v in vals]


NAVY = (16, 42, 86)
PINK = (201, 51, 102)
DARK = (35, 35, 35)
GRAY = (95, 95, 95)
YEL = (255, 213, 0)
ORANGE = (240, 160, 30)
BG = (250, 246, 238)
WHITE = (255, 255, 255)
LINE = (190, 182, 168)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)

# frame
d.rounded_rectangle(xy(14, 14, 1280 - 14, 670 - 14), radius=28 * S, outline=NAVY, width=5 * S)

# brand
d.text(xy(64, 44), "A G E n t - Y e L L", font=F(B, 40), fill=NAVY)

# pill
pill = "金額だけ言われたら"
pw = d.textlength(pill, font=F(B, 38)) / S
d.rounded_rectangle(xy(64, 108, 64 + pw + 56, 108 + 66), radius=33 * S, outline=PINK, width=4 * S)
d.text(xy(64 + 28, 108 + 11), pill, font=F(B, 38), fill=PINK)

# main copy (instruction text, split for size)
main1 = "査定額の根拠、"
main2 = "聞いていい"
d.text(xy(64, 196), main1, font=F(B, 92), fill=DARK)
d.text(xy(64, 304), main2, font=F(B, 92), fill=NAVY)
# pink underline under main2 to guide the eye
w2 = d.textlength(main2, font=F(B, 92)) / S
d.rounded_rectangle(xy(68, 304 + 114, 64 + w2, 304 + 114 + 12), radius=6 * S, fill=PINK)

# --- visual row: house + document + ruler (y ~452-548) ---
# house
hx, hy = 130, 474
d.polygon([tuple(xy(hx - 58, hy + 16)), tuple(xy(hx, hy - 46)), tuple(xy(hx + 58, hy + 16))], fill=NAVY)
d.rectangle(xy(hx - 42, hy + 16, hx + 42, hy + 78), fill=WHITE, outline=NAVY, width=4 * S)
d.rectangle(xy(hx - 14, hy + 38, hx + 14, hy + 78), fill=PINK)

# dotted connector house -> document
for x in range(196, 252, 22):
    d.ellipse(xy(x - 4, 504 - 4, x + 4, 504 + 4), fill=LINE)

# document sheet
dx0, dy0, dx1, dy1 = 268, 438, 452, 556
d.rounded_rectangle(xy(dx0 + 6, dy0 + 8, dx1 + 6, dy1 + 8), radius=12 * S, fill=(232, 224, 208))
d.rounded_rectangle(xy(dx0, dy0, dx1, dy1), radius=12 * S, fill=WHITE, outline=NAVY, width=4 * S)
# document header bar + lines (no fake numbers / no claim text)
d.rounded_rectangle(xy(dx0 + 18, dy0 + 18, dx0 + 108, dy0 + 40), radius=6 * S, fill=PINK)
for i, ln in enumerate([150, 150, 104]):
    y = dy0 + 58 + i * 24
    d.rounded_rectangle(xy(dx0 + 18, y, dx0 + 18 + ln, y + 11), radius=5 * S, fill=(205, 198, 184))

# ruler: diagonal bar across document bottom-right, with ticks
cx, cy, length, thick, ang = 458, 536, 244, 40, math.radians(-14)
ux, uy = math.cos(ang), math.sin(ang)      # along ruler
vx, vy = -math.sin(ang), math.cos(ang)     # across ruler


def pt(a, b):
    return ((cx + a * ux + b * vx) * S, (cy + a * uy + b * vy) * S)


corners = [pt(-length / 2, -thick / 2), pt(length / 2, -thick / 2),
           pt(length / 2, thick / 2), pt(-length / 2, thick / 2)]
d.polygon(corners, fill=YEL, outline=NAVY, width=4 * S)
for i in range(-5, 6):
    a = i * 21
    tick = 20 if i % 2 == 0 else 12
    d.line([pt(a, -thick / 2), pt(a, -thick / 2 + tick)], fill=NAVY, width=3 * S)


# sub + badge
sub = "根拠の見方は3つ"
d.text(xy(64, 578), sub, font=F(R, 40), fill=GRAY)
badge = "相談だけでも大歓迎"
bw = d.textlength(badge, font=F(B, 36)) / S
d.rounded_rectangle(xy(448, 566, 448 + bw + 48, 566 + 64), radius=16 * S, fill=YEL)
d.text(xy(448 + 24, 566 + 11), badge, font=F(B, 36), fill=DARK)

# mascot (same cutout / placement as note4)
cut = Image.open("/home/hatch/workspace/agentyell/instagram/ailekun-build/ailekun-cutout.png").convert("RGBA")
mw = 360 * S
mh = int(cut.height * mw / cut.width)
cut = cut.resize((mw, mh), Image.LANCZOS)
img.paste(cut, (W - mw - 56 * S, H - mh - 36 * S), cut)

# copy guard: forbidden expressions / no invented numbers in copy
all_copy = pill + main1 + main2 + sub + badge
for ng in ("高く売れる", "必ず売れる", "売れる"):
    assert ng not in all_copy, ng

img = img.resize((1280, 670), Image.LANCZOS)
img.save("/home/hatch/workspace/agentyell/note-assets/note5-satei-konkyo/header-1280x670.png")
print(img.size)
