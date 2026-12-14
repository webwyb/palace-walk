"""Paint small branch clusters with transparent gaps for 3D tree crowns."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import math,random
from math import cos,sin,pi
out=Path(__file__).resolve().parents[1]/'assets'
random.seed(1049)
ru=random.uniform
S=1024
atlas=Image.new('RGBA',(S*2,S*2))
def gray(x):
 n=int(min(255,max(0,x)))
 return (n,n,n,255)
def add(x,y,l,a):return (x+l*cos(a),y+l*sin(a))
def cluster(k):
 a=Image.new('RGBA',(S,S))
 d=ImageDraw.Draw(a)
 def leaf(x,y,h):
  t=ru(0,6.28)
  if k==1:
   l=ru(5,15)
   w=ru(2,5)
   for i in range(-2,3):
    v=t+i*.45
    u=add(x,y,l,v)
    d.line([(x,y),u],gray(h+ru(-23,26)),width=random.choice([2,3]))
  else:
   length=ru(3,10) if k!=3 else ru(9,21)
   width=length*ru(.34,.72)
   if k==3:t=ru(.96,2.1);width=ru(1.7,3.8)
   points=[add(x,y,r,t+b) for r,b in [(length,0),(width,1.3),(length*.86,pi),(width,-1.3)]]
   d.polygon(points,gray(h))
 def bunch(x,y,r,col):
  n=29 if k==1 else 34
  for i in range(n):
   t=ru(0,6.28);l=ru(.06,1)**.63*r
   u=x+l*cos(t);v=y+l*sin(t)
   leaf(u,v,col+ru(-41,29)-(v-y)/r*20)
 def branch(x,y,t,l,w,n):
  v=t+ru(-.19,.19)
  a,b=add(x,y,l,v)
  if n>1:d.line([(x,y),(a,b)],gray(48+n*4),round(w))
  if n==0:
   h=ru(118,219)-b/S*37
   bunch(a,b,ru(24,56),h)
   return
  branch(a,b,v+ru(-.19,.19),l*ru(.47,.81),w*.71,n-1)
  for s in [-1,1]:
   if random.random()>.835:continue
   j=ru(.54,.91)
   branch(x+(a-x)*j,y+(b-y)*j,v+s*ru(.55,1.45),l*ru(.51,.91),w*.67,n-1)
 if k==3:
  for i in range(50):
   x=ru(81,941);y=ru(0,163)
   t=ru(0,6.3); length=ru(340,815)
   pos=(x,y)
   for j in range(42):
    p=x+sin(t+j*.147)*ru(14,32)+sin(j/12)*30,y+j*length/42
    d.line([pos,p],gray(79),3);pos=p
    for _ in range(3):leaf(p[0]+ru(-8,8),p[1]+ru(-7,4),ru(94,187))
 else:
  for n in range(15 if k!=1 else 16):
   alpha=n*6.28/15+ru(-.24,.24)
   branch(508,549,alpha,ru(107,201),11,3)
  for i in range(27):
   t=ru(0,6.28); dist=ru(13,317)
   bunch(490+dist*cos(t),493+dist*sin(t),ru(21,51),ru(104,203))
  for i in range(17):
   t=ru(0,6.28); dist=ru(60,347)
   bunch(456+dist*cos(t),413+dist*sin(t),ru(17,44),ru(181,235))
 if k!=3:
  # Concentric ripples of open space break up silhouettes seen edge on.
  import numpy as np
  seq=np.random.default_rng(2023+37*k)
  def noise(scale):
   field=Image.fromarray(seq.standard_normal((scale,scale)).astype('float32'))
   return np.array(field.resize((S,S),Image.Resampling.BICUBIC))
  pixels=np.array(a)
  Y,X=np.mgrid[-1:1:complex(0,S),-1:1:complex(0,S)]
  padding=(1-np.maximum(np.abs(X),np.abs(Y)))*23
  fade=np.minimum(1,np.maximum(0,padding-.27))
  density=noise(11)*.16+noise(31)*.104+noise(83)*.11
  # The grayscale channel carries the local light and the alpha channel
  # represents a tuft of needles or a handful of overlapping leaves.
  v=pixels[:,:,0].astype('float32')
  v*=1+noise(27)*.173+noise(66)*.074
  pixels[:,:,:3]=np.clip(v,0,254).astype('uint8')[:,:,None]
  pixels[:,:,3]=np.round(np.minimum(1,np.maximum(0,1.04+density))*pixels[:,:,3]*fade)
  a=Image.fromarray(pixels)
 atlas.paste(a,((k%2)*S,(k//2)*S))
for k in range(4):cluster(k)
atlas=atlas.resize((1536,1536),Image.Resampling.LANCZOS)
atlas.save(out/'bough.webp',quality=84,method=6)
