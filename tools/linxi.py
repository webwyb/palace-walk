"""Paint the illusion of a receding octagon on the flat ceiling of Linxi.
The shapes are original, with the layout informed by the DPM paint survey."""
from math import sin,cos,pi
import painting as p
from painting import box,line,poly,oval,lotus,ruyi,spiral,thick
from PIL import Image,ImageFilter
import numpy as np

def paint():
    p.tile(1024,1024,'#164533')
    a=pi/8
    bright='#efc272'
    dark='#3c2616'
    blue='#192d51'
    red='#913e24'
    green='#125044'
    bronze='#b57d3d'
    def point(r,t):
        return 512+r*cos(t),512+r*sin(t)
    def segment(r,s,t,u,v,fill,stroke=None,b=1):
        poly([point(r,t-u),point(r,t+u),point(s,t+v),point(s,t-v)],fill,stroke,b)
    def circle(r,n,colors,w):
        t=a if n==8 else 0
        points=[point(r,t+2*pi*i/n) for i in range(n+1)]
        thick(points,w,colors)
    def meander(radius,steps,ang,span,width,height,base,light):
        for i in range(steps):
            def grid(x,y):
                return point(radius+y*height,ang+(i+x)*span/steps)
            path=[grid(x,y) for x,y in [(0,0),(.5,0),(.5,.8),(.13,.8),(.13,.32),(.324,.32),(.324,.58)]]
            thick(path,width,[base,light])
            path=[grid(1-x,1-y) for x,y in [(0,0),(.5,0),(.5,.8),(.13,.8),(.13,.32),(.324,.32),(.324,.58)]]
            thick(path,width,[base,light])
    for j in range(4):
        t=(j+.5)*pi/2
        poly([point(690,t),point(489,t-a),point(489,t+a)],blue,bright,3)
        for k in range(-4,5):
            r=585-abs(k)*24
            x,y=point(r,t+k*.048)
            spiral(x,y,24,k%2*2-1,t,bronze,4,1.3)
        x,y=point(550,t)
        p.gilded_dragon(x,y,163,156,-1,t)
    for i in range(8):
        t=2*a*i
        segment(499,323,t,a,a,'#462716')
        segment(496,329,t,a-.009,a-.013,green,bright,3)
        segment(472,347,t,a-.017,a-.019,'#134638' if i%2 else '#195346',bronze,5)
        for j in range(-8,9):
            x,y=point(388+18*cos(j*1.41),t+j*.039)
            spiral(x,y,12,-1 if j<0 else 1,t,bronze,2.4,1.13)
        # Turning pairs of dragons in each trapezoidal green panel.
        for j in [-1,1]:
            x,y=point(386,t+.172*j)
            cp=p.im
            p.tile(132,75,green)
            p.dragon(66,38,.563,j)
            sprite=p.im
            mask=np.uint8(np.array(sprite)[:,:,0]>50)*255
            sprite.putalpha(Image.fromarray(mask))
            rot=sprite.rotate(90-t*180/pi-j*9,Image.Resampling.BICUBIC,expand=True)
            cp.paste(rot,(int(x*p.S-rot.width/2),int(y*p.S-rot.height/2)),rot)
            p.im=cp
            p.W=p.H=1024
            p.d=p.ImageDraw.Draw(cp)
        for j in range(8):
            u,v=t-a+j*.25*a,t-a+(j+1)*.25*a
            segment(495,461,(u+v)/2,.118*a,.118*a,red if (i+j)%2 else green,bronze,2)
            x,y=point(477,(u+v)/2)
            lotus(x,y,14,7,bright)
        x,y=point(452,t+a)
        for r,c in [(14,bright),(11,red),(8,bronze),(4,bright)]:
            oval(x,y,r,c)
    for r in [505,495,462,453,348]:
        circle(r,8,[dark,bronze,bright],9)
    for i in range(8):
        u=(i+.5)*pi/4
        thick([point(317,u),point(460,u)],15,[dark,bright,blue])
    oval(512,512,341,'#743720',dark,3)
    for j in range(12):
        meander(306,11,j*pi/6,pi/6,3,33,dark,bright)
    for r in [344,340,304,298]:
        oval(512,512,r,None,bright,3)
    oval(512,512,296,blue,'#251e1a',5)
    for i in range(40):
        t=i*2*pi/40
        x,y=point(257+14*sin(i*.88),t)
        spiral(x,y,22+10*cos(i),-1 if i%2 else 1,t,bronze,4,1.122)
        x,y=point(227,t)
        ruyi(x,y,16,1,bright)
    p.gilded_dragon(514,508,455,474,1,-1.34)
    for i in range(5):
        d=i*4
        box(d,d,1023-2*d,1023-2*d,None,[green,dark,bronze,bright,dark][i],4)
    # Patina lives in the same coordinates as the lost areas of gilding.
    rnd=np.random.default_rng(1679)
    value=np.asarray(p.im).astype('float32')
    for n,amp in [(21,.034),(242,.043),(479,.044)]:
        grain=Image.fromarray(np.uint8(np.clip(rnd.normal(127,45,(n,n)),0,255)))
        f=(np.asarray(grain.resize(p.im.size,Image.Resampling.BICUBIC)).astype('float32')-127)/45
        value*=(1+amp*f[:,:,None])
    p.im=Image.fromarray(np.uint8(np.clip(value*.916+np.array((10,7,3)),0,255)))
