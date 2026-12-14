// Bake cloud opacity, in-scatter and high cirrus, in angular coordinates.
// clang++ -O3 -std=c++17 tools/clouds.cpp -o /tmp/clouds
// /tmp/clouds | magick ppm:- -quality 96 assets/sky.webp
#include <cstdio>
#include <cmath>
#include <thread>
#include <atomic>
#include <random>
#include <vector>
#include <algorithm>
using namespace std;
constexpr int W=6144,H=1536,N=128;
constexpr float PI=3.14159265359f;
float field[N*N*N];
inline float mixf(float a,float b,float u){return a+(b-a)*u;}
inline float sat(float x){return min(1.f,max(0.f,x));}
inline float sm(float u){return u*u*(3.f-2.f*u);}
inline float smooth(float a,float b,float x){return sm(sat((x-a)/(b-a)));}
inline float perlin(float x,float y,float z){
  int ix=floorf(x),iy=floorf(y),iz=floorf(z);
  x=sm(x-ix);y=sm(y-iy);z=sm(z-iz);
  int a=ix&(N-1),b=(ix+1)&(N-1);
  int c=N*(iy&(N-1)),d=N*((iy+1)&(N-1));
  float *p=field+(iz&(N-1))*N*N,*q=field+((iz+1)&(N-1))*N*N;
  float lo=mixf(mixf(p[a+c],p[b+c],x),mixf(p[a+d],p[b+d],x),y);
  float hi=mixf(mixf(q[a+c],q[b+c],x),mixf(q[a+d],q[b+d],x),y);
  return mixf(lo,hi,z);
}
inline float clouds(float x,float y,float z,float quality){
  float t=1.f-abs(z)*1.77f;
  float u=x*.39f+2.724f,v=y*.35f+11.7f,w=z*.81f+3.33f;
  float patch=perlin(u*.61f,v*.72f,w*.12f);
  float den=perlin(u,v,w)*.734f+patch*.47f+t*.515f-.23f;
  if(den<-.669f)return 0.f;
  den+=perlin(1.7f*u+.514f*v,1.9f*v-.34f*u,2.1f*w)*.463f;
  den+=perlin(u*4.1f,v*3.93f,w*3.71f)*.284f;
  if(den<-.35f)return 0;
  den+=perlin(u*8.01f,v*8.52f,w*7.7f)*.168f;
  den+=perlin(u*17.48f,v*18.1f,w*16.1f)*.128f;
  if(quality>0.5f){
    den+=perlin(u*34.7f,v*33.1f,w*34.1f)*.078f+perlin(u*69.f,v*72.5f,w*68.2f)*.049f;
    den+=perlin(u*136.1f,v*144.1f,w*131.f)*.035f;
  }
  return smooth(.0f,.84f,den)*smooth(.56f,.36f,abs(z));
}
inline float gossamer(float x,float z){
  float xx=x*.14f,z2=z*.093f;
  float noise=perlin(xx,z2,21)*.72f+perlin(2.1f*xx,z2*2.39f,33)*.41f+perlin(xx*3.41f,z2*4.7f,25)*.21f;
  float u=xx+z2*.21f,v=z2-.25f*xx+noise*.123f;
  float a=0,am=.62f;
  for(int j=0;j<7;j++){
    a+=am*perlin(u,v*4.f,58.4f);
    u*=2.02f;v*=2.08f;am*=.75f;
  }
  return smooth(-.23f,1.08f,a*.88f+noise*.57f);
}
unsigned char buffer[W*H*3];
std::atomic<int> row=0;
void scan(){
  int y=0;
  while((y=row++)<H){
    float v=(H-.5f-y)/float(H);
    float phi=v*(.54f+1.03079633f*v);
    float dx=cosf(phi),dy=sinf(phi);
    float k=1.f/sqrtf(dy*dy+.00143f);
    int steps=std::min(103,int(16.f+5.33f*k));
    for(int x=0;x<W;x++){
      float a=2*PI*((x+.5f)/W-.5f);
      float ux=dx*sinf(a),uz=-dx*cosf(a);
      float X=ux*k,Z=uz*k;
      float A=0.f,Q=0.f;
      float f=1.f/steps;
      for(int j=0;j<steps&&A<.988f;j++){
        float r=(j+.5f)*f-.5f;
        float px=X*(2.73f+r),pz=Z*(2.73f+r);
        float d=clouds(px,pz,r,1);
        if(d>0){
          float shadow=clouds(px-.16f,pz+.066f,r+.105f,0)*.56f+clouds(px-.46f,pz+.196f,r+.275f,0)*.44f;
          float occl=sat((.82f+.49f*r+.33f*d)-shadow*.89f);
          float weight=(1.f-A)*(1.f-expf(-5.71f*d*k*f));
          A+=weight;Q+=weight*occl;
        }
      }
      float high=gossamer(X*8.71f,Z*8.71f);
      int i=3*(y*W+x);
      buffer[i]=(unsigned char)(sat(A)*255+.5f);
      buffer[i+1]=(unsigned char)(sat(Q)*255+.5f);
      buffer[i+2]=(unsigned char)(sat(high)*255+.5f);
    }
  }
}
int main(){
  std::mt19937 rng(4242);
  std::uniform_real_distribution<float> d(-1,1);
  for(auto &f:field)f=d(rng);
  std::vector<std::thread> pool;
  for(int i=0;i<5;i++)pool.emplace_back(scan);
  for(auto &t:pool)t.join();
  std::printf("P6\n%d %d\n255\n",W,H);
  std::fwrite(buffer,1,sizeof(buffer),stdout);
}
