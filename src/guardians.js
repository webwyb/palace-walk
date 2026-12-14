import {PI,TAU,sin,cos,min,max,abs,clamp,mix,place,detail,quad,box,cyl,front,lathe,beam,ball,rod,sweep,ring,C,M,tone,ao,obstacle} from './masonry.js';
const sides=[-1,1];

// The head is modelled in layers. The curly mane sweeps back around a broad
// forehead, a pair of flaring nostrils, brows, fangs and an open jaw.
export function mask(s,c,kind,full=true){
  const pt=([x,y,z,r])=>[x*s,y*s,z*s,r===undefined?undefined:r*s];
  const high=tone(c,1.203),dark=tone(c,.576),deep=tone(c,.296);
  const orb=(x,y,z,a,b,d,v=c,n=10)=>ball(x*s,y*s,z*s,a*s,b*s,d*s,v,kind,n);
  const line=(pts,w,v=c,n=7,a=2)=>sweep(pts.map(pt),w*s,v,kind,n,a);
  orb(0,0,-.074,.674,.672,.614,c,16);
  orb(0,-.276,.292,.556,.317,.35,c,12);
  orb(0,-.133,.51,.493,.155,.251,deep,13);
  orb(0,-.247,.626,.403,.118,.218,dark,11);
  orb(0,.176,.393,.532,.259,.203,c,13);
  orb(0,.087,.58,.205,.226,.199,c,13);
  orb(0,.105,.738,.253,.122,.138,high,12);
  for(let d of sides){
    const cheek=(pts,r,col,n=7,smooth=2)=>line(pts.map(([x,...t])=>[x*d,...t]),r,col,n,smooth);
    orb(d*.472,-.05,.34,.21,.232,.202,c,11);
    orb(d*.268,.005,.593,.229,.144,.186,c,10);
    orb(d*.256,.211,.47,.193,.165,.129,dark,12);
    orb(d*.255,.207,.548,.136,.123,.114,high,11);
    orb(d*.244,.204,.637,.067,.079,.047,dark,9);
    orb(d*.23,.231,.667,.027,.026,.023,high,7);
    orb(d*.135,.074,.812,.066,.056,.071,deep,9);
    cheek([[.024,.291,.544,.092],[.21,.34,.519,.136],[.396,.389,.476,.106],[.53,.435,.291,.087],[.584,.357,.25,.034]],.069,c,9,3);
    cheek([[.045,.289,.636,.036],[.226,.355,.608,.074],[.382,.42,.528,.043],[.533,.514,.338,.012]],.055,high);
    cheek([[.017,.079,.739,.038],[.102,.139,.82,.057],[.176,.126,.826,.05],[.21,.052,.788,.023]],.03,c);
    cheek([[0,-.07,.744,.044],[.151,-.047,.79,.066],[.324,-.076,.736,.043],[.511,-.051,.543,.066],[.548,.023,.47,.035]],.04,high);
    cheek([[.044,-.277,.778,.066],[.256,-.249,.761,.089],[.386,-.191,.654,.07],[.531,-.116,.545,.036]],.08,c);
    cheek([[.306,-.072,.738,.047],[.313,-.141,.759,.035],[.274,-.193,.769,.008]],.05,high,8,2);
    cheek([[.371,-.226,.68,.052],[.411,-.169,.711,.024],[.409,-.12,.703,.006]],.048,high);
    cheek([[.49,.051,.327,.16],[.668,.208,.057,.127],[.728,.451,-.039,.079],[.582,.503,.133,.035]],.099,c);
    for(let i=0;i<5;i++){
      const h=.052*i;
      cheek([[.449,.061-h,.556,.029],[.554,.045-h,.457,.059],[.628,-.009-h,.33,.041],[.639,-.12-h,.233,.011]],.033,i%2?c:high,6,2)
    }
    for(let j=0;j<3;j++){
      const x=j*.073;
      cheek([[.09+x,.367,.479,.054],[.192+x,.497,.398,.087],[.278+x,.552,.231,.04],[.287+x,.64,.155,.012]],.053,high);
      orb(d*(.047+j*.079),-.099,.746,.052,.053,.043,high,7)
    }
  }
  for(let k=-3;k<=3;k++){
    const x=k*.082;
    line([[x,-.274,.655,.063],[x*1.22,-.364,.615,.078],[x*.937,-.526,.581,.055],[x*.82,-.616+abs(k)*.04,.474,.013]],.047,k%2?c:high)
  }
  if(!full)return;
  // Concentric rolls on the crown and two cheek-side spirals.
  for(let j=0;j<6;j++){
    const pitch=-.817+j*.445;
    const ringR=.698*cos(pitch);
    const y=.717*sin(pitch);
    const count=Math.floor(13*cos(pitch)+2);
    for(let k=0;k<count;k++){
      const angle=(k+.5*(j%2))*TAU/count;
      const z=ringR*cos(angle);
      if(z>.269&&y<.51)continue;
      const x=ringR*sin(angle);
      place(x*s,y*s,(z-.123)*s,angle,()=>{
        const r=.167+.012*sin(361*j+k*11);
        orb(0,0,0,r,r*.973,r,c,8);
        detail(62,()=>{
          const pts=[];
          for(let i=0;i<14;i++){
            const t=i*.687+.48,a=r*(1-i/15);
            pts.push([cos(t)*a,sin(t)*a,r*(.42+.716*(i/13)**.5),.041-i*.00141])
          }
          line(pts,.032,high,5,1)
        })
      })
    }
  }
}
function stoneBase(s,c,metal){
  const w=2.69*s,d=2.93*s;
  for(const [y,h,r,col] of [[0,.212,.04,C.block],[.212,.132,-.104,C.rail],[.344,.17,-.206,C.stone],[.514,.116,-.301,C.bright],[.63,.379,-.408,C.block],[1.01,.087,-.324,C.stone],[1.097,.126,-.232,C.stone],[1.223,.188,-.092,C.bright],[1.411,.131,.068,C.rail]]){
    box(0,y*s,0,w+r*s,h*s,d+r*s,col,M.stone,.94,false)
  }
  for(let j=0;j<4;j++)place(0,0,0,j*PI*.5,()=>{
    const W=j%2?d:w,D=j%2?w:d;
    front(0,.662*s,D*.5-.202*s,W-.461*s,.324*s,C.paint,M.rail,1);
    for(let i=0;i<9;i++){
      const x=((i+.5)/9-.5)*(W-.231*s);
      ball(x,1.324*s,D*.5-.053*s,.117*s,.115*s,.08*s,C.rail,M.plain,6)
    }
    box(0,1.535*s,D*.373,W*.763,.468*s,.092*s,c,metal);
    front(0,1.56*s,D*.373+.05*s,W*.722,.416*s,C.paint,M.castPattern,3);
    for(let k of [-1,1])box(0,(k===1?1.98:1.55)*s,D*.373+.043*s,W*.802,.046*s,.095*s,c,metal)
  });
  box(0,1.54*s,0,w*.765,.471*s,d*.74,tone(c,.7),metal);
  box(0,2.01*s,0,w*.84,.082*s,d*.846,c,metal);
  const corners=[[-.548*s,2.105*s,d*.436],[.548*s,2.105*s,d*.436],[0,1.57*s,d*.449]];
  quad(corners[0],corners[1],[.004*s,1.57*s,d*.449],corners[2],C.paint,M.castPattern)
}
export function guardian(x,y,z,s=1,gilded=false){
  const c=gilded?0xb38038:0x44483d,high=tone(c,1.31),dark=tone(c,.71);
  const metal=gilded?M.vermeil:M.copper;
  const male=x>0;
  const sign=male?-1:1;
  obstacle(x,y,z,2.886*s,3.124*s);ao(x,z,2.84*s,3.26*s,.85);
  place(x,y,z,.063*sign,()=>{
    const orb=(x,y,z,a,b,d,v=c,n=9)=>ball(x*s,y*s,z*s,a*s,b*s,d*s,v,metal,n);
    const line=(pts,r,col=c,n=8,smooth=2)=>sweep(pts.map(([x,y,z,w])=>[x*s,y*s,z*s,w==null?undefined:w*s]),r*s,col,metal,n,smooth);
    stoneBase(s,c,metal);
    orb(0,2.642,-.25,.706,.72,.91,c,14);
    orb(0,3.244,.065,.719,.793,.672,c,15);
    orb(0,3.605,.1,.79,.606,.686,c,15);
    orb(0,3.835,.148,.64,.742,.613,c,12);
    line([[0,2.53,-.78,.154],[.638,2.41,-.824,.18],[.86,2.827,-.904,.112],[.762,3.05,-.644,.087],[.602,2.938,-.564,.046]],.13);
    for(const dir of sides){
      const onBall=dir===sign;
      const pawY=onBall?(male?2.862:2.687):2.235;
      orb(dir*.562,2.623,-.535,.466,.587,.466,c,10);
      orb(dir*.623,2.253,-.146,.372,.231,.419,c,11);
      orb(dir*.59,3.48,.18,.39,.455,.472,c,12);
      line([[dir*.589,3.526,.16,.339],[dir*.693,3.242,.234,.273],[dir*.637,2.909+(onBall?.215:0),.555,.255],[dir*.632,pawY+.118,.756,.203]],.266,c,11,3);
      orb(dir*.633,pawY,.85,.348,.198,.315,c,12);
      for(let j=-1.5;j<=1.5;j++){
        const p=dir*.617+j*.163;
        orb(p,pawY-.028,.996,.128,.145,.22,high,8);
        line([[p,pawY-.015,1.145,.066],[p,pawY-.054,1.218,.059],[p,pawY-.159,1.223,.009]],.046,high,6,2);
        orb(p,pawY+.081,.945,.083,.086,.132,c,8)
      }
    }
    if(male){
      const X=sign*.62;
      orb(X,2.445,.808,.395,.376,.403,dark,14);
      for(let j=0;j<6;j++){
        const a=j*PI/6;
        ring([s*X,2.453*s,.808*s],[s*.407*cos(a),s*.391*sin(a),0],[0,0,s*.412],s*.0165,high,metal,15,5)
      }
      ring([s*X,2.453*s,.808*s],[s*.374,0,0],[0,s*.369,0],.025*s,c,metal,17,5);
    }else{
      orb(.625,2.355,.731,.326,.266,.38,c,11);
      place(.555*s,2.368*s,1.016*s,-.6,()=>mask(.392*s,c,metal,false));
      for(let k of sides)orb(.645+k*.22,2.447,.88,.084,.144,.143,c,7)
    }
    // A broad collar chases down over the shoulders, with a central bell.
    for(let j=0;j<3;j++){
      const pts=[];
      for(let k=0;k<23;k++){
        const a=k*TAU/23;
        pts.push([.861*sin(a)*s,s*(3.541+.092*j-.322*cos(a)),s*(.092+.735*cos(a))])
      }
      sweep(pts,.056*s,j===1?c:high,metal,6,1,true)
    }
    for(let k=-10;k<=10;k++){
      const a=k*PI/20;
      orb(.851*sin(a),3.639-.318*cos(a),.105+.773*cos(a),.078,.069,.061,k%2?high:dark,7)
    }
    ring([0,3.174*s,.856*s],[.133*s,0,0],[0,.124*s,0],.028*s,high,metal);
    orb(0,2.987,.858,.172,.177,.177,high,11);
    cyl(0,2.984*s,.858*s,.185*s,.035*s,c,metal,13);
    orb(0,2.881,1.002,.066,.022,.021,dark,7);
    place(0,4.264*s,.29*s,.248*sign,()=>mask(1.088*s,c,metal));
  })
}
