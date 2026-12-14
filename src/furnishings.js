import {PI,TAU,sin,cos,min,max,sqrt,abs,mix,add,sub,cross,unit,place,instance,detail,quad,box,cyl,front,lathe,beam,ball,rod,sweep,ring,C,M,tone,ao,obstacle,shadowFoot} from './masonry.js';
const sides=[-1,1];
const oxidized=0x465348,sheen=0x657063,shadow=0x28362e;
const side=[1,0,0];
function tripod(gilt=false){
  const c=gilt?0xaf772d:oxidized,m=gilt?M.vermeil:M.copper,edge=gilt?0xd89a41:sheen;
  // Three qilin feet leave the underside of the vessel open.
  for(let i=0;i<3;i++)place(0,0,0,TAU*i/3,()=>{
    sweep([[0,.278,.479,.087],[0,.352,.433,.11],[0,.492,.376,.076],[0,.671,.421,.123],[0,.83,.44,.155]],.12,c,m,9,2);
    ball(0,.307,.456,.15,.06,.153,c,m,9);
    for(let d of sides)ball(d*.062,.306,.554,.061,.071,.091,edge,m,6)
  });
  lathe(0,0,0,[[.662,.214,.58],[.691,.397,.68],[.787,.537,.87],[.877,.561],[.964,.537],[1.257,.524],[1.383,.487],[1.429,.416],[1.594,.419],[1.611,.534],[1.691,.554],[1.745,.464],[1.771,.413]],c,m,21);
  lathe(0,.964,0,[[0,.54],[.323,.536]],gilt?0xd69932:C.paint,gilt?M.vermeil:M.castPattern,23,false);
  for(const [h,r,v] of [[.809,.545,.04],[.916,.568,.032],[1.251,.547,.037],[1.333,.533,.026],[1.424,.484,.033],[1.539,.47,.026],[1.621,.592,.063]]){
    cyl(0,h,0,r,v,edge,m,21)
  }
  // An upturned lid and vented collar, with a clustered knob.
  lathe(0,1.73,0,[[0,.481],[.065,.537],[.147,.513],[.26,.396],[.337,.256],[.381,.211],[.397,.253],[.448,.284],[.485,.19],[.586,.131],[.676,.157],[.791,.072],[.854,.029]],c,m,22);
  for(let i=0;i<14;i++)place(0,0,0,i*TAU/14,()=>{
    ball(0,1.886,.493,.05,.058,.022,0x151d17,m,6);
    sweep([[.109,1.819,.53,.024],[.079,1.925,.458,.022],[.044,2.016,.366,.022],[.032,2.088,.233,.014]],.022,edge,m,5);
    ball(0,.867,.547,.051,.041,.039,c,m,6)
  });
  for(let a of sides){
    const p=[[.458,1.207],[.603,1.323],[.692,1.606],[.73,1.858],[.712,1.976],[.572,1.957],[.526,1.854],[.513,1.642]];
    for(let j=1;j<p.length;j++){
      const pt=i=>[p[i][0]*a,p[i][1],0];
      beam(pt(j-1),pt(j),.073,.075,c,m)
    }
    sweep(p.map(([x,y])=>[a*x,y,.035]),.029,edge,m,6);
    ball(a*.589,1.932,.009,.067,.067,.073,c,m,7);
    ball(.469*a,1.24,0,.085,.107,.166,c,m,8)
  }
}
function pedestal(s,h=.3){
  lathe(0,0,0,[[0,.751*s],[.211*h*s,.752*s],[.345*h*s,.68*s],[.636*h*s,.649*s,.822],[.688*h*s,.692*s],[.899*h*s,.729*s],[h*s,.721*s]],C.stone,M.marble,10)
}
export function burner(x,y,z,s=1,metal=C.bronze){
  obstacle(x,y,z,s*1.323,s*1.323);
  if(y>1)shadowFoot(x,z,1.514*s,1.514*s,.913,true);else ao(x,z,1.37*s,1.38*s,.58);
  place(x,y,z,0,()=>{
    pedestal(s);
    const gilt=metal===C.brass;
    // The simple silhouette stays in the distant views.
    const profile=[[.754,.376,.682],[.818,.471],[1.35,.467],[1.471,.367],[1.67,.437],[1.765,.38],[1.827,.47],[2.015,.302],[2.117,.19],[2.34,.09],[2.49,.044]];
    lathe(0,0,0,profile.map(([v,r,g])=>[v*s,r*s,g]),metal===C.bronze?oxidized:metal,gilt?M.vermeil:M.copper,9);
    for(let i=0;i<3;i++){
      const a=i*TAU/3;
      rod([s*sin(a)*.432,.291*s,s*cos(a)*.432],[s*sin(a)*.374,s*.836,s*cos(a)*.374],.065*s,gilt?0xa57431:oxidized,gilt?M.vermeil:M.copper,6,.086*s)
    }
    instance(gilt?'incense-gold':'incense',s,125,()=>tripod(gilt),58)
  })
}
function lionHandle(){
  // Cast animal-mask escutcheon. A separate ring casts a shadow on the vat.
  const c=0xb68940,hi=0xd5a657,k=M.vermeil;
  ball(0,0,0,.231,.208,.153,c,k,13);
  ball(0,-.068,.091,.156,.095,.102,c,k,10);
  ball(0,-.085,.137,.096,.033,.081,0x52351c,k,9);
  ball(0,.015,.154,.096,.062,.059,hi,k,9);
  for(let d of sides){
    ball(.09*d,.062,.132,.061,.064,.043,0x66421e,k,8);
    ball(.092*d,.059,.165,.045,.043,.039,hi,k,8);
    ball(.073*d,-.027,.158,.076,.059,.055,c,k,8);
    sweep([[.014*d,.092,.146],[.097*d,.138,.141],[.183*d,.085,.108],[.192*d,-.053,.092]],.03,hi,k,6,2);
    sweep([[.147*d,.125,.043],[.254*d,.203,.016],[.203*d,.031,.023]],.042,c,k,7,2)
  }
  for(let i=0;i<13;i++){
    const t=i*TAU/13;
    ball(.217*sin(t),.175*cos(t),.053,.05,.049,.048,hi,k,7)
  }
  ring([0,-.306,.174],[.214,0,0],[0,.218,0],.033,c,k,24,8);
  ring([0,-.304,.175],[.197,0,0],[0,.204,0],.013,hi,k,24,6)
}
export function vat(x,y,z,s=1){
  obstacle(x,y,z,s*2.39,s*2.21);
  if(y>1)shadowFoot(x,z,2.1*s,2.105*s,1,true);else ao(x,z,s*2.23,s*2.17,.77);
  place(x,y,z,0,()=>{
    const k=M.vermeil,c=0xa07437;
    lathe(0,0,0,[[0,1.061*s,.76],[.074*s,1.062*s],[.119*s,1.025*s],[.164*s,1.05*s],[.208*s,1.023*s]],C.stone,M.marble,17);
    const profile=[[0,.699,.417],[.068,.726,.79],[.14,.759],[.415,.879],[.764,1.028],[1.048,1.093],[1.232,1.096],[1.395,1.059],[1.498,.94],[1.526,.876,.69],[1.582,.878],[1.597,.945],[1.681,.967],[1.716,.952],[1.718,.814],[1.674,.792,.7],[1.541,.78,.26],[1.46,.89,.16]];
    lathe(0,.211*s,0,profile.map(([v,r,a])=>[v*s,r*s,a]),c,k,32,false);
    cyl(0,1.662*s,0,.903*s,.029*s,0x302a1d,M.bronze,27);
    detail(98,()=>{
      lathe(0,0,0,[[1.809*s,.944*s],[1.819*s,.973*s],[1.852*s,.953*s]],0xba873d,k,29,false);
      lathe(0,0,0,[[.234*s,.698*s],[.265*s,.745*s],[.299*s,.744*s]],0x886231,k,23,false)
    });
    for(const a of sides){
      place(a*1.078*s,1.406*s,0,a*PI*.5,()=>{
        ball(0,0,.017*s,.158*s,.162*s,.079*s,0x9a6f2e,k,8);
        instance('escutcheon',s,79,lionHandle,60)
      })
    }
  })
}
function podium(w,d){
  const c=C.stone;
  for(let [y,h,off,colour] of [[0,.124,.084,c],[.124,.061,.015,C.rail],[.181,.097,-.094,C.block],[.277,.129,-.174,c],[.405,.112,-.071,C.rail],[.517,.081,.017,c],[.597,.083,.061,C.bright]]){
    box(0,y,0,w+off,h,d+off,colour,M.marble,.965,false);
  }
  for(let i=0;i<4;i++)place(0,0,0,i*PI*.5,()=>{
    const W=i%2?d:w,D=i%2?w:d;
    front(0,.208,D*.5-.027,W-.14,.203,C.rail,M.raisedStone,2);
    for(let j=0;j<13;j++){
      const x=(j/12-.5)*(W-.19);
      ball(x,.476,.5*D-.065,.062,.068,.052,C.stone,M.marble,7)
    }
  })
}
function featheredCrane(){
  const c=0x36443f,k=M.copper;
  const bronze=(path,r,g=c)=>sweep(path,r,g,k,8,2);
  podium(1.088,1.166);
  lathe(0,.681,0,[[0,.474],[.066,.481],[.128,.38]],c,k,11);
  for(const a of sides){
    const x=.136*a,z=a*.102;
    bronze([[x,.783,z,.056],[x,.943,z,.027],[x,1.243,z-.036,.028],[x,1.46,z-.068,.051],[x,1.589,z-.032,.032],[x,1.839,z+.011,.064],[x,1.995,.091,.094]],.031);
    for(let j=-1;j<2;j++)bronze([[x,.861,z,.033],[x+.037*j,.827,z+.114,.024],[x+.142*j,.816,z+.232,.008]],.023)
  }
  ball(0,2.049,.011,.233,.306,.437,c,k,13);
  bronze([[0,1.947,-.392,.176],[0,2.126,-.08,.246],[0,2.171,.189,.214],[0,2.312,.368,.143],[0,2.576,.433,.084],[0,2.966,.392,.067],[0,3.239,.437,.069],[0,3.371,.568,.089]],.081);
  ball(0,3.383,.566,.112,.129,.149,c,k,11);
  ball(0,3.48,.54,.066,.059,.097,sheen,k,9);
  for(const a of sides){
    ball(a*.185,2.104,-.073,.107,.208,.343,oxidized,k,12);
    for(let j=0;j<9;j++){
      const y=2.27-j*.026;
      bronze([[a*.174,y,.129,.023],[a*(.21+.068*sin(j*.36)),y-.067,-.084,.031],[a*.229,y-.148,-.347,.029],[a*.154,y-.407,-.466,.023],[a*(.151-j*.011),y-.71,-.467+.117*sin(j*.3),.006]],.022,j%2?c:oxidized)
    }
    ball(a*.094,3.4,.581,.026,.031,.023,shadow,k,7)
  }
  rod([0,3.387,.631],[0,3.727,1.034],.061,c,k,8,.008);
  rod([0,3.36,.63],[0,3.696,1.028],.048,oxidized,k,8,.003)
}
function blackTortoise(){
  const k=M.copper,c=0x3e4d44;
  podium(1.372,1.594);
  ball(0,1.127,-.043,.621,.396,.808,c,k,17);
  lathe(0,.977,-.04,[[0,.57,.53],[.105,.651],[.164,.678],[.193,.626],[.371,.561],[.512,.367],[.571,.05]],oxidized,k,23,true,1.233);
  const surface=(x,z)=>[x,1.143+.413*sqrt(max(.012,1-(x/.662)**2-(z/.824)**2)),z-.04];
  for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++){
    const x=.336*i,z=.328*j+(i!==0?.155:0);
    if((x/.635)**2+(z/.764)**2>.91)continue;
    const points=[];
    for(let a=0;a<6;a++)points.push(surface(x+.21*cos(a*PI/3),z+.189*sin(a*PI/3)));
    sweep(points,.011,sheen,k,5,2,true)
  }
  for(let a of sides)for(let b of sides){
    sweep([[a*.385,1.086,b*.364,.174],[a*.5,.86,b*.482,.117],[a*.478,.761,b*.557,.117]],.115,c,k,8,2);
    for(let i=-1;i<=1;i++)ball(a*.488+i*.069,.732,b*.587,.06,.064,.121,oxidized,k,8)
  }
  sweep([[0,1.091,.52,.196],[0,1.153,.764,.145],[0,1.329,.846,.105],[0,1.624,.781,.089],[0,1.838,.834,.108],[0,1.948,.967,.129]],.109,c,k,10,3);
  ball(0,1.947,.993,.17,.148,.182,c,k,13);
  ball(0,1.98,1.107,.145,.096,.119,oxidized,k,12);
  for(let a of sides){
    ball(a*.122,1.995,1.044,.045,.046,.048,shadow,k,7);
    ball(a*.133,1.999,1.055,.031,.029,.03,sheen,k,7)
  }
}
export function crane(x,y,z,dir){
  obstacle(x,y,z,1.37,1.63);shadowFoot(x,z,1.155,1.18,.88,true);
  place(x,y,z,-dir*.716,featheredCrane)
}
export function tortoise(x,y,z,dir){
  obstacle(x,y,z,1.73,2.01);shadowFoot(x,z,1.505,1.72,.88,true);
  place(x,y,z,-dir*.684,blackTortoise)
}
