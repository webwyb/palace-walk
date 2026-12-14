"""Generate original relief studies, and a matching grid for mesh displacement.
Pillow and NumPy only. All ornaments are drawn as variable-height cuts."""
from pathlib import Path
import math, random,base64,json
from math import sin,cos,pi,hypot
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import numpy as np
out=Path(__file__).resolve().parents[1]/'assets'
tau=2*pi
def spline(points,count=8):
    result=[]
    for i in range(len(points)-1):
        a,b,c,d=[points[min(len(points)-1,max(0,i+j))] for j in [-1,0,1,2]]
        for k in range(count):
            t=k/count
            result.append(tuple(B+.5*t*(C-A+t*(2*A-5*B+4*C-D+t*(-A+3*B-3*C+D))) for A,B,C,D in zip(a,b,c,d)))
    return result+[points[-1]]

def spiral(x,y,r,turn=1,t0=0,steps=25):
    return [(x+cos(t0+turn*8.46*i/steps)*r*(1-.955*i/steps),
             y+sin(t0+turn*8.46*i/steps)*r*(1-.955*i/steps)) for i in range(steps+1)]

class Panel:
    def __init__(self,w,h,seed):
        self.w=w;self.h=h
        self.r=random.Random(seed).uniform
        self.z=Image.new('L',(2*w,2*h),23)
        self.d=ImageDraw.Draw(self.z)
    def line(self,pts,r,base,h,tiers=5):
        d=self.d
        v=[(2*x,2*y) for x,y in pts]
        last=9999
        for i in range(tiers+1):
            t=i/tiers
            f=round(r*(1-t*t*.965)*4)
            if f<1 or f==last:continue
            last=f
            d.line(v,fill=round(base+h*t*(1.9-.9*t)),width=f,joint='curve')
    def dot(self,x,y,r,b,H,aspect=1):
        for i in range(9):
            u=i/9;w=r*(1-u*u)
            self.d.ellipse([2*(x-w),2*(y-w*aspect),2*(x+w),2*(y+w*aspect)],round(b+H*u*(1.83-.83*u)))
    def cloud(self,x,y,s,sign,angle=0):
        def p(a,b):return x+s*(a*sign*cos(angle)-b*sin(angle)),y+s*(a*sign*sin(angle)+b*cos(angle))
        l=[[(-94,22),(-42,14),(-21,2),(-7,1),(16,10),(28,7),(39,11),(47,7),(55,6),(62,-2),(55,-11),(41,-11),(35,-25),(20,-30),(7,-26),(-2,-17),(-17,-15),(-23,-6),(-39,7),(-62,9)],
            [(-47,25),(-15,12),(1,9),(16,13),(27,12),(42,17),(67,10)]]
        for j,ps in enumerate(l):
            a=spline([p(*t) for t in ps],4)
            if not j:self.d.polygon([(2*u,2*v) for u,v in a],52)
            self.line(a,(4-j*1.1)*s,25,53-j*14,4)
        for a,b,r,n in [(20,-10,17,1),(-7,-3,11,-1),(44,-2,9,-1)]:
            self.line([p(*t) for t in spiral(a,b,r,n,pi*.565)],3.41*s,47,45,3)
    def pearl(self,x,y,r):
        for i in range(9):
            a=i*tau/9
            def p(t,f):return (x+r*t*cos(a+f),y+r*t*sin(a+f))
            q=spline([p(.96,0),p(1.59,.18),p(1.84,.388),p(2.262,.341)])
            self.line(q,r*.119,41,88)
        self.dot(x,y,r*1.17,44,106)
        self.dot(x,y,r*.855,83,151)
    def dragon(self,x,y,sc,sign,angle):
        co,si=cos(angle),sin(angle)
        def p(a,b):return (x+sc*(sign*a*co-b*si),y+sc*(sign*a*si+b*co))
        def l(points,r,h=48,lo=97,n=5):
            self.line(spline([p(*q) for q in points],n),sc*r,lo,h)
        def d(a,b,r,H=59,B=121,aspect=1):
            self.dot(*p(a,b),r*sc,B,H,aspect)
        for i in range(5):
            t=i-2
            l([(-83,98),(-117,112),(-149-8*sin(t),114+t*7),(-171-7*t,94+17*t)],4.81-abs(t)*.84,71,58)
        # Recurved forelegs, wrists and five claws on each palm.
        def claw(pts,az):
            l(pts,9,83,67);cx,cy=pts[-1]
            d(cx,cy,11,48,107)
            for i in range(-2,3):
                a=az+i*.649
                def u(r,t):return (cx+r*cos(a+t),cy+r*sin(a+t))
                l([(cx,cy),u(14,.03),u(21,.29),u(28,.19)],2.62,65,112)
                l([u(19,.29),u(26,.14),u(30,-.063)],1.74,58,136)
        claw([(-47,72),(-78,59),(-108,68),(-132,47)],-2.37)
        claw([(44,49),(94,27),(107,-3),(131,14)],.43)
        spine=spline([(-154,131),(-113,116),(-62,73),(-3,48),(54,53),(96,87),
             (75,118),(15,125),(-36,88),(-64,34),(-109,-14),(-111,-76),
             (-86,-114),(-28,-126),(1,-94),(-38,-60),(-64,-14),(-31,11),
             (12,1),(36,-26),(47,-59)],7)
        # Carve the belly and spines in layers. The small crescents follow
        # the tangent through the bends instead of using a tiled image.
        for i in range(28):
            t=i/28
            self.line([p(*q) for q in spine[5*i:5*i+6]],sc*min(19.2,3+65*t),73,94,5)
        for i in range(2,len(spine)-2):
            a,b=spine[i];aa,bb=spine[i+1]
            az=math.atan2(bb-b,aa-a);c,s=cos(az),sin(az)
            z=min(1,.123+i*.024)
            def q(u,v):return (a+z*(c*u-s*v),b+z*(s*u+c*v))
            for j in (-1,0,1):
                k=-3 if j==0 else .233
                self.line([p(*q(u+k,v+j*9.67)) for u,v in ((3,-5),(-1,-3.3),(-3,0),(-1,3.3),(3,5))],
                     1.48*sc,121-21*abs(j),61,2)
            if i%2==0:
                l([q(-7,-13),q(-9,-25),q(4,-16),q(8,-13)],2.3*z,73,71,2)
        claw([(-108,-47),(-126,-78),(-157,-64),(-146,-101)],-1.6)
        claw([(0,2),(27,27),(55,4),(76,17)],.38)
        # The lower jaw and the ridges around the snout emerge from the mane.
        for j in range(12):
            t=j-6
            l([(52,-73+t), (22,-88+4*t), (8,-75+6*t),(-14,-76+t*9)],4.79-abs(t)*.261,68,99)
        for j in (-1,1):
            l([(51,-86),(34,-121+4*j),(12,-117+4*j),(-5,-132+4*j),(-26,-137+3*j)],4.74,97,96)
            l([(17,-115+5*j),(15,-141+4*j),(1,-151+3*j)],3.98,101,106)
            l([(30,-118+3*j),(40,-131+j*4),(38,-146+3*j)],3.16,86,111)
        d(59,-74,31,76,108,.899);d(79,-74,22,93,91,.83)
        l([(64,-60),(84,-46),(111,-52),(124,-72)],8,83,116)
        l([(80,-64),(99,-58),(113,-68)],4,34,65)
        for j in range(5):
            i=j*6
            l([(81+i,-71-i*.12),(86+i,-62-i*.12)],1.83,75,119)
        l([(73,-78),(93,-78),(108,-86),(117,-79)],9,81,120)
        d(109,-83,9,53,163,.67);d(110,-84,3,33,76)
        l([(55,-90),(76,-108),(95,-98),(83,-96)],5.73,92,139)
        d(73,-90,11,15,113);d(74,-88,8,66,156);d(77,-87,4,36,77)
        for i in range(6):
            l([(106-i*6,-52),(111-i*7,-26),(88-i*6,-9),(99-i*6,-22)],2.73,55,115)
        for i in [-1,1]:
            l([(103,-79),(139,-103+17*i),(147,-137+37*i),(103,-142+28*i),(99,-125+27*i),(117,-128+27*i)],2.49,97,103)
        for u,v in [(47,-73),(55,-66),(63,-71),(70,-61),(64,-79),(53,-82)]:d(u,v,4,61,111)
    def sea(self,start):
        w,h=self.w,self.h
        r=self.r
        for i in range(13):
            x=(i+.5)*w/13
            l=h-start
            top=start+r(.1,.45)*l
            a=r(.025,.079)*w
            if i in (3,6,9):top-=.25*l
            points=[(x-a,h),(x-a*.7,top+l*.31),(x-a*.88,top+l*.19),(x-a*.22,top),(x+a*.37,top+l*.059),(x+a*.75,h)]
            self.d.polygon([(2*u,2*v)for u,v in points],76)
            for j in range(7):
                self.line([(u+j*a*.172,v+j*a*.08) for u,v in points[:4]],.013*w/(1+.24*j),67,61,3)
        waves=int(17*(h-start)/w)
        for j in range(max(4,waves)):
            for i in range(14):
                x=(i-.373+.46*(j%2))*w/12
                y=mix(start,h,.39+.55*j/max(4,waves)) + sin(i*1.13+j*.75)*w*.009
                for k in range(4):
                    self.line([(x+.045*w*cos(pi*a/22),y+.009*w*k-.028*w*sin(pi*a/22))for a in range(1,23)],w*.00424,56,89,3)
        for i in range(8):
            x=(i+.5)*w/8;y=start+(h-start)*r(.308,.78)
            for j in range(3):
                self.line(spiral(x,y,w*(.044-j*.011),(-1)**i,pi*.27),w*.00393,68,105,4)
    def border(self):
        w,h=self.w,self.h
        margin=w*.079
        for k,v in enumerate([89,147,98,57,125,94,78,59,135,86,44]):
            f=[0,.029,.064,.123,.211,.299,.368,.613,.717,.889,.966][k]*margin
            if k<10:
                g=[.035,.069,.129,.215,.306,.376,.616,.723,.899,1][k]*margin
                self.d.rectangle([round(f*2),round(f*2),round((w-f)*2),round((h-f)*2)],outline=v,width=max(1,math.ceil((g-f)*2)+1))
        for j in range(4):
            span=w if j%2==0 else h
            q=span/round(span/(margin*1.18))
            def p(t,n):
                a=q*t;b=margin*(.461+n)
                return [(a,b),(w-b,a),(w-a,h-b),(b,h-a)][j]
            for i in range(round(span/q)):
                a=[p(i+k/20,.154*sin(tau*k/20))for k in range(21)]
                self.line(a,margin*.058,95,85,4)
                for k in range(2):
                    t=i+.26+k*.5
                    self.line([p(t+u,v)for u,v in spiral(0,0,.145,(-1)**k,pi*(1.453-k))],margin*.049,98,82,3)
    def result(self):
        self.border()
        return self.z.filter(ImageFilter.GaussianBlur(1.14)).resize((self.w,self.h),Image.Resampling.LANCZOS)
def mix(a,b,t):return a+(b-a)*t

def field(w,h,large,variant):
    p=Panel(w,h,4810+variant*239)
    rng=p.r
    sea_h=round(h*(.901 if large else .796))
    for j in range(642 if large else 281):
        x=rng(.04,.987)*w;y=rng(.036,.984)*sea_h
        p.cloud(x,y,rng(.117,.504)*w/460,(-1)**j,rng(-.47,.47))
    p.sea(sea_h)
    if large:
        for i in range(9):
            s=(-1)**i
            p.dragon(192+52*s,142+i*184,.557,s,-s*.174)
            p.pearl(192+52*s+86*s,113+184*i,9.9)
    else:
        layouts=[[(.342,.256,1,1),(.655,.491,1,-1),(.367,.722,.844,1)],
                 [(.699,.282,1.21,-1),(.332,.649,1.118,1)],
                 [(.363,.333,1.166,1),(.667,.661,1.046,-1)],
                 [(.477,.42,1.819,1)]]
        for j,(xx,yy,scale,s) in enumerate(layouts[variant]):
            k=w/832
            p.dragon(xx*w,yy*h,k*scale,s,(-.237 if j==1 else .185)*s)
            p.pearl(xx*w+s*scale*k*151,yy*h-scale*k*87,19.5*k*scale)
    return p.result()

if __name__=='__main__':
    atlas=Image.new('L',(2048,2048),31)
    grids=[]
    for key in range(5):
        big=key==0
        w,h=(384,2048) if big else (832,1024)
        x,y=(0,0) if big else (384+(key-1)%2*w,(key-1)//2*h)
        image=field(w,h,big,max(0,key-1))
        atlas.paste(image,(x,y))
        # One sample per 5 to 9 cm. Keep the very fine relief in the
        # matching texture so the sun can pick out individual carved scales.
        U,V=(66,352) if big else (92,112)
        samples=image.resize((U+1,V+1),Image.Resampling.BILINEAR)
        raw=base64.b64encode(samples.tobytes()).decode()
        grids.append([x,y,w,h,U,V,raw])
    from finials import attach
    attach(atlas).save(out/'relief.webp',quality=92,method=6)
    (out/'heights.js').write_text('// Generated with tools/relief.py\nexport const heights='+json.dumps(grids,separators=(',',':'))+';\n')
