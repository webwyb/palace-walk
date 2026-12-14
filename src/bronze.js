// Fixed cast escutcheon and suspended ring on a single folded gate leaf.
// Distances here are in multiples of the radius of the back plate.
import {registerProfiles} from './focus.js';
import {Matrix4,Vector3} from 'three';
import {TAU,cos,sin,min,max,place,instance,detail,box,lathe,ball,rod,ring,sweep,C,M,hingeInstance,pack} from './masonry.js';
const gold=0xcb9038,bright=0xf2bc59,tarnish=0x875126,glaze=M.vermeil;
const face=M.gold,signs=[-1,1];
function boss(n=8){
  const first=pack.count;
  // Rounded gilded caps, with the narrow flat flange at the timber.
  const rings=[[.274,.003,.4],[.276,.03,.69],[.226,.054,.966],[.211,.117,1],[.142,.183,1],[.003,.226,1]];
  for(let i=-4;i<=4;i++)for(let j=0;j<rings.length;j++){
    const [r,z,o]=rings[j];
    for(let k=0;k<=n;k++){
      const a=TAU*k/n,x=cos(a),y=sin(a),v=j<=1?.02:j===2?.35:j===3?.566:j===4?.822:1;
      const radial=Math.sqrt(1-v*v);
      const idx=pack.v([i+x*r,y*r,z],[x*radial,y*radial,v],j<2?tarnish:j<4?gold:bright,glaze,k/n,j/6,o);
      if(k&&j)pack.quad(idx-n-2,idx-n-1,idx,idx-1)
    }
  }
  return Array.from({length:9},(_,i)=>({first:first+i*rings.length*(n+1),W:n,H:rings.length-1}))
}
function bronzeFace(){
  const oval=(x,y,z,a,b,c,k=gold)=>ball(x,y,z,a,b,c,k,glaze,9);
  oval(0,0,.052,1,1,.143,0x96662b);
  ring([0,0,.058],[.994,0,0],[0,.994,0],.061,gold,face,21);
  ring([0,0,.112],[.777,0,0],[0,.777,0],.021,bright,face,21);
  for(let i=0;i<16;i++){
    const a=TAU*i/16,x=cos(a),y=sin(a);
    rod([x*.813,y*.813,.146],[x*.932,y*.932,.118],.059,gold,glaze,6,.037)
  }
  oval(0,.026,.267,.646,.599,.263);
  oval(0,-.237,.446,.483,.149,.153,0x40250d);
  oval(0,.079,.501,.188,.297,.159,bright);
  oval(0,-.048,.596,.219,.136,.199,gold);
  for(let s of signs){
    const line=(p,r,c=gold)=>sweep(p.map(([x,y,z])=>[x*s,y,z]),r,c,glaze,6,2);
    oval(s*.255,.159,.467,.19,.149,.104,0x673915);
    oval(s*.254,.138,.509,.139,.11,.088,bright);
    oval(s*.227,.118,.582,.058,.06,.029,0x4c2914);
    line([[.056,.233,.606],[.23,.349,.551],[.439,.394,.43],[.566,.528,.19]],.081,bright);
    line([[.416,.202,.388],[.593,.414,.341],[.719,.382,.142],[.633,.102,.164]],.082);
    line([[.092,.261,.47],[.253,.62,.316],[.447,.641,.145]],.079);
    line([[.122,-.077,.638],[.344,.017,.527],[.527,-.138,.356],[.734,.029,.17]],.076,bright);
    line([[.367,-.145,.527],[.427,-.371,.341],[.236,-.449,.29]],.066);
    for(let j=0;j<3;j++){
      const b=j*.078;
      line([[.131,-.109-b,.617],[.324,-.037-b,.569],[.572,-.241-b,.21]],.03,bright)
    }
    oval(s*.114,-.065,.763,.049,.036,.025,0x482909);
    rod([s*.31,-.134,.526],[s*.246,-.291,.636],.046,bright,face,7,.011)
  }
  ring([0,-.286,.647],[0,.228,0],[0,0,.318],.088,bright,glaze)
}
function pendant(){
  ring([0,-.803,-.331],[.859,0,0],[0,.803,.331],.099,gold,glaze,29,9);
  ring([0,-.796,-.297],[.881,0,0],[0,.797,.331],.047,bright,face,29,6)
}

export function bronzeLeaf(x,y,z,a,w,h){
  place(x,y,z,-a*Math.PI*.5,()=>{
    const depth=min(w*.116,.134),v=depth*.51+.001;
    const u=-a*w*.5;
    box(u,.017,0,w,h,depth,0x932115,M.wood);
    const step=min(w*.10,h*.064);
    const rows=[.074,.172,.27,.368,.521,.622,.723,.824,.925];
    // The backs carry ledges. Studs only face the visitor in the doorway.
    for(let j=0;j<9;j++){
      const Y=h*rows[j];
      place(u,Y,v,0,()=>instance('nail-heads',step,58,boss,26,{distance:11,draw:()=>boss(16),register:registerProfiles}));
      if(j%2===0)box(u,Y-.071,-v,w*.989,.149,.115,0x781d12,M.wood)
    }
    detail(58,()=>{
      for(let d of signs){
        box(u,.032+(d>0?h-.086:0),v,w-.015,.052,.043,0x782417,M.wood);
        box(u+w*d*.47,.041,v,.04,h-.036,.034,0x781f13,M.wood);
      }
    });
    const radius=min(.177,w*.101,h*.0369);
    // Fitted in the gap between the fourth and fifth stud rows.
    const X=u-a*step*3,Y=h*.4445+.457*radius;
    place(X,Y,v,0,()=>{
      instance('bronze-escutcheon',radius,36,bronzeFace,32);
      place(0,-.276*radius,.834*radius,0,()=>hingeInstance(radius,pendant))
    })
  })
}
// The ring oscillates about a horizontal pivot. The first release arcs
// back to the plate, followed by two short, progressively quieter rebounds.
function angleAt(elapsed){
  const u=elapsed<.376?elapsed/.376:elapsed<.532?(elapsed-.376)/.156:(elapsed-.532)/.086;
  const peak=elapsed<.376?1.026:elapsed<.532?.209:.043;
  return u<0||u>=1?0:4*u*(1-u)*peak
}
export function makeRings(mounts){
  const active=new Set(),rotation=new Matrix4(),matrix=new Matrix4();
  const along=new Vector3(),target=new Vector3();
  for(const item of mounts){
    item.pivot=new Vector3().setFromMatrixPosition(item.rest);
    item.front=new Vector3(0,0,1).transformDirection(item.rest);
    item.angle=0;item.since=-Infinity
  }
  return {
    active, mountCount:mounts.length,
    hit(ray,limit){
      const o=ray.origin;
      for(const b of mounts){
        if(b.pivot.distanceToSquared(o)>64)continue;
        if(along.subVectors(o,b.pivot).dot(b.front)<-.026)continue;
        target.set(0,-.676,-.214).applyMatrix4(rotation.makeRotationX(-b.angle)).applyMatrix4(b.rest);
        const d=target.distanceTo(o);
        if(d>limit+.037||ray.direction.dot(along)>0)continue;
        if(ray.distanceToPoint(target)<b.radius*1.231+min(.077,.023*d))
          return {action:'knock',item:b,distance:d}
      }
    },
    knock(b,t,quiet){
      if(t-b.since<.316)return false;
      b.since=t;
      if(!quiet)active.add(b);
      return true
    },
    step(t){
      const redraw=active.size>0;
      for(const b of active){
        const dt=max(0,t-b.since);
        b.angle=angleAt(dt);
        matrix.multiplyMatrices(b.rest,rotation.makeRotationX(-b.angle));
        b.mesh.setMatrixAt(b.index,matrix);
        b.mesh.instanceMatrix.needsUpdate=true;
        if(dt>=.618)active.delete(b)
      }
      return redraw
    }
  }
}
