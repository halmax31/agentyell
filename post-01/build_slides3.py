from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random, math
random.seed(7)

B = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
R = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
W, H = 1080, 1350
NAVY = (22, 38, 76); WHITE = (255,255,255); YELLOW = (255, 213, 0)
RED = (214, 40, 32); CREAM = (250, 246, 236); DARK = (35, 33, 30)
GRAY = (96, 92, 84); INK = (28, 40, 66)

def F(p, s): return ImageFont.truetype(p, s)

def jitter_line(d, x0, y0, x1, y1, fill, width=5, seg=14, amp=2.2):
    pts = []
    for i in range(seg+1):
        t = i/seg
        pts.append((x0+(x1-x0)*t + random.uniform(-amp, amp), y0+(y1-y0)*t + random.uniform(-amp, amp)))
    d.line(pts, fill=fill, width=width, joint="curve")

def hand_circle(img, cx, cy, rx, ry, color=RED, width=9):
    layer = Image.new("RGBA", img.size, (0,0,0,0))
    d = ImageDraw.Draw(layer)
    for k in range(2):
        pts = []
        for a in range(0, 361, 6):
            r = math.radians(a + k*3)
            rr = 1 + random.uniform(-0.03, 0.03)
            pts.append((cx + rx*rr*math.cos(r), cy + ry*rr*math.sin(r)))
        d.line(pts, fill=color+(235,), width=width)
    return Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")

def marker(img, x, y, w, h, color=(255, 220, 60), alpha=150, tilt=0):
    layer = Image.new("RGBA", img.size, (0,0,0,0))
    d = ImageDraw.Draw(layer)
    pts = [(x+random.uniform(-4,4), y+random.uniform(-3,3)), (x+w+random.uniform(-4,4), y+random.uniform(-3,3)),
           (x+w+random.uniform(-4,4), y+h+random.uniform(-3,3)), (x+random.uniform(-4,4), y+h+random.uniform(-3,3))]
    d.polygon(pts, fill=color+(alpha,))
    return Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")

def tape(img, x, y, w=190, h=52, angle=-8, color=(255, 233, 150)):
    t = Image.new("RGBA", (w, h), color+(165,))
    t = t.rotate(angle, expand=True)
    base = img.convert("RGBA")
    base.alpha_composite(t, (x, y))
    return base.convert("RGB")

def paper():
    img = Image.new("RGB", (W, H), CREAM)
    noise = Image.effect_noise((W, H), 9).convert("L")
    img = Image.composite(Image.new("RGB", (W, H), (243, 238, 224)), img, noise.point(lambda v: 28 if v > 128 else 0))
    return img

def rotated_text(img, xy, s, font, fill, angle, stroke=0, stroke_fill=None):
    tmp = Image.new("RGBA", (900, 260), (0,0,0,0))
    d = ImageDraw.Draw(tmp)
    d.text((10, 10), s, font=font, fill=fill+(255,), stroke_width=stroke, stroke_fill=(stroke_fill+(255,) if stroke_fill else None))
    bbox = tmp.getbbox()
    tmp = tmp.crop(bbox).rotate(angle, expand=True, resample=Image.BICUBIC)
    base = img.convert("RGBA")
    base.alpha_composite(tmp, xy)
    return base.convert("RGB")

def footer(d, page, dark=False):
    c = (200, 206, 220) if dark else (150, 142, 128)
    d.text((W-64, H-58), f"{page} / 6", font=F(B, 32), fill=c, anchor="ra")
    d.text((64, H-58), "@agentyell", font=F(B, 32), fill=c, anchor="la")

# ---------- SLIDE 1: cover ----------
photo = Image.open("/home/hatch/workspace/agentyell/post-01/media-generation-cover-house-0-ad3cc408-d9ce-4637-aedc-11301bc56dcc.webp").convert("RGB")
pw, ph = photo.size
scale = max(W/pw, H/ph); photo = photo.resize((int(pw*scale), int(ph*scale)))
x0 = (photo.size[0]-W)//2; y0 = (photo.size[1]-H)//3
img = photo.crop((x0, y0, x0+W, y0+H))
# gradient bottom
grad = Image.new("L", (1, H))
for yy in range(H): grad.putpixel((0, yy), 0 if yy < 480 else int(235*(yy-480)/(H-480)))
black = Image.new("RGB", (W, H), (8, 10, 18))
img = Image.composite(black, img, grad.resize((W, H)))
d = ImageDraw.Draw(img)
# top sticker
st = Image.new("RGBA", (640, 104), (0,0,0,0))
sd = ImageDraw.Draw(st)
sd.rounded_rectangle([4, 4, 636, 100], 14, fill=(255, 213, 0, 255))
sd.text((320, 52), "相続した実家を売る前に見て", font=F(B, 47), fill=(22, 38, 76, 255), anchor="mm")
st2 = st.rotate(-2, expand=True, resample=Image.BICUBIC)
img.paste(st2, (52, 44), st2)
img = img.convert("RGB"); d = ImageDraw.Draw(img)
d.text((64, 46), "", font=F(B, 10))
# headline
d.text((60, 596), "実家を売ったら", font=F(B, 104), fill=WHITE, stroke_width=3, stroke_fill=(10,10,10))
img = marker(img, 52, 730, 800, 150)
d = ImageDraw.Draw(img)
d.text((60, 724), "税金400万円!?", font=F(B, 128), fill=(22, 30, 50), stroke_width=2, stroke_fill=(22,30,50))
img = hand_circle(img, 470, 812, 295, 78)
d = ImageDraw.Draw(img)
d.text((62, 922), "でも「相続空き家の特例」を使えば", font=F(B, 54), fill=WHITE, stroke_width=2, stroke_fill=(10,10,10))
d.text((62, 996), "0円になるケースも。", font=F(B, 54), fill=WHITE, stroke_width=2, stroke_fill=(10,10,10))
stk = Image.new("RGBA", (430, 110), (0,0,0,0))
skd = ImageDraw.Draw(stk)
skd.rounded_rectangle([4, 4, 426, 106], 16, fill=(214, 40, 32, 255))
skd.text((215, 55), "知らないと損!", font=F(B, 56), fill=(255,255,255,255), anchor="mm")
stk = stk.rotate(-10, expand=True, resample=Image.BICUBIC)
img.paste(stk, (648, 300), stk)
d = ImageDraw.Draw(img)
d = ImageDraw.Draw(img)
d.text((62, 1150), "知らずに売ると損する制度、条件は3つだけ →", font=F(B, 42), fill=(235, 238, 245))
footer(d, 1, dark=True)
img.save("/home/hatch/workspace/agentyell/post-01/slide1v3.png")

# ---------- SLIDE 2 ----------
img = paper(); d = ImageDraw.Draw(img)
img = tape(img, 60, 56); d = ImageDraw.Draw(img)
d.text((70, 150), "知ってる人だけ得する制度", font=F(B, 58), fill=INK)
jitter_line(d, 74, 238, 800, 238, RED, 7)
img = marker(img, 62, 300, 830, 128); d = ImageDraw.Draw(img)
d.text((70, 320), "相続した空き家を売ったとき", font=F(B, 54), fill=DARK)
d.text((70, 470), "譲渡所得から", font=F(R, 48), fill=DARK)
d.text((70, 552), "最大3,000万円", font=F(B, 104), fill=RED)
img = hand_circle(img, 405, 626, 325, 62)
d = ImageDraw.Draw(img)
d.text((70, 690), "を控除できる「相続空き家の特例」。", font=F(R, 48), fill=DARK)
d.text((70, 800), "正式名称は「被相続人の居住用財産\n（空き家）特例」です。", font=F(R, 42), fill=GRAY, spacing=8)
d.text((70, 1010), "モデルケース：2,100万円で売却\n→ 譲渡税 約400万円 → 0円", font=F(B, 42), fill=INK, spacing=10)
d.text((70, 1180), "条件は次の3つ →", font=F(B, 44), fill=RED)
footer(d, 2)
img.save("/home/hatch/workspace/agentyell/post-01/slide2v3.png")

# ---------- SLIDES 3-5 ----------
conds = [
    ("条件① 期限", "相続から3年経つ年の\n年末までに売る", "相続したのが2023年なら\n2026年12月31日まで。\n過ぎると特例は使えません。", "期限アウト＝0円"),
    ("条件② 建物の古さ", "昭和56年5月31日以前に\n建てられた家", "それ以降の建築は対象外。\nマンションも対象外です。", "築年数を要確認"),
    ("条件③ 売り方", "耐震リフォームするか、\n解体してから売る", "古い家をそのまま売ると対象外。\n売る前の工事か解体が\n条件になります。", "売る順番が大事"),
]
for i, (tag, main, sub, note) in enumerate(conds):
    img = paper(); d = ImageDraw.Draw(img)
    img = tape(img, W-260, 60); d = ImageDraw.Draw(img)
    # tag like a marker band
    tw = d.textlength(tag, font=F(B, 46))
    img = marker(img, 62, 140, int(tw)+56, 86); d = ImageDraw.Draw(img)
    d.text((90, 158), tag, font=F(B, 46), fill=DARK)
    d.text((70, 300), main, font=F(B, 66), fill=DARK, spacing=12)
    y = 300 + 2*86
    jitter_line(d, 74, y+30, 900, y+30, (190, 182, 164), 4)
    d.text((70, y+70), sub, font=F(R, 47), fill=DARK, spacing=12)
    img = rotated_text(img, (600, 980), note, F(B, 46), RED, -5)
    d = ImageDraw.Draw(img)
    d.text((70, 1150), "つづく →", font=F(B, 42), fill=GRAY)
    footer(d, 3+i)
    img.save(f"/home/hatch/workspace/agentyell/post-01/slide{3+i}v3.png")

# ---------- SLIDE 6 ----------
img = Image.new("RGB", (W, H), NAVY)
noise = Image.effect_noise((W, H), 8).convert("L")
img = Image.composite(Image.new("RGB", (W, H), (28, 46, 88)), img, noise.point(lambda v: 24 if v > 128 else 0))
d = ImageDraw.Draw(img)
img = tape(img, 60, 60, color=(255, 240, 170)); d = ImageDraw.Draw(img)
d.text((70, 170), "まとめ", font=F(B, 60), fill=YELLOW)
jitter_line(d, 74, 258, 300, 258, YELLOW, 7)
d.text((70, 320), "売る前に、3つの条件を\nチェックするだけ。", font=F(B, 62), fill=WHITE, spacing=12)
checks = ["3年経つ年の年末までの売却か", "昭和56年5月31日以前の建築か", "リフォーム or 解体して売るか"]
y = 560
for c in checks:
    d.text((70, y), "✓", font=F(B, 54), fill=YELLOW)
    d.text((150, y), c, font=F(B, 50), fill=WHITE); y += 96
d.text((70, 880), "＼保存版／ 売るとき見返してね", font=F(B, 44), fill=YELLOW)
d.text((70, 946), "実家を相続した家族にもシェア →", font=F(B, 44), fill=WHITE)
card = Image.new("RGB", (940, 210), (255, 255, 255))
cd = ImageDraw.Draw(card)
cd.text((36, 30), "相続した家の売却は、売る前に相談を", font=F(B, 47), fill=NAVY)
cd.text((36, 108), "合同会社エージェントエール", font=F(B, 40), fill=DARK)
cd.text((36, 158), "兵庫県知事免許(1)第300618号", font=F(R, 34), fill=GRAY)
card = card.rotate(-1, expand=True, resample=Image.BICUBIC, fillcolor=NAVY)
img.paste(card, (56, 1060))
d = ImageDraw.Draw(img)
footer(d, 6, dark=True)
img.save("/home/hatch/workspace/agentyell/post-01/slide6v3.png")
print("done")
