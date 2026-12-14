"""Generate repeatable physical surface maps for the palace shaders.
RGB channels encode reflectance and two tangent-space slopes, not a photograph.
Requires Pillow + numpy. Regeneration is optional; the maps ship in assets/."""
from PIL import Image,ImageDraw, ImageFont, ImageFilter
import numpy as np, math, random, sys
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'assets'
np.random.seed(719)
random.seed(719)
pi=np.pi
size=1024
def unit(a):return np.clip(a,0.,1.)
def pic(a):return Image.fromarray((unit(a)*255.+.49).astype('uint8'))
def noise(w,h=None,n=None):
    if h is None:h=w
    if n is None:n=size
    f=np.random.rand(h,w).astype('float32')*2-1
    img=Image.fromarray(np.pad(f,2,mode='wrap'))
    return np.array(img.resize((n,n),Image.Resampling.BICUBIC,box=(2,2,2+w,2+h)))
def fbm(start=4,end=1024,mul=.67,squish=1):
    f=np.zeros((size,size),dtype='float32')
    a=1
    while start<=end:
        f+=a*noise(start,max(1,int(squish*start)))
        a*=mul;start*=2
    return (f-f.mean())/f.std()
def rgb(name,*values,lossless=False,q=92):
    pic(np.stack(values,axis=2)).save(out/(name+'.webp'),method=5,lossless=lossless,quality=q)
def surf(name,albedo,h,k=1,q=94):
    dx=(np.roll(h,1,1)-np.roll(h,-1,1))*k
    dy=(np.roll(h,1,0)-np.roll(h,-1,0))*k
    rgb(name,albedo,.5+dx,.5+dy,q=q)
def coords():
    y,x=(np.indices((size,size),dtype='float32')+.5)/size
    return x,y
def sstep(lo,hi,x):
    a=unit((x-lo)/(hi-lo))
    return a*a*(3-2*a)
def raw():
    global size
    size=1024
    grain=fbm(80,1024,.92)
    big=fbm(4,512,.69)
    fine=fbm(24,1024,.72)
    rifts=abs(fbm(4,512,.5)+fine*.07)
    vein=sstep(.105,.015,rifts)
    pit=unit((grain-1.6)*2)*.22
    rgb('mineral',.5+big*.177,.54+fine*.122-.13*vein+grain*.08-pit,.5+.18*fbm(6,512,.67,.2),q=91)
    x,y=coords()
    # traditional staggered brickwork, scored edges and old repair streaks
    for name,nx,ny in [('brick',12,24),('stone',6,10),('slab',5,5)]:
        jitter=.0038*fbm(14,512,.81)+.004*grain
        b=y*ny+jitter
        bj=np.floor(b).astype('int') % ny
        joints=(np.random.rand(ny,nx)-.5)*(.145 if nx>5 else .034)
        a=x*nx+(.5*(bj%2) if nx!=5 else 0)+jitter*.55
        ai=np.floor(a).astype('int')%nx
        e0=joints[bj,ai]
        e1=joints[bj,(ai+1)%nx]
        gapx=np.minimum(abs(a%1-e0),abs(1-a%1+e1))
        gapx=np.where(a%1<.2,abs(a%1-e0),np.where(a%1>.8,abs(1-a%1+e1),gapx))
        aj=(ai-(a%1<e0)+(a%1>1+e1))%nx
        block=(np.random.rand(ny,nx)-.5)[bj,aj]
        dist=np.minimum(gapx/nx,np.minimum(b%1,1-b%1)/ny)*size
        chipped=unit(fine+grain*.46-.56)
        edge=sstep(.0,1.9+chipped*2.35,dist)
        lines=sstep(-.4,1.15+.45*chipped,dist)
        cracks=(vein*sstep(.65,1.5,big+block)*.17)
        h=edge*.44+lines*.3+block*.4+big*.057+fine*.042+grain*.02-pit-cracks
        value=.66+block*(.16 if name!='slab' else .09)+big*.036+fine*.037+grain*.033-pit*.57-cracks
        surf(name,(value+edge*.06)*(.33+.47*lines+.2*edge),h,.35,96)
    # a bank of interleaving rolls and pans, with an overlapping lip
    size=512
    x,y=coords()
    a=x*6
    row=np.floor(a)
    b=y*6+.015*fbm(8,512,.65)+np.random.rand(6)[row.astype('int')]*.2
    course=b%1
    variation=(np.random.rand(6,6)-.5)[np.floor(b).astype('int')%6,row.astype('int')]
    lip=sstep(0,.039,course)*sstep(1,.92,course)
    crest=abs(a%1-.5)
    roll=np.sqrt(unit(1-(crest/.227)**2))
    trench=sstep(.33,.21,crest)
    trough=np.sqrt(unit(1-((crest-.5)/.29)**2))
    scratches=fbm(64,512,.68)
    old=fbm(8,256,.52,.24)
    calc=sstep(.75,2.,old+scratches*.19)*.045
    h=roll*2.35-trough*.78+trench*.54+lip*.32-course*.22+.011*scratches+variation*.08
    alum=.56+.25*roll+.13*trough-.17*sstep(.075,.01,abs(crest-.22))+.078*lip+variation*.094+scratches*.032+old*.023-calc
    surf('glaze',alum,h,1.05,99)
    size=1024
    # a projected fractal cloud field: separate high haze / cumulus and silver lining
    a=fbm(3,1024,.58,.7)
    b=fbm(5,1024,.68,.34)
    c=fbm(4,512,.58)
    body=a*.66+b*.45+c*.14
    u=sstep(.05,1.9,body)
    v=sstep(-.6,.98,b)
    shade=u*.24+v*.08
    for i in [3,7,12,22,44]:
        shade+=np.roll(np.roll(u,i,axis=1),int(-i*.65),axis=0)*.132
    rgb('cloud',u,shade,.5+.19*fbm(5,1024,.62,3.8),q=93)
if __name__=='__main__': raw()
