"""Small atlas for the reliefs, court furnishings and lettering of Taihe Hall."""
import os
from pathlib import Path
from math import sin,cos,pi
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import painting as p
from painting import tile,box,line,oval,dragon,lotus,ruyi,spiral,poly,thick,S
import numpy as np
font=os.environ.get('INSCRIPTION_FONT','/System/Library/Fonts/Supplemental/Songti.ttc')
font_index=int(os.environ.get('INSCRIPTION_INDEX','2' if 'Songti.ttc' in font else '0'))
p.art=Image.new('RGB',(2048,3072),'#aa762e')
def relief(x,y,strength=1):
    raw=p.im.resize((p.W,p.H),Image.Resampling.LANCZOS)
    r=np.asarray(raw.convert('L').filter(ImageFilter.GaussianBlur(1.09)),dtype='float32')
    k=(np.roll(r,2,axis=0)-np.roll(r,-2,axis=0))*.56+(np.roll(r,1,axis=1)-np.roll(r,-1,axis=1))*.44
    n=np.random.default_rng(411).normal(0,5,r.shape)
    out=np.asarray(raw).astype('float32')+(k*strength+n)[:,:,None]
    p.art.paste(Image.fromarray(np.uint8(np.clip(out,0,255))),(x,y))
def graph(t,x,y,size,stretch=1,face="#201913",edge="#f2bf6a"):
    # Rasterized as part of the panel. No font files are needed by the viewer.
    f=ImageFont.truetype(font,size*S,index=font_index)
    glyph=Image.new('L',(round(size*1.35*S),round(size*1.45*S)))
    ImageDraw.Draw(glyph).text((glyph.width/2,glyph.height/2),t,fill=255,font=f,anchor='mm')
    glyph=glyph.crop(glyph.getbbox())
    glyph=glyph.resize((round(glyph.width*stretch),glyph.height),Image.Resampling.LANCZOS)
    a=int(x*S-glyph.width/2);b=int(y*S-glyph.height/2)
    p.im.paste(edge,(a+2,b+3),glyph)
    p.im.paste(face,(a,b),glyph)
def frame(w,h,s):
    for i,c in enumerate(['#431d10','#91541f','#c38e44','#5a2a19','#95291b','#a04a23','#5c2a15','#d39842']):
        box(i*s,i*s,w-i*s*2-1,h-i*s*2-1,None,c,s+1)
tile(768,320,'#e1a34b')
frame(768,320,4)
for i,t in enumerate('猷綏極建'):graph(t,145+160*i,163,155)
box(371,48,26,29,'#992d15')
for i in range(4):spiral(375+14*(i%2),56+14*(i//2),5,1,.48,'#ecb96a',1.8,1.08)
relief(0,0,.29)
for i,name in enumerate(['天心佑夫一德永言保之遹求厥寧','帝命式于九圍茲惟艱哉奈何弗敬']):
    tile(128,1024,'#e0a34d');frame(128,1024,2.4)
    for k,t in enumerate(name):graph(t,64,76+k*67.23,63,1.1)
    relief(768+i*128,0,.32)

# Painted gold and raised cloud scrolls. A sinuous dragon wraps the shaft.
tile(256,704,'#b07531')
for m in range(24):
    for j in range(6):
        x=j*43+(m%2)*18;y=19+m*30
        ruyi(x,y,16,(-1)**m,'#dd9e43')
        spiral(x,y,11,(-1)**j,.13,'#6a3915',1.38)
for m in range(2):
    centre=186+m*349
    for a in range(-1,2):
        pts=[(x+256*a,centre+97*sin(x*pi/128+.42)) for x in range(-3,260,2)]
        thick(pts,37,['#70471b','#e2a04b','#86521e','#c28a41'])
        for j in range(1,len(pts)-1,4):
            x,y=pts[j]
            for k in (-1,0,1):oval(x+k*7,y,5,'#c28736','#74471d',1.55)
            poly([(x+12,y),(x+31,y-14),(x+21,y+9)],'#df9d46','#6e4414',1.3)
    for k in (0,1):dragon(128,centre+(-1)**k*57,.98,(-1)**k)
for j in range(3):
    p.gilded_dragon(126,122+230*j,232,218,(-1)**j,1.29)
relief(0,320,.83)

# Golden folding screen. Each height variation has an uninterrupted field
# of raised sea, mountains, pearl, clouds and dragons. Preserve the carving
# depth in the tonal variations for the grazing reflections of the hall.
from relief import Panel
for m in range(2):
    carving=Panel(128,704,1211+m)
    for j in range(79):
        x=carving.r(0,128)
        y=carving.r(15,632)
        carving.cloud(x,y,carving.r(.148,.357),(-1)**j,carving.r(-.6,.6))
    carving.sea(602)
    curves=[(64,85,.313,1,.31),(63,212,.405,-1,-1.27),(65,381,.397,1,-1.32),(64,556,.321,-1,.292)] if m else [(62,117,.376,-1,1.28),(68,315,.441,1,-1.311),(64,521,.431,-1,.972)]
    for x,y,s,t,a in curves:carving.dragon(x,y,s,t,a)
    for x,y in ([(49,144),(78,301),(56,463)] if m else [(69,221),(74,422)]):
        carving.pearl(x,y,7.8)
    rr=np.asarray(carving.z,dtype=np.float32)
    height=np.clip((rr-27)/196,0,1.13)
    shade=(height*.771+.18)+(np.roll(height,2,axis=0)-np.roll(height,-2,axis=0))*.76+(np.roll(height,2,axis=1)-np.roll(height,-2,axis=1))*.619
    raw=np.array([86,34,11])+shade[:,:,None]*np.array([174,157,92])
    p.im=Image.fromarray(np.uint8(np.clip(raw,0,255)))
    p.W,p.H=128,704
    p.d=ImageDraw.Draw(p.im)
    for j,c in enumerate(['#c28337','#ab571e','#6a3a16','#e0a652','#593115','#b16c27']):
        box(j,j,127-2*j,703-2*j,None,c,.983)
    relief(256+m*128,320,.47)
tile(256,256,'#123031')
for w in range(0,17,4):box(w,w,255-2*w,255-2*w,None,['#431507','#a77231','#384340','#477866','#bc9948'][w//4],4)
for i in range(16):
    x,y=128+93*cos(pi*i/8),128+93*sin(pi*i/8)
    lotus(x,y,13,8,'#c69145','#203137')
# Coiled gilt dragon and lotus, seen looking upwards between ceiling ties.
lotus(128,128,84,20,'#bd8a43','#182f4a')
oval(128,128,72,'#183d42','#ba8f49',4)
oval(128,128,65,'#143543','#be9b4c',1)
for ang in range(10):
    t=pi*ang/5
    spiral(128+57*cos(t),128+57*sin(t),6,(-1)**ang,-t,'#b88d47',1.22)
p.gilded_dragon(128,128,112,113,1,.344)
for i in range(4):
    x,y=128+(-1)**i*81,128+(-1)**(i//2)*81
    ruyi(x,y,19,1,'#e3bd78')
relief(512,320,.41)

tile(256,192,'#b59971')
for i in range(172):
    spiral((53*i)%275-11,39*i%205-6,9+i%8,(-1)**i,0,'#eace92',1.67)
p.gilded_dragon(129,93,191,173,1,-1.27)
relief(512,576,1.12)
tile(256,256,'#286379')
for i in range(5):
    for j in range(6):lotus(24+j*44,18+i*54,16,8,'#d7ab60','#412318')
for y in [13,125,240]:box(0,y-3,256,7,'#d69f47','#5e2a13',1.32)
relief(512,768,.56)
# Glazed crane medallion and auspicious cloud scrolls of the screen
# walls. A five-colour relief, inset between the two painted stringers.
tile(512,384,'#9b3520')
for s in (-1,1):
    for k in (-1,1):
        for j in range(8):
            x=256+s*(153+(j*19)%72);y=192+k*(88+(j*32)%66)
            ruyi(x,y,18,1,'#c28733')
        thick([(256+s*(231-min(i,70)),192+k*(96+min(i*1.5,72))) for i in range(69)],10,['#602e14','#c78436','#7d481e'])
for i,c in enumerate(['#431e16','#8b531e','#e3ad52','#844413','#c0973d','#cb8d2b','#64331b','#1c655c']):
    pts=[]
    for j in range(172):
        a=pi*j/86;w=1+.096*cos(4*a)
        pts.append((256+(172-i*3.18)*w*cos(a),192+(148-i*3.18)*w*sin(a)))
    poly(pts,c)
for j in range(137):
    a=j*2.4;r=112*(j/138)**.5
    x=256+1.23*r*cos(a);y=192+r*sin(a)
    spiral(x,y,6+(j*37)%11,(-1)**j,.21,'#2a8579',2,1.08)
for x,y,t in [(180,113,24),(235,100,14),(357,214,21),(296,257,19),(181,231,20),(258,276,12)]:
    ruyi(x,y,t,-1,'#e1bd6c')
# A crane in flight, with splayed dark primary feathers, long legs,
# an S-curved neck and a vermilion crown.
for dy in [-3,4]:
    thick([(224,208),(174,219+dy),(136,208+dy*1.7)],5,['#412519','#f2ca78'])
    for j in range(3):line([(136,208+dy*1.7),(120,208+dy*1.7+j*3-3)],'#d6a245',2)
for sign in [-1,1]:
    for j in range(14):
        s=j/13
        pts=[(242+31*s,187),(229+70*s,189+sign*38),(151+117*s,191+sign*(50+41*sin(s*pi*.82)))]
        thick(pts,18,['#55311b','#be8336','#eec464'])
        thick(pts[1:],7,['#47351e','#1c4841','#d1ac4c'])
oval(249,194,41,'#f7dca1','#b57427',4,19)
for j in range(12):line([(248,193),(188+j*4,207-j*2)],'#cf9133',2.4)
neck=[(271,191),(292,188),(297,181),(296,164),(285,151),(284,140),(292,131),(310,127)]
thick(neck,16,['#704622','#d7a344','#f2d896'])
oval(314,126,14,'#dcac57','#5c321a',3,10)
oval(312,118,9,'#b52e16',ry=5)
oval(319,125,2.4,'#1b211a')
poly([(324,125),(365,135),(323,130)],'#edbd60','#79491f',1.8)
relief(1024,0,1.21)

tile(512,192,'#286447')
for y in range(-1,6):
    for x in range(-1,10):
        X=x*64+(y%2)*32;Y=y*38.4
        poly([(X+37*cos(i*pi/3+pi/6),Y+25.6*sin(i*pi/3+pi/6)) for i in range(6)],None,'#794716',5)
        poly([(X+37*cos(i*pi/3+pi/6),Y+25.6*sin(i*pi/3+pi/6)) for i in range(6)],None,'#ffc752',2.4)
        lotus(X,Y,14,6,'#cb9635','#124430')
relief(1024,384,.71)
tile(512,448,'#28342e')
for y in range(-1,11):
    for x in range(-1,12):
        X=x*48+(y%2)*24;Y=y*41.569
        for a,b in [(24,41.569),(-24,41.569),(48,0)]:thick([(X,Y),(X+a,Y+b)],5,['#672018','#cc4723','#eb8342'])
        lotus(X,Y,6.6,6,'#eda748','#42180d')
for x in [9,168,343,503]:
    line([(x,0),(x,448)],'#c43818',17)
    line([(x+7,0),(x+7,448)],'#df803a',2)
for y in [4,443]:box(0,y-7,512,16,'#a22514')
relief(1024,576,.87)
# Four additional panels for the side courts. Keep joints between glazed
# blocks in world space so the masonry does not follow the cloud scrolls.
tile(512,384,'#378895')
# Rising tendrils and large, lobed clouds in low blue-green relief.
for j in range(47):
    x=11*j
    pts=[(x+10*sin(t*.077+j*.271)+4*sin(t*.104+j),t) for t in range(236,-1,-3)]
    thick(pts,6,['#237886','#4f9ea1','#64abac'])
for i in range(3):
    for j in range(5):
        x=j*129+(i%2)*62+11*sin(j*9+i*12);y=36+i*76+15*cos(j*22-i*3)
        for k in (0,1):
            t=1 if (i+j)%2 else -1
            pts=[(x-t*(38+a),y+k*5+23*sin(a/28)*(.1+a/90)) for a in range(58)]
            thick(pts,10-k*3,['#1d6572','#539899','#68adac'])
        for u,v,r in [(-23,3,14),(20,1,16),(-7,-8,24),(1,9,14)]:
            oval(x+u,y+v,r,'#60a6a7','#1b6979',3,r*.75)
            spiral(x+u,y+v,r*.94,(-1)**i,.8,'#287684',1.9)
            spiral(x+u,y+v+2,r*.89,(-1)**i,.8,'#7ebbbb',1.165)
# Overlapping bands of green waves, outlined in cream.
for row in range(3):
    for i in range(-1,5):
        x=(i+.5*(row%2))*128;y=263+row*56
        for h in range(14):
            pts=[(x+j*2-58,y-36+h*3.4-18*sin(pi*j/64)) for j in range(65)]
            poly(pts+[(x+70,396),(x-58,396)],'#367a57')
            line(pts,['#d5c595','#416f51','#3d8c68','#32694f'][min(3,h) if h<3 else 2+h%2],6.2 if h==0 else 2.77)
        thick([(x-48,y-8),(x-25,y-17),(x-13,y-35),(x-5,y-42)],8,['#315647','#d8c89f'])
        spiral(x,y-42,14,1,1.7,'#e1d4b8',4.16,1.02)
        oval(x,y-42,3,'#e6d6b1')
relief(1536,0,1.23)
for i,name in enumerate(['文渊阁','皇极殿','宁寿宫','皇极门','宁寿门','畅音阁','阅是楼','景祺阁']):
    p.sign(i,name)
    panel=p.im.resize((128,320),Image.Resampling.LANCZOS)
    p.art.paste(panel,(1536+(i%4)*128,384+(i//4)*320))
# Court plaques in a 5 by 3 grid alongside the pavilion ceiling.
for i,name in enumerate(['慈寧宮','慈寧門','咸若館','大佛堂','慈蔭樓','長信門','壽康宮','臨溪亭',
                         '景運門','隆宗門','錫慶門','斂禧門','奉先殿','奉先門','箭亭']):
    p.sign(i,name,font,font_index)
    panel=p.im.resize((204,340),Image.Resampling.LANCZOS)
    p.art.paste(panel,(1024+(i%5)*204,2048+(i//5)*340))
# Theatre: three bands of lettering and the pavilion facing the stage.
for i,title in enumerate(['壺天宣豫','導和怡泰','暢音閣','閱是樓']):
    tile(512,192,'#191c24')
    for j,c in enumerate(['#4e2f1e','#c1923a','#866324','#cca550','#362e26','#705630']):
        box(j*4,j*4,511-j*8,191-j*8,None,c,4.2)
    for s in (-1,1):
        for j in range(16):
            spiral(j*31+20,96+s*85,12,s,.2,'#382716',2.8,.59)
            spiral(j*31+20,96+s*85-1,12,s,.2,'#efca7b',1.6,.59)
    for k,t in enumerate(title[::-1]):
        graph(t,256+109*(k-.5*(len(title)-1)),96,107,1,'#f1bf62','#805320')
    relief(512*(i%2),1024+i//2*192,.49)
for i,name in enumerate(['動靜叶清音知水仁山隨所會','春秋富佳日鳳歌鸞舞適其機']):
    tile(128,512,'#15222d')
    for j,c in enumerate(['#875a25','#c19a55','#634829','#15222d']):box(j*3,j*3,127-j*6,511-j*6,None,c,3.8)
    for k,t in enumerate(name):graph(t,64,36+k*36.2,32,1.97,'#f7ca63','#7b481f')
    relief(1024+128*i,1024,.55)
# Polychrome carved spandrel. A mask is flanked by acanthus-like scrolls.
tile(768,512,'#19423c')
for j in range(13):
    for i in range(-1,20):
        x=i*47+23*(j%2);y=43*j
        for sign in (-1,1):
            spiral(x+sign*7,y,21,sign,.66,'#341d18',6.9)
            spiral(x+sign*7,y-1,21,sign,.66,'#c29b4a',3.3)
for sign in (-1,1):
    for i in range(13):
        y=41+i*36;x=384+sign*(151+152*sin(.56*i))
        t=46+14*cos(i)
        spiral(x,y,t,sign,1.3,'#57401d',13,1.04)
        spiral(x,y-2,t,sign,1.3,'#e4b85d',7.4,1.04)
        spiral(x,y-6,t,sign,1.3,'#fff1a3',2.4,1.04)
    for j in range(4):lotus(384+sign*(200+j*37),180+j*68,42-(j%2)*18,7,'#d9b056','#654821')
for i,c in enumerate(['#67431f','#e3b54e','#324f72','#183444']):
    pts=[(384+(170-5*i)*(1+.114*cos(7*t))*sin(t),259+(156-4*i)*(1+.114*cos(7*t))*cos(t)) for t in (j*pi/90 for j in range(180))]
    poly(pts,c)
for s in (-1,1):
    oval(384+s*82,235,48,'#d1a353','#172c2a',6,32)
    oval(384+s*82,233,27,'#406077','#f9d573',6)
    oval(384+s*70,233,10,'#ffffcd')
    thick([(384+s*12,232),(384+s*80,168),(384+s*150,197),(384+s*197,136)],24,['#432316','#cfad5b','#f4e09c'])
    spiral(384+s*82,312,51,s,1.1,'#dfa040',9)
    spiral(384+s*86,310,47,s,1.1,'#f8e382',4)
oval(384,287,59,'#cb842d','#ecc870',5,33)
for j in range(9):oval(336+j*12,352+8*sin(j*pi/8),8,'#e5e3b0','#473323',2,14)
relief(1280,1024,.87)
tile(1024,128,'#1b6453')
for i in range(-1,12):
    x=i*101+48
    for s in (-1,1):
        thick([(x-65,64),(x,64+s*62),(x+65,64)],14,['#553816','#d8b456','#277856'])
        spiral(x+s*30,64,17,s,.14,'#dcac4a',3)
    lotus(x,64,27,6,'#cb9d48','#402b1d')
relief(0,1408,.91)
# Bracket pendants and the painted capital that wraps a round column.
# The ornament follows the actual outline of the carved timber in the mesh.
import relief as carving
tile(512,256,'#194342')
for i in range(63):
    x=56+(i*49)%440; y=8+(i*36)%249
    spiral(x,y,12+i%14,1-2*(i%2),.6,'#3a8470',1.8)
for i in range(21):
    ruyi(65+21*i,27,9,-1,'#e1ba76')
for y in [12,35]:
    line([(52,y),(511,y)],'#db9f46',5)
for x,y,a,s in [(146,162,.9,1),(203,65,.4,-1),(260,84,.18,1),(325,64,1,-1),(130,207,.1,-1),(119,54,.9,-1),(135,105,1,-1),(171,118,2,-1),(381,59,.13,1)]:
    for r,c,w in [(28,'#17271e',12),(28,'#c28236',8),(27,'#faca67',3.3)]:
        spiral(x,y,r,s,a,c,w,.87)
for x,y,k in [(176,137,1),(88,110,1),(126,195,1),(234,53,-1),(344,59,-1),(281,98,1)]:
    for m in (-1,1):
        a,b=cos(m*.55),sin(m*.55)
        points=carving.spline([(x,y),(x+18,y+12*m),(x+7,y+16*m),(x+14,y+23*m),(x+34,y+19*m),(x+49,y+m*4)])
        thick(points,9,['#784226','#d39746','#f9d487'])
p.gilded_dragon(175,99,154,108,-1,.413)
relief(0,1536,.62)
tile(256,256,'#204945')
for y,c,w in [(5,'#13232f',11),(17,'#d7a455',7),(24,'#814b25',3),(214,'#b2823b',5),(227,'#122832',8),(238,'#e5bf74',6),(252,'#2c6054',12)]:
    box(0,y-w/2,256,w,c)
for s in [-1,1]:
    def xx(t):return 128+t*s
    for d in [0,13,26,39,52]:
        pts=carving.spline([(xx(131-d),211),(xx(127-d),146),(xx(86-d*.53),98),(xx(69-d*.61),55),(xx(76-d*.83),26)])
        thick(pts,13,['#12292f','#559e80' if d%2==0 else '#ae8c47','#cdb477'])
    for j in [0,1,2]:ruyi(xx(104),50+j*26,13.4,1,'#96c09e')
    spiral(xx(57),169,24,s,.2,'#d6a559',4.4,1.37)
    spiral(xx(56),173,14,s,.2,'#fff0aa',2.4,1.37)
    for x in range(18,115,22):
        oval(xx(x),227,2.7,'#ffd881')
for a,c,w in [(0,'#1b2b40',17),(.02,'#ca8731',9),(.03,'#ffde8a',3)]:
    pts=[(128,25),(151,64),(159,113),(145,161),(128,199),(111,161),(97,113),(105,64),(128,25)]
    poly(pts,'#1f4552' if not a else None,c,w)
lotus(128,110,26,7,'#f8cb61','#172638')
relief(512,1536,.67)
# A glazed dragon medallion. The black ground is hidden by the circular rim.
tile(256,256,'#a6692b')
for i in range(54):
    a=pi*i/27
    x=128+93*cos(a);y=128+93*sin(a)
    oval(x,y,5.6,'#c77d1d','#edac48',2)
for r,c,w in [(118,'#764322',10),(116,'#ebb03e',6),(105,'#dba146',4),(89,'#a26021',5),(86,'#fac85e',2)]:
    oval(128,128,r,None,c,w)
p.gilded_dragon(128,128,147,149,-1,-.28)
relief(768,1536,1.14)
# Closely spaced, painted tie beams in the shade beneath the eave.
tile(512,256,'#2b6555')
frame(512,256,3)
for i in range(3):
    x=89+168*i
    for s in [-1,1]:
        pts=[(x-79,128),(x,128+s*98),(x+79,128)]
        thick(pts,23,['#0f2c2d','#c89242','#4a8469'])
        for t in [-1,1]:
            spiral(x+57*t,128+58*s,21,t,.549,'#8dc499',4.6)
    lotus(x,128,43,9,'#debc6c','#1d2b37')
relief(1024,1536,.97)
# The outer board of a vertical imperial plaque, modelled as a gold winding
# dragon. The mirrored strip is reserved for the opposite side.
tile(512,256,'#a26322')
for s in [0,256]:
    for j in range(2,31,9):
        box(s+j,j,254-2*j,254-2*j,None,'#eeb357' if j%2==0 else '#71441a',5)
    for i in range(36):
        spiral(s+34+(i*56)%192,39+(i*16)%189,16+i%9,(-1)**i,.2,'#c69245',2.6)
    p.gilded_dragon(s+126,128,155,196,1 if s==0 else -1,1.56)
relief(1536,1536,.947)
# Radial text unwrapped for the equatorial dial. For each of the
# twelve branches the two hour meridians are marked 初 and 正.
tile(2048,256,'#101010')
for i,name in enumerate('子丑寅卯辰巳午未申酉戌亥'):
    X=(i+.5)*2048/12
    graph(name,X,64,114,1.09,'#f1f1f1','#b6b6b6')
    for s,k in [(-1,'初'),(1,'正')]:
        graph(k,X+s*2048/48,195,74,.91,'#dedede','#a9a9a9')
p.bake(0,1792)
from linxi import paint
paint()
relief(0,2048,.827)
p.art.save(p.out/'inlay.webp',quality=96,method=6)
