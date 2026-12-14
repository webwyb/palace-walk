// Qianlong-period window and door frames. Geometry carries the timber thickness,
// hinges, carved sills and tenons. Fine muntins are filtered in the shader.
import {TAU,abs,min,max,sin,cos,place,box,ball,quad,front,cyl,sweep,instance,detail,M,C} from './masonry.js';
const sides=[-1,1], lacquer=0x9b2717, edge=0xb43b22, seam=0x421913;
function loop(x,y,z,r){
  const ring=[];
  for(let i=0;i<20;i++)ring.push([x+r*cos(i*TAU/20),y+r*sin(i*TAU/20),z]);
  sweep(ring,r*.135,C.brass,M.bronze,6,1,true)
}
function rails(w,h,s,n,bottom,top){
  box(0,.01,0,w,.137*s,.31*s,seam,M.wood);
  box(0,top-.059*s,.063*s,w,.13*s,.215*s,edge,M.wood);
  box(0,h-.136*s,.059*s,w,.146*s,.197*s,edge,M.wood);
  for(let i=0;i<=n;i++){
    const t=i/n-.5;
    const thickness=(i===0||i===n?.16:i*2===n?.13:.084)*s;
    box(t*w,bottom,.084*s,thickness,h-bottom,.163*s,lacquer,M.wood);
  }
  detail(70,()=>{
    for(let i=1;i<n;i++){
      const x=w*(i/n-.5);
      box(x,bottom,.172*s,.024*s,top-bottom,.021*s,0x732119,M.wood);
    }
    for(let t of [top,h-.152*s]){
      box(0,t+.064*s,.179*s,w,.019*s,.03*s,0xd58443,M.bronze)
    }
  })
}
function transom(w,y,h,s,n){
  front(0,y,.031*s,w,h,C.paint,M.diamond,Math.round(w/(.183*s)),h/(.222*s),.91,.73);
  for(let i=1;i<n;i++)box((i/n-.5)*w,y,.098*s,.107*s,h,.207*s,edge,M.wood)
}
function masonry(w,b,s){
  box(0,.012,0,w,b,.081*s,0xa83323,M.plaster,.81);
  box(0,0,.033*s,w,.272*s,.188*s,0x877668,M.stone,.86);
  box(0,b-.146*s,.087*s,w,.149*s,.4*s,0x9d8e7c,M.marble);
  box(0,b,.101*s,w,.124*s,.36*s,0x7f2116,M.wood);
}
export function casement(w,h,s,barred,n=4,lattice=M.trihex){
  const low=min(1.33*s,h*.261),rail=h*.805;
  masonry(w,low,s);
  const mid=(low+rail)*.5;
  front(0,low,.039*s,w,rail-low,C.paint,barred?M.paper:lattice,
    Math.round(w/(s*(barred?.156:.234))),(rail-low)/(.234*s),.868,.794);
  rails(w,h,s,n,low,rail);
  transom(w,rail,h-rail,s,barred?3:n);
  if(barred){
    box(0,mid-.073*s,.085*s,w,.149*s,.241*s,edge,M.wood);
    box(0,mid+.001*s,.21*s,w,.022*s,.021*s,seam,M.wood);
    detail(62,()=>{
      for(let j=0;j<n;j++){
        const c=w*((j+.5)/n-.5);
        for(let side of sides){
          const x=c+side*w/n*.29;
          box(x,mid-.14*s,.203*s,.084*s,.321*s,.031*s,0x624837,M.copper);
          cyl(x,mid-.119*s,.241*s,.035*s,.269*s,C.brass,M.bronze,6);
          ball(x,mid+.154*s,.232*s,.043*s,.048*s,.044*s,C.gold,M.gold,5)
        }
      }
    })
  }
}
function handles(s,y){
  detail(111,()=>{
    for(const a of sides){
      const x=a*.17*s;
      ball(x,y,.155*s,.144*s,.138*s,.053*s,C.brass,M.bronze,9);
      ball(x,y,.191*s,.053*s,.046*s,.054*s,C.gold,M.gold,8);
      loop(x,y-.092*s,.249*s,.104*s)
    }
  })
}
function boards(w,h,s){
  const a=min(2.897*s,w*.55),top=h*.79;
  const b=(w-a)/2;
  for(const t of sides){
    place(t*(w-b)*.5,0,0,0,()=>casement(b,h,s,true,1));
    box(t*a*.25,0,.039*s,a*.495,top,.123*s,lacquer,M.wood);
    box(t*(a*.5-.062*s),0,.1*s,.186*s,top,.289*s,edge,M.wood);
    detail(84,()=>{
      for(let i=0;i<4;i++)box(t*(i/4)*a*.5,0,.106*s,.012*s,top,.013*s,seam,M.wood);
      for(const f of [.12,.39,.69,.932])box(t*(a*.5-.124*s),f*top,.153*s,.236*s,.109*s,.061*s,C.brass,M.bronze)
    })
  }
  transom(a,top,h-top,s,2);
  box(0,0,.093*s,a,.23*s,.311*s,0x732116,M.wood);
  box(0,top-.069*s,.13*s,a,.151*s,.294*s,0x7e2315,M.wood);
  handles(s,top*.451)
}
export function folding(w,h,s,n,lattice=M.trihex){
  const bottom=h*.275,top=h*.84;
  for(let i=0;i<n;i++){
    const x=(i/n-.5)*w,r=x+w/n,z=.047*s;
    // Each group of six has a full pair on the centre line.
    const index=i===n/2-1?1:i===n/2?2:i<n/2?0:3;
    quad([x,0,z],[r,0,z],[r,bottom,z],[x,bottom,z],C.paint,M.door,.25,.276,.87,.94,index*.25);
    quad([x,top,z],[r,top,z],[r,h,z],[x,h,z],C.paint,M.door,.25,.16,.9,.806,index*.25,.84)
  }
  front(0,bottom,.058*s,w,top-bottom,C.paint,lattice,Math.round(w/(.22*s)),(top-bottom)/(.22*s),.948,.76);
  rails(w,h,s,n,0,top);
  box(0,bottom-.052*s,.114*s,w,.107*s,.136*s,edge,M.wood);
  handles(s,bottom-.106*s)
}
// Front and rear screens need different opening patterns. This returns true
// for a solid bay too, so no unrelated six-panel door is placed over the wall.
export function joinery(name,side,i,n,span,recess,h,s){
  if(!name)return false;
  const library=name==='文华殿'||name==='武英殿';
  const imperial=name==='皇极殿',gate=name==='宁寿门'||name==='乾清门';
  const sleeping=name==='宁寿宫'||name==='坤宁宫';
  const study=name==='养心殿',queen=name==='慈宁宫'||name==='寿康宫';
  const ancestor=name==='奉先殿'||name==='奉先寝殿',pavilion=name==='箭亭';
  if(!library&&!imperial&&!gate&&!sleeping&&!study&&!queen&&!ancestor&&!pavilion)return false;
  const j=i-(n-1)*.5;
  if(side%2){
    if(j===0&&library){
      const a=min(h*.614,span*.81);
      place(0,h*.224,0,0,()=>{
        front(0,0,.04*s,a,a,C.paint,M.trihex,16,16);
        for(const t of sides){
          box(t*a*.5,-.05*s,.071*s,.109*s,a+.1*s,.157*s,lacquer,M.wood);
          box(0,(t+1)*.5*a-.054*s,.075*s,a+.074*s,.106*s,.171*s,lacquer,M.wood);
        }
      })
    }
    return true
  }
  const end=i===0||i===n-1;
  const cap=span*n*.5-recess-.224*s;
  if(cap<=0)return true;
  if(name==='坤宁宫'&&end)return true;
  const w=end?span-recess-.224*s:span;
  if(w<.6)return true;
  const x=j*span+(end?Math.sign(j)*(w-span)*.5:0);
  place(x,0,0,0,()=>{
    if(ancestor||pavilion){
      if(pavilion?(!side||!end):abs(j)<=2){
        if(pavilion||side===(name==='奉先殿'?0:2))folding(w,h,s,w>3.9?6:4)
      }else casement(w,h,s,false,4);
      return
    }
    if(queen){
      if(end)casement(w,h,s,false,4,M.diamond);
      else folding(w,h,s,4,M.diamond);
      return
    }
    if(gate){
      if(!side&&abs(j)>1)casement(w,h,s,false,4);
      return
    }
    if(side&&imperial&&abs(j)>1)return;
    if(sleeping&&!side&&j===1){boards(w,h,s);return}
    const door=library?j===0:study?j===-3||j===0:imperial||side?abs(j)<=1:false;
    if(door)folding(w,h,s,j===0||library?6:4);
    else casement(w,h,s,sleeping,end&&w<2.77?2:4)
  });
  return true
}
// Interlinked gilded rings hung beneath the beams at Ningshou.
export function linkingRings(w,h,z,n,s){
  const pitch=w/n;
  detail(98,()=>{
    for(let i=0;i<n;i++)place((i-(n-1)*.5)*pitch,h,z,0,()=>instance('linked-corbel',s,99,()=>{
      box(0,-.624,.108,3.98,.081,.133,C.brass,M.gold);
      box(0,-.117,.108,4.478,.073,.154,C.gold,M.gold);
      for(let j=-5;j<=5;j++){
        const x=j*.359;
        loop(x,-.363,.143+(j%2)*.054,.225);
        ball(x,-.357,.146,.066,.059,.034,C.gold,M.gold,6);
        for(let k of [-1,1]){
          const path=[];
          for(let a=0;a<9;a++){
            const t=a*.39;
            path.push([x+.124*sin(t)*k,-.363+.153*cos(t),.163])
          }
          sweep(path,.017,C.gold,M.gold,4)
        }
      }
    },45))
  })
}
