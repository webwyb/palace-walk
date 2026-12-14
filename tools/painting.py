"""Ornamental architectural painting atlas and ink title. Drawn with simple
paths in local coordinates so the gilding remains sharp near the eaves."""
from PIL import Image,ImageDraw,ImageFont,ImageChops,ImageFilter
import math,random,os
from pathlib import Path
import numpy as np
from math import sin,cos,pi
out=Path(__file__).resolve().parents[1]/'assets'
font_path=os.environ.get('BRUSH_FONT',str(out.parent/'references'/'MaShanZheng-Regular.ttf'))
random.seed(112)
art=Image.new('RGB',(2048,2048),'#37322b')
S=2
gold='#f3c266'; brass='#b7883b'; light='#ffe7a0'; black='#2b2017'; deep='#121e2c'; blue='#154072'; teal='#126358'; jade='#4aaf90'; water='#7eb4c1'; vermilion='#a22c16'; red='#8d291e'
def tile(w,h,c=deep):
    global im,d,W,H
    W,H=w,h
    im=Image.new('RGB',(w*S,h*S),c)
    d=ImageDraw.Draw(im)
def bake(x,y): art.paste(im.resize((W,H),Image.Resampling.LANCZOS),(x,y))
def line(points,fill,width=1):
    d.line([(round(x*S),round(y*S)) for x,y in points],fill=fill,width=max(1,round(width*S)),joint='curve')
def box(x,y,w,h,fill=None,stroke=None,b=1):
    d.rectangle((x*S,y*S,(x+w)*S,(y+h)*S),fill,stroke,width=round(b*S))
def oval(x,y,r,fill,stroke=None,b=1,ry=None):
    if ry==None:ry=r
    d.ellipse(((x-r)*S,(y-ry)*S,(x+r)*S,(y+ry)*S),fill,stroke,width=round(b*S))
def poly(points,fill,stroke=None,b=1):
    d.polygon([(x*S,y*S) for x,y in points],fill)
    if stroke: line(points+[points[0]],stroke,b)
def spiral(x,y,r,direction=1,angle=0,col=light,lw=2,k=.75):
    pts=[]
    for i in range(63):
        a=angle+i*.152
        pts.append((x+r*direction*(1-i/72)*cos(a),y+k*r*(1-i/72)*sin(a)))
    line(pts,col,lw)
def thick(points,width,colors):
    for i,c in enumerate(colors):
        line(points,c,width*(len(colors)-i)/len(colors))
def ruyi(x,y,r,sign=1,color=gold):
    for a,b,n,dir in [(-.68,.16,.51,-1),(.68,.16,.51,1),(0,-.25,.78,1)]:
        spiral(x+a*r,y+b*r*sign,n*r,dir,sign*1.63,color,.085*r)
    line([(x-r*.5,y+r*.4*sign),(x,y+r*.8*sign),(x+r*.5,y+r*.4*sign)],color,.08*r)
def lotus(x,y,r,n,col,base=blue):
    oval(x,y,r,base,col,1)
    for i in range(n):
        a=2*pi*i/n
        poly([(x+v*r*cos(a+b),y+v*r*sin(a+b))for v,b in [(.2,0),(.62,-1.96/n),(.95,0),(.62,1.96/n)]],col)
    oval(x,y,r*.32,brass,light,1.4)
def dragon(x,y,scale,sgn=1,stone=False):
    dark,metal,pale,glint=(('#787064','#c3b9a2','#f6ebd9','#fffced') if stone else ('#704323',brass,gold,light))
    def p(a,b):return(x+a*scale*sgn,y+b*scale)
    pt=[p(i,-28*sin(i*.06)-.1*i) for i in range(-95,76,2)]
    thick(pt,21*scale,[dark,metal,pale])
    for i,q in enumerate(pt[:-1]):
        if i%2==0:
            a,b=q
            oval(a,b,scale*(4 if i>3 else 2),pale,dark,scale*.93)
            line([(a,b-scale*8),(a-scale*6*sgn,b-16*scale),(a+scale*3,b-scale*6)],metal,scale*2)
    for i in [13,60]:
        a,b=pt[i]
        for s in [-1,1]:
            end=(a+sgn*scale*15,b+s*scale*25)
            thick([(a,b),(a+sgn*scale*9,b+s*scale*16),(a+sgn*scale*20,b+s*scale*14),end],7*scale,[dark,pale])
            for t in range(-2,3):
                line([end,(end[0]+scale*t*5,end[1]+scale*s*6),(end[0]+scale*t*7-4,end[1]+scale*s*9)],pale,scale*1.9)
    for j in range(10):
        line([p(70,13),p(45-j,7*j-24),p(57-3*j,6*j-25)],pale,scale*3)
    for m in (-1,1):
        thick([p(73,5),p(49,-22+m*5),p(30,-29+m*7),p(17,-49+m*8)],5*scale,[dark,pale])
        line([p(34,-26+m*8),p(33,-41+m*8)],glint,2*scale)
    oval(*p(72,10),14*scale,metal,dark,1.7*scale)
    oval(*p(85,10),13*scale,pale,dark,1.4*scale,scale*7)
    oval(*p(77,4),5*scale,glint,dark,scale*1.7)
    oval(*p(78,3),1.9*scale,black)
    thick([p(67,9),p(78,18),p(93,20),p(99,16)],5*scale,[dark,pale])
    line([p(93,8),p(109,-3),p(113,-13),p(103,-20),p(96,-15),p(105,-12)],glint,scale*1.9)
def gilded_dragon(x,y,w,h,side,turn=0):
    # A small raised relief used as a gold-leaf cutout. Lift the edges
    # towards the sun for the highlights of the raised powder lines.
    from relief import Panel
    p=Panel(484,450,921)
    p.dragon(236,216,1.08,-side,turn*side)
    field=p.z
    mask=field.point(lambda z:max(0,min(255,(z-25)*12)))
    bounds=mask.getbbox()
    target=round(w*S),round(h*S)
    mask=mask.crop(bounds).resize(target,Image.Resampling.LANCZOS)
    high=field.crop(bounds).resize(target,Image.Resampling.LANCZOS)
    raw=np.array(high).astype(np.float32)
    rim=(np.roll(raw,1,1)-np.roll(raw,-1,1))*.38+(np.roll(raw,1,0)-np.roll(raw,-1,0))*.425
    glitter=np.clip(.53+(raw-121)*.0076+rim*.008,0,1.04)
    base=np.array([103,54,24]);tip=np.array([255,232,146])
    rgb=np.clip(base+(tip-base)*glitter[:,:,None],0,255).astype('uint8')
    px,py=round((x-w/2)*S),round((y-h/2)*S)
    im.paste('#201914',(px+2,py+4,px+2+target[0],py+4+target[1]),mask.filter(ImageFilter.MaxFilter(5)))
    im.paste('#edbd60',(px,py,px+target[0],py+target[1]),mask.filter(ImageFilter.MaxFilter(5)))
    im.paste(Image.fromarray(rgb),(px,py),mask)
def beam(v):
    cloth='#1e514b' if v else '#153259'
    panel='#192d48' if v else '#22534f'
    tile(1024,256,cloth)
    jade='#4b8c76'; ink='#121e2c'
    for n in range(12):
        for k in range(43):
            poly([(k*24,n*24),(k*24+12,n*24+12),(k*24+24,n*24),(k*24+12,n*24-12)],None,'#315961',.7)
            oval(k*24+12,n*24,3,ink)
            oval(k*24+12,n*24,1.28,'#639288')
    for s in [-1,1]:
        ty=lambda y:128+y*s
        for t,w,c in [(124,9,red),(117,4,brass),(108,10,deep),(102,2,light),(97,4,jade),(93,4,deep),(85,6,blue),(79,2,brass)]:
            line([(0,ty(t)),(1024,ty(t))],c,w)
        for k in range(42):ruyi(k*25+12,ty(109),6.8,s,light)
    for side in [-1,1]:
        tx=lambda x:512+x*side
        pts=[(tx(a),b)for a,b in [(247,40),(414,40),(414,216),(247,216),(215,194),(226,170),(196,128),(226,86),(215,64)]]
        poly(pts,panel,deep,13)
        line(pts+[pts[0]],gold,4)
        for sign in [-1,1]:
            pts=[(tx(332),128+sign*78),(tx(253),128+sign*78),(tx(233),128+sign*64),(tx(243),128+sign*42),(tx(223),128+sign*19),(tx(237),128+sign*9)]
            thick(pts,6,[brass,light])
            spiral(tx(233),128+sign*19,12,side*sign,.87,light,2,1.19)
            for x in range(252,408,28): ruyi(tx(x),128+sign*69,10,-sign,water)
        for x in (413,427,496,507):
            line([(tx(x),40),(tx(x),217)],gold if x%2 else ink,4)
        # Interlocking cloud scrolls in the framing bands and a gilded boss.
        for s in [-1,1]:
            for a in range(3):
                spiral(tx(462+(-1)**a*10),128+s*(53+a*12),14,side,s*1.204,jade,2)
            line([(tx(199),128+78*s),(tx(0),128+78*s)],brass,3)
            for a in range(7):
                ruyi(tx(33+a*25),128+63*s,11.45,s,jade if a%2 else brass)
        for r,c in [(31,ink),(27,brass),(24,deep),(21,jade),(18,deep),(15,brass),(13,light)]:
            oval(tx(462),128,r,c)
        oval(tx(465),125,9,gold);oval(tx(466),123,4,light)
        gilded_dragon(tx(316),128,134,115,side,1.451)
        if v:
            # One tier alternates gilded fretwork and a quieter floret.
            for s in (-1,1):
                for i in range(4):
                    spiral(tx(46+42*i),128+s*28,22,side*s,.6,'#a38551',2)
            gilded_dragon(tx(112),128,156,111,side,-.206)
        else:
            gilded_dragon(tx(109),129,171,126,side,.016)
    lotus(512,128,20,12,light,red)
    bake(1024*v,0)
def door(v):
    tile(512,768,'#591e18')
    box(1,1,510,766,None,'#2c1715',8)
    for i in range(4):
        x=i*128
        box(x+4,3,121,760,red,'#4e1510',4)
        for j,y in enumerate((16,562,636)):
            h=[78,61,110][j]
            box(x+12,y,104,h,'#78251a',black,3)
            box(x+16,y+5,96,h-10,None,'#c55626',3)
            box(x+20,y+9,88,h-18,None,brass,2)
            for dx in (29,99):
                for dy in (18,h-18):oval(x+dx,y+dy,2.25,gold)
            if j==1:ruyi(x+64,y+h*.54,19,1,brass)
            else:lotus(x+64,y+h*.5,19+7*j,8,brass if j==0 else '#a54c26',red)
        box(x+12,102,104,448,'#ccb78e' if v else '#241a18','#3b1411',6)
        for row in range(23):
            y=116+19*row
            line([(x+14,y),(x+114,y)],'#772c17',2.45)
            for col in range(4):
                t=x+26+col*25.4
                for shift in (-1,1):
                    line([(t-12,y-shift*9.5),(t+12,y+shift*9.5)],'#9e4929',3.3)
                    line([(t-12,y-shift*9.5+1),(t+12,y+shift*9.5+1)],'#5a1f12',1.45)
                oval(t,y,2.3,light if not v else brass)
        box(x+11,102,106,451,None,'#d56033',2)
        if i in (1,2):
            a=245 if i==1 else 267
            for y in (463,495,535):oval(a,y,5.6,brass,light,1.4)
            oval(a,510,7,None,gold,2.1,14)
    bake(512*v,256)
def gate():
    tile(512,768,'#8a2119')
    for s in range(2):
        t=s*256
        box(t+1,0,254,768,None,'#441610',9)
        box(t+9,8,238,753,None,'#b0381e',3)
        for i in range(9):
            for j in range(9):
                x=t+26+25.35*i;y=52+82*j
                oval(x+2,y+5,7,'#411410');oval(x,y,7,brass,black,1.5)
                oval(x-2,y-2,4,gold);oval(x-3,y-3,1.8,light)
        x=212+88*s
        oval(x,423,25,black,brass,3)
        lotus(x,423,23,10,brass)
        oval(x,453,20,None,'#381414',6,25)
        oval(x,451,20,None,gold,3,25)
    bake(1024,256)
def marble():
    tile(512,768,'#b4ab96')
    for i in range(166):ruyi(random.uniform(18,499),random.uniform(9,752),random.uniform(6,28),random.choice((-1,1)),'#eadfc5')
    for n in range(5):dragon(252,100+n*140,1.52,(-1)**n,True)
    for k in range(2):
        x0=20+472*k
        for x,w,c in [(0,40,'#8f8573'),(-1,37,'#e3dbc6'),(0,30,'#afa28f')]:
            line([(x+x0,0),(x+x0,768)],c,w)
        for i in range(25):spiral(x0,i*31,14,1,0,'#e5dfcd',3,1)
    bake(1536,256)
    tile(1024,256,'#bcb39e')
    for j in range(2):
        x=j*512
        for i in range(4):
            box(x+3+i*8,4+i*8,505-i*16,248-i*16,None,['#797264','#d7d0bc','#9e9688','#e6e3d1'][i],8)
        for k in range(17):
            t=x+52+k*25
            ruyi(t,61,12,1,'#eee4ca');ruyi(t,195,12,-1,'#eee4ca')
        for sign in (-1,1):
            dragon(x+256+sign*116,117,.85,-sign,True)
        lotus(x+256,128,28,8,'#ebe2cc','#9a9489')
    bake(0,1024)
    tile(1024,128,'#9b5722')
    for y,c in [(0,'#63321d'),(116,'#eebb54')]:box(0,y,1024,14,c)
    for i in range(8):
        x=i*128+48
        oval(x,63,52,'#955926','#4c2811',5)
        oval(x,60,48,'#d5892e','#ffd475',4)
        lotus(x,60,38,12,'#ffc450','#b57a2f')
        poly([(x+44,100),(x+86,100),(x+65,127)],'#dfa342',brass,3)
    bake(1024,1024)
    tile(1024,128,'#bc7928')
    for j in range(3):
        box(0,1+7*j,1024,126-j*14,None,[black,'#ffcb71','#955322'][j],5)
    for j in range(4):
        dragon(128+j*256,55,.89,(-1)**j)
        lotus(256*j,64,18,8,gold,brass)
    bake(1024,1152)
names='太和殿 中和殿 保和殿 太和门 午门 乾清门 乾清宫 交泰殿 坤宁宫 神武门 钦安殿 养心殿 体仁阁 弘义阁 文华殿 武英殿'.split()
def sign(n,name,path=font_path,index=0):
    tile(128,512,'#916121')
    for i,c in enumerate([black,light,brass,gold,'#714327',brass,black,'#192e60']):
        box(i*3,i*4,127-i*6,511-i*8,None if i!=7 else c,c,5)
    for x,s in [(11,1),(117,-1)]:
        for i in range(22):spiral(x,23*i+14,9,s,.4,light,1.9,1.2)
    for y in (14,497):
        for i in range(5):ruyi(i*23+17,y,10,1,light)
    fnt=ImageFont.truetype(path,91*S,index=index)
    for j,a in enumerate(name):
        y=248+(j-(len(name)-1)/2)*139
        mark=Image.new('L',(128*S,124*S))
        ImageDraw.Draw(mark).text((64*S,61*S),a,font=fnt,anchor='mm',fill=255)
        mark=mark.resize((86*S,173*S),Image.Resampling.LANCZOS)
        for col,m in [(black,2),(gold,0),(light,-.5)]:
            im.paste(col,(int((21+m)*S),int((y-86+m)*S),int((21+m)*S)+86*S,int((y-86+m)*S)+173*S),mark)
    bake(128*n,1280)
def titular():
    mask=Image.new('L',(470,270))
    brush=ImageDraw.Draw(mask)
    fnt=ImageFont.truetype(font_path,235)
    for i,t in enumerate('故宫'):
        brush.text((122+218*i,132),t,fill=255,font=fnt,anchor='mm')
    m=mask.crop(mask.getbbox())
    log=Image.new('RGBA',m.size,'white')
    log.putalpha(m);log.save(out/'title.png')
    small=Image.new('L',(128,240))
    little=ImageDraw.Draw(small)
    for k,t in enumerate('云游'):
        little.text((64,62+k*110),t,font=ImageFont.truetype(font_path,116),anchor='mm',fill=255)
    m=small.crop(small.getbbox())
    signet=Image.new('RGBA',m.size,'#fff6db');signet.putalpha(m);signet.save(out/'seal.png')
    tile(2048,256,'#142d54')
    for i,name in enumerate(['乾清宫','太和门','天一门','故宫博物院']):
        for k,c in enumerate([black,gold,brass,light,brass]):
            box(i*512+k*6,k*6,511-k*12,255-k*12,None,c,6)
        for x in range(11):
            for y in [13,243]:ruyi(i*512+36+x*44,y,14,1,light)
        if i==3:
            box(1536,0,512,256,'#ded1ba',stroke='#735745',b=10)
        d.text(((256+i*512)*S,124*S),name,font=ImageFont.truetype(font_path,(94 if i==3 else 126)*S),fill='#261d18' if i==3 else '#ffdc7f',anchor='mm',stroke_width=S,stroke_fill=black if i==3 else brass)
    bake(0,1792)
if __name__=='__main__':
    beam(0);beam(1);door(0);door(1);gate();marble()
    for n,name in enumerate(names):sign(n,name)
    titular()
    art.save(out/'paint.webp',quality=96,method=6)
