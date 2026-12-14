import {PI,TAU,sin,cos,min,abs,add,sub,cross,unit,place,detail,quad,box,cyl,front,lathe,
  beam,ball,rod,sweep,ring,C,M,tone,obstacle,pad,pack,shadowFoot,triangle} from './masonry.js';
import {latitude,faceHeight} from './solar.js';
const signs=[-1,1],pale=0xe1d7c6,middle=0xc9beac,deep=0xaa9e8e;
// The dial table is 1.65 m wide and 2.70 m high. Three stone treads on
// the south and the four open legs are visible from the courtyard.
function stoneTable(){
  const k=M.marble;
  box(0,0,0,1.572,.105,1.572,middle,k);
  box(0,.1,0,1.437,.295,1.437,C.stone,k);
  box(0,.39,0,1.511,.086,1.511,pale,k);
  for(let i=0;i<3;i++){
    box(0,.157*i,.83+.27*(2-i),1.423,.159,.289,C.stone,k);
    box(0,.157*i+.11,.843+.27*(2-i),1.457,.05,.302,pale,k);
  }
  pad(0,.235,1.1,1.42,.82,-.47/.82);
  for(const s of signs)for(const t of signs){
    const x=s*.502,z=t*.502;
    for(const [w,y,h,c] of [[.369,.471,.097,middle],[.325,.566,.074,pale],
      [.268,.637,1.625,C.stone],[.314,2.25,.134,middle],[.409,2.38,.074,pale]]){
      box(x,y,z,w,h,w,c,k)
    }
    detail(47,()=>{
      for(let j=0;j<4;j++)place(x,.69,z,j*PI/2,()=>{
        front(0,0,.135,.17,1.487,pale,M.raisedStone,.5,2,.961)
      })
    })
  }
  box(0,2.403,0,1.413,.094,1.413,middle,k);
  box(0,2.49,0,1.56,.116,1.56,pale,k);
  box(0,2.602,0,1.65,.098,1.65,C.bright,k);
  for(let j=0;j<4;j++)place(0,0,0,j*PI/2,()=>{
    front(0,2.495,.781,1.525,.101,C.stone,M.raisedStone,4,1);
    detail(48,()=>{
      for(let i=-6;i<=6;i++){
        const x=i*.108;
        box(x,2.398,.692,.087,.109,.133,i%2?C.stone:middle,k)
      }
    })
  });
  box(0,2.695,0,.771,.047,.634,middle,k);
  box(0,2.739,-.156,.51,.049,.294,pale,k)
}
export function sundial(x,y,z){
  obstacle(x,y,z,1.741,1.729);shadowFoot(x,z,1.713,1.813,.939);
  place(x,y,z,0,()=>{
    stoneTable();
    // The styles point to the celestial poles. The south face is used
    // after the autumn equinox. Local U is east, local V is up and south.
    const N=[0,sin(latitude),-cos(latitude)],along=[0,cos(latitude),sin(latitude)];
    const p=t=>[0,faceHeight+t*N[1],t*N[2]];
    const R=.3625,H=.0425,n=72;
    const at=(a,r,t)=>add(add(p(t),[r*cos(a),0,0]),along,r*sin(a));
    const steps=[[-H,R-.004],[-H+.004,R],[H-.004,R],[H,R-.004]];
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n;
      for(let j=1;j<steps.length;j++){
        const [h,r]=steps[j-1],[u,v]=steps[j];
        quad(at(a,r,h),at(b,r,h),at(b,v,u),at(a,v,u),j===2?C.stone:pale,M.marble)
      }
    }
    for(const s of signs){
      const o=p(s*H),normal=N.map(k=>s*k);
      const base=pack.v(o,normal,pale,M.dial,0,0);
      for(let i=0;i<=n;i++){
        const a=-s*i*TAU/n;
        const v=pack.v(at(a,R-.004,s*H),normal,pale,M.dial,cos(a),sin(a));
        if(i)pack.tri(base,v-1,v)
      }
      const rim=p(s*(H+.001));
      ring(rim,[.022,0,0],along.map(k=>k*.022),.0025,deep,M.copper,18,5);
      rod(p(s*H),p(s*.131),.013,0x423626,M.copper,12,.0085);
      rod(p(s*.131),p(s*.171),.0085,0x3c3123,M.copper,12,.0007)
    }
  })
}
// The square capacity measure inside an open, stone hip-and-gable shelter.
// The ridge, hips and narrow rolls are sculpted in the same stone as the
// freestanding pillars, with the gilded vessel visible between them.
function shrineRoof(y){
  const w=.983,d=.913,k=M.marble;
  const shape=(x,t)=>[x,y+.293*t*(.576+.424*t)+.079*Math.max(0,abs(x)/w-.52)**2/.23*(1-t),d*(1-t)];
  for(const sign of signs)place(0,0,0,sign===1?0:PI,()=>{
    for(let i=0;i<20;i++){
      const X=-w+i*w/10,Y=X+w/10;
      let a=shape(X,0),b=shape(Y,0);
      quad(add(a,[0,-.071,0]),add(b,[0,-.071,0]),b,a,pale,k);
      for(let j=0;j<6;j++){
        const t=(j+1)/6,u=(a,b)=>a*(1-b*.39),v=min(1,t/.49);
        const p=shape(u(X,v),t),q=shape(u(Y,v),t);
        quad(a,b,q,p,middle,k);a=p;b=q
      }
    }
    for(let i=-10;i<=10;i++){
      const x=w*i/10;
      const end=abs(i)<=6?1:.49*(w-abs(x))/(.39*w);
      if(end<.04)continue;
      let p=shape(x,0);
      for(let j=1;j<=6;j++){
        const q=shape(x,end*j/6);
        rod(p,q,.031,pale,k,6);p=q
      }
      ball(x,shape(x,0)[1]-.018,d,.039,.037,.034,C.stone,k,6)
    }
    // Side skirts and the small triangular tympanum above the hips.
    place(0,0,0,PI/2,()=>{
      const pt=(s,t)=>[s*d*(1-t*.49),y+.113*t+.078*(1-t)*Math.pow(abs(s),4),w*(1-.39*t)];
      for(let j=0;j<14;j++){
        const a=-1+j/7,b=a+1/7;
        quad(pt(a,0),pt(b,0),pt(b,1),pt(a,1),middle,k);
        rod(pt(a,0),pt(a,1),.027,pale,k,6);
        const u=pt(a,0),v=pt(b,0);
        quad(add(u,[0,-.069,0]),add(v,[0,-.069,0]),v,u,pale,k);
      }
      triangle(pt(-1,1),pt(1,1),[0,y+.293,w*.61],middle,k);
      for(const s of signs){
        const e=pt(s,1);
        rod(pt(s,0),e,.056,C.stone,k,8);
        rod(e,[0,y+.308,w*.61],.043,pale,k,7);
      }
    })
  });
  box(0,y+.262,0,1.317,.107,.116,pale,k);
  for(const s of signs)sweep([[s*.545,y+.313,0],[s*.626,y+.38,0],[s*.636,y+.439,0],[s*.598,y+.464,0]],.04,C.rail,k,7,2)
}
export function measure(x,y,z){
  obstacle(x,y,z,1.881,1.885);shadowFoot(x,z,2.063,2.083,.836);
  place(x,y,z,0,()=>{
    const k=M.marble;
    const layers=[[.0,1.694,.107],[.104,1.582,.128],[.23,1.437,.081],[.31,1.36,.259],
      [.561,1.43,.123],[.68,1.589,.143],[.819,1.664,.095],[.911,1.439,.131],
      [1.035,.887,.586],[1.618,1.207,.184],[1.794,1.492,.131],[1.918,1.683,.103]];
    for(const [Y,w,h] of layers)box(0,Y,0,w,h,w,Y>.88?pale:C.stone,k);
    for(let i=0;i<4;i++)place(0,0,0,i*PI/2,()=>{
      for(const [Y,w,h] of [layers[3],layers[5],layers[8],layers[9]]){
        front(0,Y,w*.5+.002,w,h,C.rail,M.raisedStone,Y<1?3:1,Y<1?1:1.55)
      }
      for(const j of [0,1,2])for(let n=0;n<12;n++){
        const w=j===2?1.296:1.459;
        const z=w/2,x=w*((n+.5)/12-.5);
        box(x,[.178,.601,1.718][j],z,w*.061,.092,.144,j===1?middle:pale,k,.917)
      }
      {
        const s=1;
        box(.55*s,2.001,.55,.12,.941,.12,pale,k);
        box(.55*s,2.01,.55,.154,.068,.154,C.rail,k);
        box(.55*s,2.871,.55,.166,.074,.166,C.stone,k);
      }
      box(0,2.897,.55,1.297,.153,.17,C.stone,k);
      front(0,2.903,.637,1.252,.145,pale,M.raisedStone,3,1,.95);
      box(0,3.012,.648,1.621,.083,.237,pale,k)
    });
    box(0,2.021,0,.682,.738,.679,0x946335,M.vermeil);
    for(const y of [2.023,2.713])box(0,y,0,.751,.049,.747,0xd39844,M.vermeil);
    for(const a of signs){
      box(.372*a,2.228,0,.121,.394,.156,0xb47c39,M.vermeil);
      front(0,2.157,a*.341,.548,.444,C.paint,M.filigree,1,1,.749)
    }
    box(0,3.063,0,1.705,.124,1.603,C.stone,k);
    shrineRoof(3.192)
  })
}
