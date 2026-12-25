from PIL import Image, ImageDraw, ImageFont
import os, random
random.seed(64)
B="/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"; R="/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
W,H=1080,1350; NAVY=(22,38,76); WHITE=(255,255,255); YELLOW=(255,213,0); RED=(214,40,32); CREAM=(250,246,236); DARK=(35,33,30); GRAY=(96,92,84); PINK=(232,67,147); PINKBG=(252,231,241)
CUT=Image.open("/home/hatch/workspace/agentyell/instagram/ailekun-build/ailekun-cutout.png"); CW,CH=CUT.size
LOGO="/home/hatch/workspace/agentyell/logo/AGEnt-YeLL-logo-original.png"
def F(p,s): return ImageFont.truetype(p,s)
def paper():
    img=Image.new("RGB",(W,H),CREAM); noise=Image.effect_noise((W,H),9).convert("L")
    return Image.composite(Image.new("RGB",(W,H),(243,238,224)),img,noise.point(lambda v:28 if v>128 else 0))
def owl(img,x,y,w):
    o=CUT.resize((w,int(w*CH/CW)),Image.LANCZOS); b=img.convert("RGBA"); b.alpha_composite(o,(x,y)); return b.convert("RGB")
def footer(d,page,dark=False):
    c=(200,206,220) if dark else (150,142,128)
    d.text((W-64,H-58),f"{page} / 6",font=F(B,32),fill=c,anchor="ra"); d.text((64,H-58),"@agentyell",font=F(B,32),fill=c,anchor="la")
def chip(img,tag,y=140):
    d=ImageDraw.Draw(img); tw=d.textlength(tag,font=F(B,46))
    d.rounded_rectangle([54,y-16,54+tw+56,y+70],radius=16,fill=(255,220,60))
    d.text((82,y),tag,font=F(B,46),fill=DARK); return img
def wrap(d,text,size,limit):
    lines=[]; cur=""
    for ch in text:
        if ch=="\n": lines.append(cur); cur=""; continue
        if d.textlength(cur+ch,font=F(R,size))>limit and cur: lines.append(cur); cur=ch
        else: cur+=ch
    if cur: lines.append(cur)
    return lines

POSTS={
 "d18":{"out":"/home/hatch/workspace/agentyell/instagram/jikka-test-d18",
  "head":["800万円以下の空き家、","仲介手数料は最大33万円","（税込）になる場合も。","契約前に確認したい3つ"],"pill":"手数料で迷う方へ",
  "sub":"通常の計算より高くなる場合があります",
  "check":["特例の対象か、上限はいくらか","契約前に説明と合意があるか","手数料とは別の費用があるか"],
  "note6":"※仲介手数料の額は代金や契約内容により異なり、\n必ず売れる保証ではありません",
  "pages":[
   ("確認 1 / 3","特例の対象か、\n上限はいくらか","売買代金が税抜800万円以下の\n宅地・建物は、通常の計算より\n高くなる場合があります。","現地調査等の費用を含めて、\n依頼者の一方から最大33万円\n（税込）までが上限です。"),
   ("確認 2 / 3","契約前に説明と\n合意があるか","特例を使う場合は、媒介契約を\n結ぶ際に、あらかじめ上限の\n範囲内で報酬額の説明を受け、\n合意することが大切です。","報酬に関する事項は、媒介契約の\n書面でも確認してください。"),
   ("確認 3 / 3","手数料とは別の\n費用があるか","仲介手数料以外に請求できる\nものは、依頼により行う広告の\n料金などに限られます。","請求がある場合は、何の費用か・\n金額・条件を契約前に書面で\n確認してください。")]},
 "d19":{"out":"/home/hatch/workspace/agentyell/instagram/jikka-test-d19",
  "head":["800万円以下の実家・空き家、","仲介手数料は最大33万円","（税込）になる場合も。","契約前に確認したい3つ"],"pill":"手数料で迷う方へ",
  "sub":"通常の計算より高くなる場合があります",
  "check":["特例の対象か、上限はいくらか","契約前に説明と合意があるか","手数料とは別の費用があるか"],
  "note6":"※仲介手数料の額は代金や契約内容により異なり、\n必ず売れる保証ではありません",
  "pages":[
   ("確認 1 / 3","特例の対象か、\n上限はいくらか","売買代金が税抜800万円以下の\n宅地・建物は、通常の計算より\n高くなる場合があります。","現地調査等の費用を含めて、\n依頼者の一方から最大33万円\n（税込）までが上限です。"),
   ("確認 2 / 3","契約前に説明と\n合意があるか","特例を使う場合は、媒介契約を\n結ぶ際に、あらかじめ上限の\n範囲内で報酬額の説明を受け、\n合意することが大切です。","報酬に関する事項は、媒介契約の\n書面でも確認してください。"),
   ("確認 3 / 3","手数料とは別の\n費用があるか","仲介手数料以外に請求できる\nものは、依頼により行う広告の\n料金などに限られます。","請求がある場合は、何の費用か・\n金額・条件を契約前に書面で\n確認してください。")]},
}

def slide1(p,out):
    img=paper(); d=ImageDraw.Draw(img)
    d.rounded_rectangle([28,28,W-28,H-28],radius=36,outline=NAVY,width=4)
    d.text((W/2,118),"A G E n t - Y e L L",font=F(B,44),fill=NAVY,anchor="ma")
    pill=p["pill"]; pw=d.textlength(pill,font=F(B,50)); px=(W-(pw+96))/2
    d.rounded_rectangle([px,208,px+pw+96,300],radius=46,outline=PINK,width=5)
    d.text((W/2,228),pill,font=F(B,50),fill=PINK,anchor="ma")
    # headline SAME size 72 both posts, same 2-line skeleton
    for i,line in enumerate(p["head"]):
        d.text((W/2,330+i*108),line,font=F(B,62),fill=NAVY,anchor="ma")
    d.rounded_rectangle([240,775,840,789],radius=7,fill=YELLOW)
    d.text((W/2,815),p["sub"],font=F(R,46),fill=GRAY,anchor="ma")
    st=Image.new("RGBA",(250,92),(0,0,0,0)); sd=ImageDraw.Draw(st)
    sd.rounded_rectangle([4,4,246,88],radius=20,fill=YELLOW+(255,)); sd.text((125,46),"保存版",font=F(B,52),fill=NAVY,anchor="mm")
    st=st.rotate(-8,expand=True,resample=Image.BICUBIC); b=img.convert("RGBA"); b.alpha_composite(st,(806,875)); img=b.convert("RGB")
    d=ImageDraw.Draw(img); d.text((150,1035),"スワイプして読む →",font=F(R,42),fill=(150,142,128))
    img=owl(img,722,922,272); d=ImageDraw.Draw(img)
    logo=Image.open(LOGO).convert("RGBA"); lw=400; lh=int(logo.height*lw/logo.width); logo=logo.resize((lw,lh))
    img.paste(logo,(56,H-lh-52),logo); d=ImageDraw.Draw(img)
    d.text((W-56,H-52),"@agentyell",font=F(B,38),fill=(120,116,108),anchor="rs")
    img.save(out)

def slide2(p,out):
    img=paper(); img=chip(img,"まず押さえる3点",y=130); d=ImageDraw.Draw(img)
    cards=[("税抜","800万円以下","の宅地・建物"),("最大","33万円（税込）","依頼者の一方から"),("条件","説明と合意","一律ではありません")]
    y=270
    for label,big,sub in cards:
        d.rounded_rectangle([64,y,W-64,y+205],radius=20,fill=WHITE,outline=NAVY,width=3)
        d.rounded_rectangle([96,y+32,96+d.textlength(label,font=F(B,40))+44,y+96],radius=14,fill=PINK)
        d.text((118,y+42),label,font=F(B,40),fill=WHITE)
        d.text((96,y+116),big,font=F(B,76),fill=NAVY)
        d.text((W-96,y+128),sub,font=F(B,42),fill=GRAY,anchor="ra")
        y+=235
    d.text((70,1000),"確認は3つ",font=F(B,52),fill=DARK)
    d.text((70,1075),"①特例の対象か　②説明と合意　③別の費用",font=F(B,44),fill=NAVY)
    img=owl(img,880,1140,140); d=ImageDraw.Draw(img)
    d.text((70,1185),"つづく →",font=F(B,42),fill=GRAY); footer(d,2); img.save(out)

def slide_page(p,idx,out):
    tag,title,body,note=p["pages"][idx]
    o=p.get("page_opts",{}).get(idx,{})
    img=paper(); img=owl(img,716,26,330); img=chip(img,tag,y=150); d=ImageDraw.Draw(img)
    d.multiline_text((70,290),title,font=F(B,64),fill=DARK,spacing=12)
    d.line([74,500,640,500],fill=(190,182,164),width=4)
    d.multiline_text((70,560),body,font=F(R,o.get("body_size",47)),fill=DARK,spacing=o.get("body_spacing",14))
    vis=[("最大 33万円（税込）","一律ではありません"),("説明 → 合意 → 書面","契約の前に、この順番で"),("合計でいくら？","書面で見てから決める")][idx]
    d.rounded_rectangle([64,875,W-64,1040],radius=18,fill=WHITE,outline=NAVY,width=3)
    d.text((W/2,895),vis[0],font=F(B,56),fill=NAVY,anchor="ma")
    d.text((W/2,968),vis[1],font=F(R,40),fill=GRAY,anchor="ma")
    ny=o.get("note_y",1060); nh=o.get("note_h",150)
    d.rounded_rectangle([64,ny,W-64,ny+nh],radius=16,fill=PINKBG)
    d.multiline_text((96,ny+22),note,font=F(R,o.get("note_size",38)),fill=DARK,spacing=o.get("note_spacing",8))
    footer(d,idx+3); img.save(out)

def slide6(p,out):
    img=Image.new("RGB",(W,H),NAVY); img=owl(img,884,4,168); d=ImageDraw.Draw(img)
    d.text((70,170),"まとめ",font=F(B,60),fill=YELLOW); d.line([74,258,300,258],fill=YELLOW,width=7)
    d.text((70,320),"契約前に3つ確認",font=F(B,58),fill=WHITE)
    y=452
    for title in p["check"]:
        d.text((70,y),"✓",font=F(B,54),fill=YELLOW); d.text((150,y),title,font=F(B,50),fill=WHITE); y+=86
    d.text((70,742),"＼保存版／ 家族と一緒に見る材料に",font=F(B,44),fill=YELLOW)
    d.multiline_text((70,808),"友だち追加して「手数料」と送ると、\n上限や無料範囲の説明を返します\n（個別の見積りではありません）",font=F(B,42),fill=WHITE,spacing=8)
    d.text((70,982),"まずは確認からで大丈夫だよ",font=F(B,48),fill=YELLOW)
    d.multiline_text((70,1052),p["note6"],font=F(R,32),fill=(200,206,220),spacing=6)
    card=Image.new("RGB",(940,150),WHITE); cd=ImageDraw.Draw(card)
    cd.text((36,22),"合同会社エージェントエール",font=F(B,38),fill=NAVY)
    cd.text((36,82),"宅地建物取引業 兵庫県知事免許（1）第300618号",font=F(B,34),fill=GRAY)
    img.paste(card,(56,1160)); d=ImageDraw.Draw(img); footer(d,6,dark=True); img.save(out)

for key,p in POSTS.items():
    random.seed(64)
    os.makedirs(p["out"],exist_ok=True)
    slide1(p,f"{p['out']}/slide-01.png"); slide2(p,f"{p['out']}/slide-02.png")
    for i in range(3): slide_page(p,i,f"{p['out']}/slide-{i+3:02d}.png")
    slide6(p,f"{p['out']}/slide-06.png")
    Image.open(f"{p['out']}/slide-01.png").convert("RGB").save(f"{p['out']}/cover.jpg",quality=92)
    imgs=[Image.open(f"{p['out']}/slide-{i:02d}.png") for i in range(1,7)]
    sheet=Image.new("RGB",(1080,900),WHITE)
    for i,im in enumerate(imgs): sheet.paste(im.resize((360,450)),((i%3)*360,(i//3)*450))
    sheet.save(f"{p['out']}/contact-sheet.png"); print(key,"done")
