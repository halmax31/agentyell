from PIL import Image, ImageDraw, ImageFont

B = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
R = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
W, H = 1080, 1350
NAVY = (24, 42, 84); WHITE = (255,255,255); YELLOW = (255, 209, 26)
LIGHT = (240, 243, 249); DARK = (30, 30, 30); GRAY = (90, 98, 115)

def F(path, size): return ImageFont.truetype(path, size)
def wrap(draw, text, font, maxw):
    lines, cur = [], ""
    for ch in text:
        if ch == "\n":
            lines.append(cur); cur = ""; continue
        t = cur + ch
        if draw.textlength(t, font=font) <= maxw: cur = t
        else: lines.append(cur); cur = ch
    if cur: lines.append(cur)
    return lines
def text(draw, xy, s, font, fill, anchor="la", lh=1.25, maxw=None):
    x, y = xy
    lines = wrap(draw, s, font, maxw) if maxw else s.split("\n")
    for ln in lines:
        draw.text((x, y), ln, font=font, fill=fill, anchor=anchor)
        y += int(font.size * lh)
    return y

def base(page, total=6, dark=True):
    img = Image.new("RGB", (W, H), NAVY if dark else LIGHT)
    d = ImageDraw.Draw(img)
    d.text((W-70, H-64), f"{page} / {total}", font=F(B, 34), fill=(170,182,205) if dark else GRAY, anchor="ra")
    d.text((70, H-64), "エージェントエール｜空き家・相続の家売却", font=F(B, 30), fill=(170,182,205) if dark else GRAY, anchor="la")
    return img, d

def band(d, y, s, fill=YELLOW, txt=NAVY, size=44):
    f = F(B, size); w = d.textlength(s, font=f)
    d.rounded_rectangle([70, y, 70+w+56, y+84], 12, fill=fill)
    d.text((70+28, y+42), s, font=f, fill=txt, anchor="lm")
    return y+84

# 1 cover
img, d = base(1)
band(d, 150, "相続した実家の売却")
y = text(d, (70, 330), "実家を売ったら", F(B, 96), WHITE)
y = text(d, (70, y+10), "税金400万円!?", F(B, 118), YELLOW)
y = text(d, (70, y+46), "でも「相続空き家の特例」を\n使えば 0円 になるケースも。", F(B, 56), WHITE, lh=1.35)
d.line([70, 1010, 1010, 1010], fill=(120,140,180), width=3)
text(d, (70, 1050), "知らずに売ると損する制度、\n条件は3つだけ → スワイプ", F(R, 44), (205,214,232), lh=1.4)
img.save("/home/hatch/workspace/agentyell/post-01/slide1.png")

# 2 what is it
img, d = base(2, dark=False)
band(d, 130, "その特例とは？", fill=NAVY, txt=WHITE)
y = text(d, (70, 300), "正式名称は\n「被相続人の居住用財産\n（空き家）特例」", F(B, 62), DARK, lh=1.3)
y = text(d, (70, y+50), "相続した空き家を売ったとき、\n譲渡所得から", F(R, 48), DARK, lh=1.4)
y = text(d, (70, y+16), "最大3,000万円", F(B, 96), (178, 34, 34))
y = text(d, (70, y+8), "を控除できる制度です。", F(R, 48), DARK)
text(d, (70, 1090), "モデルケース：2,100万円で売却\n→ 譲渡税 約400万円 → 0円", F(B, 44), NAVY, lh=1.4)
img.save("/home/hatch/workspace/agentyell/post-01/slide2.png")

conds = [
    ("条件①", "期限", "相続から3年経つ年の\n年末までに売る", "相続したのが2023年なら\n2026年12月31日まで。\n過ぎると特例は使えません。"),
    ("条件②", "建物の古さ", "昭和56年5月31日以前に\n建てられた家", "それ以降の建築は対象外。\nマンションも対象外です。"),
    ("条件③", "売り方", "耐震リフォームするか、\n解体してから売る", "古い家をそのまま売ると\n対象外。売る前の工事か\n解体が条件になります。"),
]
for i, (tag, head, main, sub) in enumerate(conds):
    img, d = base(3+i, dark=False)
    band(d, 130, tag, fill=NAVY, txt=WHITE)
    y = text(d, (70, 290), head, F(B, 54), GRAY)
    y = text(d, (70, y+24), main, F(B, 68), DARK, lh=1.32)
    d.line([70, y+36, 1010, y+36], fill=(190,198,214), width=3)
    text(d, (70, y+70), sub, F(R, 47), DARK, lh=1.45)
    img.save(f"/home/hatch/workspace/agentyell/post-01/slide{3+i}.png")

# 6 summary + CTA
img, d = base(6)
band(d, 140, "まとめ")
y = text(d, (70, 310), "売る前に、3つの条件を\nチェックするだけ。", F(B, 64), WHITE, lh=1.35)
y = text(d, (70, y+54), "✅ 3年経つ年の年末までの売却か\n✅ 昭和56年5月31日以前の建築か\n✅ リフォーム or 解体して売るか", F(B, 50), WHITE, lh=1.6)
d.rounded_rectangle([70, 1010, 1010, 1210], 16, fill=WHITE)
text(d, (98, 1042), "相続した家の売却は、売る前に相談を", F(B, 46), NAVY)
text(d, (98, 1116), "合同会社エージェントエール\n兵庫県知事免許(1)第300618号", F(R, 36), GRAY, lh=1.35)
img.save("/home/hatch/workspace/agentyell/post-01/slide6.png")
print("done")
