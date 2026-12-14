// Taihe Hall has the full procession on the eight inclined ridges of the
// double roof. Local +Z points down the ridge towards the outer corner.
// These small, hand-modelled clay figures share a shell for distant views.
import {TAU,sin,cos,place,instance,box,lathe,cyl,ball,sweep,ring,M,registerBeast} from './masonry.js';
const sides=[-1,1],kind=M.ceramicGold;
const gold=0xd88e2b,light=0xfab346,deep=0x995a23,glow=0xeca038,brown=0x663817;
const pins=[.966,.89,.844,.849,.832,.836,.834,.871,.842,.841,.861];
const mound=(x,y,z,rx,ry,rz,c=gold,n=9)=>ball(x,y,z,rx,ry,rz,c,kind,n);
const line=(points,r=.021,c=gold,n=6,smooth=2)=>sweep(points,r,c,kind,n,smooth);
function base(){
  // The socket hides the gap between the sloping hip tile and level paws.
  box(0,-.106,0,.285,.134,.579,deep,kind,.863);
  box(0,-.028,0,.321,.069,.617,gold,kind,.976);
  box(0,.026,0,.318,.018,.618,light,kind);
  for(const s of sides)line([[s*.136,.008,-.301],[s*.136,.008,.301]],.022,glow,6,1)
}
function curl(x,y,z,r,s,c=glow,loops=1.162){
  const pts=[];
  for(let i=0;i<11;i++){
    const a=TAU*loops*i/10,k=1-i*.083;
    pts.push([x+s*r*(1-k)*.48,y+r*k*cos(a),z+s*r*k*sin(a),r*(.344-.014*i)])
  }
  line(pts,.011,c,5,1)
}
function eyebrows(s,x,y,z,horse=false){
  const a=horse?.734:1;
  mound(s*x,y,z,.021*a,.026*a,.037*a,deep,8);
  mound(s*(x+.013*a),y,z+.005,.017*a,.018*a,.018*a,brown,9);
  mound(s*(x+.022*a),y+.008,z+.012,.007,.008,.008,light,7);
  line([[s*(x-.024),y+.037*a,z-.061,.008],[s*x,y+.032*a,z-.009,.017],[s*(x-.011),y+.013*a,z+.029,.01]],.012,light,5)
}
function plumes(s,x,y,z,span,drop,t){
  // Shoulder bulge, overlapping flight feathers and finer central quills.
  for(let i=0;i<6;i++){
    const f=i/5,v=x+span*(.88+.12*f),end=y+t-.163*f;
    line([[s*x,y,z,.024],[s*(x+.044),y+.066-.077*f,z-.111,.039],
      [s*(v-.022),end-.067,z-drop*.713,.023],
      [s*v,end+.073*(1-f),z-drop*(1-.277*f),.0025]],.024,i%2?gold:glow,5,2)
  }
  mound(s*(x+.007),y+.015,z-.07,.043,.081,.121,gold,9);
  for(let j=0;j<3;j++)for(let k=0;k<3-j;k++){
    const u=j*.034,v=k*.051;
    mound(s*(x+.044),y+.043-u,z-.044-v-.025*j,.015,.025,.033,(k+j)%2?glow:light,6)
  }
}
function phoenix(rider){
  const start=rider?.085:.061;
  place(0,0,start-.062,0,()=>{
    mound(0,.236,-.059,.121,.149,.209,gold,12);
    mound(0,.259,.091,.111,.166,.116,glow,10);
    line([[0,.242,.112,.105],[0,.336,.159,.079],[0,.447,.131,.052],[0,.541,.165,.06],[0,.563,.195,.065]],.08,gold,10,3);
    mound(0,.568,.181,.07,.079,.087,glow,11);
    line([[0,.562,.224,.051],[0,.549,.287,.032],[0,.519,.329,.004]],.04,gold,7);
    line([[0,.534,.207,.034],[0,.521,.281,.018],[0,.526,.305,.004]],.031,deep,7);
    for(let i=0;i<4;i++){
      const d=i*.019;
      line([[0,.589,.212-d,.026],[0,.66,.202-d,.023],[0,.693+.007*i,.159-.051*i,.008]],.023,i%2?light:gold,5)
    }
    const num=rider?4:7;
    for(let j=0;j<num;j++){
      const f=j/(num-1);
      const x=(f-.5)*.167,y=(rider?.483:.729)-.197*f;
      line([[x*.667,.245,-.151,.056],[x,.32,-.249,.048],[x*1.14,y-.051,-.32,.031],[x*1.11,y,-.294,.014],[x*.86,y+.016,-.242,.003]],.031,j%2?glow:gold,6,3);
      if(!rider)curl(x*1.1,y-.042,-.303,.029,j%2?-1:1,light)
    }
    for(const s of sides){
      line([[s*.046,.187,-.035,.051],[s*.054,.121,.019,.027],[s*.062,.079,-.04,.02],[s*.064,.051,.056,.031]],.039,deep);
      for(let j=-1;j<2;j++)line([[s*.064,.051,.02],[s*.072+.028*j,.047,.128+.014*j]],.012,glow,5,1);
      eyebrows(s,.059,.578,.211,true);
      plumes(s,.108,.269,.079,rider?.036:.064,.336,rider?.089:.168);
      if(!rider)line([[s*.031,.534,.175,.038],[s*.054,.443,.078,.018],[s*.047,.391,.038,.002]],.028,gold)
    }
  })
}
function cap(y,z,s,monk){
  const radius=monk?.121:.103;
  lathe(0,y+.031*s,z,[[0,radius*.98],[.027,radius+.016],[.053,radius],[.124,radius*.78],[.141,.053]],gold,kind,12,true,.891);
  cyl(0,y+.065,z,radius*.967,.019,glow,kind,12,.099);
  for(let i=0;i<11;i++){
    const a=TAU*i/11;
    line([[sin(a)*radius*1.04,y+.041,z+cos(a)*radius*.93,.009],[sin(a)*radius*.95,y+.119,z+cos(a)*radius*.842,.007],[sin(a)*.045,y+.171,z+cos(a)*.044,.004]],.008,glow,6,3)
  }
  ring([0,y+.061,z],[radius+.014,0,0],[0,0,(radius+.016)*.907],.009,deep,kind,18,6);
  ring([0,y+.047,z],[radius+.013,0,0],[0,0,(radius+.013)*.904],.007,light,kind,18,6);
  if(!monk)mound(0,y+.159,z,.037,.036,.034,light,9);
  else for(let j=-1;j<2;j++)line([[.065*j,y+.052,z+.091,.021],[.068*j,y+.11,z+.071,.017],[.075*j,y+.181-.021*Math.abs(j),z+.066,.003]],.021,light,5,2)
}
function immortal(){
  phoenix(true);
  // Long embroidered robe above the bird, clasped hands and turned hat.
  place(0,0,-.079,0,()=>{
    lathe(0,.298,0,[[0,.151],[.075,.152],[.111,.108],[.165,.086],[.262,.093],[.344,.074]],gold,kind,12);
    mound(0,.621,.009,.094,.069,.083,gold,15);
    ring([0,.631,.011],[.076,0,0],[0,-.013,.071],.013,light,kind,18,6);
    ring([0,.439,.009],[.096,0,0],[0,-.013,.092],.017,deep,kind,16,6);
    ring([0,.406,0],[.111,0,0],[0,-.011,.108],.012,glow,kind,16,6);
    for(let i=-3;i<=3;i++)line([[i*.011,.719,.086,.009],[i*.017,.684,.107,.008],[i*.013,.635,.128,.006],[i*.011,.594,.137,.001]],.009,glow,6,3);
    mound(0,.657,.026,.057,.076,.067,gold,14);
    mound(0,.73,.021,.082,.107,.079,glow,11);
    mound(0,.732,.094,.019,.022,.03,light,7);
    line([[0,.706,.082,.036],[0,.651,.121,.032],[0,.569,.134,.005]],.034,deep,7,3);
    cap(.763,.013,1,false);
    for(let s of sides){
      line([[s*.061,.583,-.003,.064],[s*.084,.497,.053,.069],[s*.058,.516,.127,.069],[s*.026,.57,.134,.041]],.051,glow,8);
      line([[s*.03,.608,.087,.019],[s*.031,.566,.134,.018],[s*.02,.536,.169,.004]],.023,gold);
      mound(s*.02,.584,.145,.029,.031,.026,light,8);
      mound(s*.079,.723,.013,.024,.033,.016,light,7);
      mound(s*.041,.749,.087,.018,.012,.014,brown,9);
      line([[s*.014,.766,.094,.005],[s*.049,.769,.082,.011],[s*.072,.766,.061,.003]],.008,glow,6);
      curl(s*.084,.72,.01,.023,s);
      line([[s*.054,.609,.017,.016],[s*.079,.555,.008,.015],[s*.088,.477,.094,.016],[s*.043,.553,.156,.006]],.008,light,6);
      line([[s*.077,.588,.043,.027],[s*.079,.542,-.107,.023],[s*.078,.606,-.197,.016],[s*.056,.594,-.239,.004]],.016,glow,6,3);
      line([[s*.092,.387,.01,.081],[s*.142,.341,.088,.058],[s*.154,.201,.01,.057],[s*.162,.167,.076,.032]],.067,gold,8);
      for(let j=0;j<3;j++){
        line([[s*.096,.449,-.021+j*.027,.013],[s*.129,.365,-.047+.037*j,.015],[s*.169,.293,-.064+.062*j,.007]],.012,light,5)
      }
    }
  })
}
function handsAndWings(){
  // The tenth figure is upright, with a simian face and a scarf.
  mound(0,.409,0,.119,.182,.098,glow,11);
  lathe(0,.231,0,[[0,.173],[.056,.144],[.104,.126]],gold,kind,11);
  for(let s of sides){
    line([[s*.06,.264,.021,.071],[s*.072,.178,.055,.057],[s*.082,.076,.021,.058]],.065,gold,8,2);
    mound(s*.082,.085,.081,.059,.053,.116,deep,9);
    mound(s*.082,.081,.166,.063,.043,.041,gold,9);
    cyl(s*.087,.163,.051,.068,.025,glow,kind,10);
    plumes(s,.069,.478,.02,.128,.344,.194);
    line([[s*.087,.507,0,.073],[s*.136,.451,.084,.061],[s*.108,.403,.148,.053],[s*.046,.444+.071*s,.169,.038]],.055,gold,8);
    mound(s*.045,.444+.071*s,.176,.05,.058,.049,glow,8);
    line([[s*.023,.547,.117,.037],[s*.129,.558,-.033,.035],[s*.083,.419,-.179,.033],[s*.126,.372,-.266,.006]],.037,light);
  }
  for(let i=0;i<9;i++){
    const a=i*TAU/9;
    line([[sin(a)*.127,.34,cos(a)*.127,.013],[sin(a)*.152,.281,cos(a)*.151,.011],[sin(a)*.173,.233,cos(a)*.173,.009]],.014,glow,6,3)
  }
  ring([0,.333,0],[.137,0,0],[0,.01,.125],.018,deep,kind,17,6);
  ring([0,.232,0],[.17,0,0],[0,0,.169],.012,light,kind,17,6);
  ring([0,.55,.013],[.122,0,0],[0,.014,.101],.018,light,kind,16,6);
  line([[-.167,.191,.234,.031],[.158,.661,.174,.031]],.03,deep,9,1);
  for(const [x,y,z] of [[-.168,.195,.234],[.162,.664,.174]])mound(x,y,z,.059,.067,.053,glow,9);
  mound(0,.645,.043,.123,.123,.091,gold,12);
  mound(0,.628,.117,.085,.057,.072,glow,9);
  for(let s of sides){
    eyebrows(s,.064,.677,.127);
    mound(s*.026,.648,.171,.021,.011,.023,deep,7);
    mound(s*.119,.656,.049,.033,.043,.025,glow,8)
  }
  mound(0,.611,.172,.074,.019,.02,brown,10);
  mound(0,.583,.142,.061,.027,.039,gold,10);
  cap(.684,.033,1,true)
}
function feet(k,s){
  const horse=k===4||k===5;
  const r=horse?.036:.049;
  const x=s*(horse?.081:.103);
  const a=s>0?.019:-.019;
  mound(x*.83,.237,-.113,horse?.064:.083,.151,.117,glow);
  line([[x*.74,.267,-.125,.083],[x,.179,-.059,r+.009],[x,.124,-.153,r-.004],[x,.066,-.139+a,r]],r,gold,7);
  line([[x*.68,.327,.121,.074],[x,.193,.148+a,r+.007],[x,.073,.181+a,r]],r,glow,7);
  for(const z of [.181+a,-.139+a]){
    mound(x,.071,z+.024,r+.02,.046,horse?.062:.081,horse?deep:gold);
    if(!horse)for(let j=-1;j<2;j++)mound(x+j*.029,.061,z+.072,.021,.022,.037,j?glow:light,6)
  }
}
function steed(wings){
  line([[0,.312,.106,.114],[0,.419,.103,.096],[0,.56,.091,.081],[0,.622,.14,.08]],.081,gold,11,3);
  line([[0,.619,.13,.083],[0,.586,.196,.077],[0,.521,.292,.061]],.078,glow,10,3);
  for(let j=0;j<8;j++){
    const t=j/7;
    line([[0,.645-.274*t,.081,.029],[0,.678-.24*t,.022-t*.066,.037],[0,.639-.263*t,-.072-t*.047,.004]],.025,j%2?gold:glow,6)
  }
  for(const s of sides){
    eyebrows(s,.065,.605,.183,true);
    mound(s*.034,.533,.327,.019,.012,.014,brown,6);
    line([[s*.043,.653,.103,.034],[s*.059,.716,.096,.022],[s*.076,.766,.064,.003]],.024,gold,6);
    line([[s*.067,.609,.162,.012],[s*.067,.538,.233,.014],[s*.054,.521,.298,.012]],.011,deep,5);
    if(wings)plumes(s,.117,.322,.127,.057,.376,.169);
    else for(let i=0;i<3;i++)curl(s*.129,.103+.038*i,.06-.114*i,.061,s,glow)
  }
  for(let i=-1;i<=1;i++)line([[i*.026,.318,-.121,.036],[i*.047,.344,-.231,.043],[i*.033,.247,-.311,.038],[i*.061,.13,-.274,.019],[i*.031,.108,-.229,.006]],.03,i?gold:glow,6)
}
function horn(s,x,y,z,ox,bull){
  line([[s*x,y,z,.046],[s*(x+.034),y+.062,z-.021,.034],[s*(x+ox),y+.086,z-(bull?.015:.079),.023],[s*(x+.832*ox),y+.171,z-(bull?-.026:.136),.004]],.046,glow,7,3);
  if(!bull)line([[s*(x+.026),y+.073,z-.018,.021],[s*(x+.057),y+.151,z-.024,.003]],.017,gold)
}
function head(k){
  const lion=k===3||k===6,ox=k===9;
  const length=lion?.223:.253;
  mound(0,.477,.121,.138,.141,.15,glow,12);
  mound(0,.421,length,.115,.068,.106,gold,10);
  mound(0,.385,length+.021,.094,.019,.087,brown,9);
  mound(0,.349,length,.105,.032,.094,glow,9);
  mound(0,.468,length+.059,.076,.047,.048,deep,9);
  for(let s of sides){
    mound(s*.036,.478,length+.093,.019,.016,.018,brown,7);
    eyebrows(s,.099,.516,.212);
    mound(s*.079,.389,.286,.012,.028,.014,light,6);
    line([[s*.093,.538,.114,.044],[s*.133,.596,.07,.043],[s*.16,.62,.045,.009]],.041,gold);
    if(k===1||ox)horn(s,.087,.544,.092,ox?.108:.038,ox);
    line([[s*.09,.434,.248,.021],[s*.153,.408,.193,.013],[s*.166,.376,.094,.007]],.017,light,6);
    if(lion||ox){
      for(let j=0;j<7;j++){
        const a=-1.342+j*.497;
        const x=s*(.098+.044*cos(a)),y=.466+.146*sin(a),z=.111-.114*cos(a);
        mound(x,y,z,.052,.052,.051,j%2?gold:deep);
        curl(x+s*.041,y,z,.037,s,light)
      }
      if(k===6){
        line([[s*.11,.493,.033,.037],[s*.152,.548,-.046,.029],[s*.103,.663,-.094,.008]],.035,gold,6);
        for(let i=0;i<3;i++)curl(s*.129,.293-i*.03,-.122+i*.091,.058,s)
      }
    }else{
      for(let i=0;i<4;i++){
        const f=i/3;
        line([[s*.132,.408+.113*f,.153,.028],[s*.141,.371+.141*f,.074,.032],
          [s*.153,.398+.137*f,-.014,.016],[s*.116,.462+.137*f,-.083,.004]],.026,i%2?gold:glow,6)
      }
    }
  }
  if(k===8)line([[0,.571,.187,.041],[0,.68,.191,.031],[0,.784,.258,.009],[0,.791,.282,.002]],.036,glow,8);
  if(k===1||k===7||ox){
    for(let i=-2;i<=2;i++)line([[i*.023,.333,.219,.026],[i*.04,.281,.201,.024],[i*.039,.221+.018*Math.abs(i),.168,.004]],.025,i%2?gold:light,5);
    for(let i=0;i<5;i++){
      const f=i/4;
      line([[0,.521-.155*f,.073-f*.259,.033],[0,.589-.075*f,.061-f*.26,.036],[0,.637-.077*f,-.019-f*.257,.003]],.031,glow,6)
    }
  }
}
function fish(){
  line([[0,.326,.153,.133],[0,.231,-.015,.145],[0,.198,-.179,.094],[0,.311,-.249,.067],[0,.449,-.18,.047]],.14,gold,12,3);
  for(const s of sides){
    for(let i=0;i<4;i++){
      const f=i/3;
      line([[s*.022,.307,-.236,.042],[s*(.084+f*.08),.447-f*.084,-.247,.044],[s*(.097+f*.082),.573-f*.179,-.284,.003]],.038,glow,6);
      curl(s*.127,.109,.131-i*.103,.057,s,light);
      for(let j=0;j<3;j++)curl(s*(.139-.013*j),.206+j*.041,.073-i*.074,.027,s)
    }
    line([[s*.106,.353,.128,.04],[s*.151,.321,.039,.037],[s*.181,.314,-.071,.009]],.026,glow)
  }
  head(7)
}
function figure(k){
  base();
  if(!k){immortal();return}
  if(k===10){handsAndWings();return}
  if(k===2){phoenix(false);return}
  if(k===7){fish();return}
  const horse=k===4||k===5;
  mound(0,.276,0,.127,horse?.119:.143,.233,gold,12);
  mound(0,.316,.113,.113,.141,.111,glow,10);
  for(const s of sides)feet(k,s);
  if(horse)steed(k===4);
  else{
    line([[0,.372,-.143,.053],[0,.329,-.263,.059],[0,.41,-.313,.037],[0,.509,-.271,.042],[0,.524,-.199,.007]],.049,glow,8,3);
    for(let s of sides){
      if(k===1)plumes(s,.116,.281,.051,.055,.272,.128);
      if(k===3||k===6)curl(s*.167,.275,-.089,.061,s,glow);
      line([[s*.12,.301,.119,.015],[s*.141,.296,.051,.014],[s*.138,.31,-.038,.017],[s*.152,.336,-.128,.004]],.019,light)
    }
    head(k)
  }
  if(k!==1&&k!==6)ring([0,.354,.113],[.137,0,0],[0,.029,.106],.012,deep,kind,12,5)
}
function silhouette(k){
  box(0,-.074,0,.346,.182,.587,gold,kind);
  mound(0,.242,0,.148,.213,.233,gold,6);
  line([[0,.194,.081,.114],[0,.49,.121,.133],[0,.574,.242,.043]],.112,glow,5,1);
  if(k===10||k===0)line([[0,.216,-.057,.128],[0,.688,-.03,.095],[0,.879,.019,.072]],.091,gold,6,1);
  for(let s of sides)line([[s*.036,.286,-.077,.051],[s*.121,.453,-.211,.069],[s*.132,.547,-.306,.013]],.061,gold,4,1)
}
export function ridgeFigure(origin,direction,k){
  place(...origin,Math.atan2(direction[0],direction[2]),()=>{
    const size=pins[k];
    registerBeast(k,0,.356*size,0);
    instance('taihe-ceramic-'+k,size,289,()=>silhouette(k),18,{draw:()=>figure(k),distance:31.17})
  })
}

// A larger dragon head closes the ridge just behind Xingshi. The
// lower jaw grips the course of ridge tiles, with a glazed mane sweeping
// uphill behind the brow. The masks use one mesh for all eight corners.
function mask(detail){
  mound(0,.177,-.16,.386,.402,.457,gold,detail?17:8);
  mound(0,.236,.214,.277,.127,.21,glow,detail?15:7);
  mound(0,.103,.237,.256,.077,.171,brown,detail?13:7);
  mound(0,.018,.221,.256,.084,.173,gold,detail?14:7);
  mound(0,.288,.311,.172,.108,.107,deep,detail?14:7);
  for(const s of sides){
    const l=v=>v.map(([x,y,z,r])=>[x*s,y,z,r]);
    line(l([[.16,.42,-.084,.089],[.194,.593,-.244,.065],[.217,.759,-.301,.04],[.189,.967,-.286,.004]]),.093,glow,detail?9:5,detail?3:1);
    line(l([[.31,.367,-.133,.096],[.369,.421,-.258,.068],[.41,.551,-.44,.006]]),.067,gold,7);
    line(l([[.17,.302,.172,.073],[.348,.235,-.063,.073],[.346,.27,-.409,.049],[.263,.491,-.689,.006]]),.07,light,detail?10:5,detail?3:1);
    if(!detail)continue;
    line(l([[.205,.717,-.289,.036],[.263,.759,-.351,.026],[.267,.832,-.411,.004]]),.036,gold,7,3);
    mound(s*.093,.31,.392,.052,.045,.022,brown,11);
    mound(s*.224,.354,.122,.089,.092,.081,deep,13);
    mound(s*.254,.353,.145,.061,.061,.061,gold,14);
    mound(s*.278,.354,.181,.036,.034,.027,brown,12);
    mound(s*.299,.366,.188,.014,.013,.012,light,9);
    line(l([[.157,.361,.209,.017],[.192,.437,.149,.054],[.28,.455,.058,.049],[.366,.528,-.135,.011]]),.048,glow,9,3);
    line(l([[.177,.287,.178,.018],[.263,.273,.161,.028],[.298,.335,.106,.007]]),.024,gold,9,3);
    for(let i=0;i<5;i++){
      const y=.184-i*.081;
      line(l([[.177,y,.264,.039],[.319,y-.029,.084,.063],[.409,y-.045,-.162,.052],[.371,y+.042,-.399,.047],[.283,y+.189,-.635,.004]]),.051,i%2?glow:gold,8,3);
      line(l([[.252,y+.013,.177,.008],[.358,y-.025,.083,.012],[.455,y-.027,-.164,.018],[.41,y+.064,-.419,.004]]),.013,light,6);
      if(i<3)curl(.426*s,y-.073,-.303+i*.169,.069,s,i===1?glow:light);
    }
    for(let i=0;i<4;i++){
      const x=.034+.049*i;
      line(l([[x,.164,.361-i*.009,.019],[x,.111,.382-i*.009,.021],[x,.082,.377-i*.008,.005]]),.023,light,8);
      line(l([[x,.048,.347-i*.008,.013],[x,.081,.376-i*.01,.011],[x,.105,.376-i*.01,.002]]),.013,glow,6)
    }
    line(l([[.21,.181,.329,.036],[.264,.117,.33,.027],[.27,.078,.304,.004]]),.027,light,8,3);
    line(l([[.119,.235,.355,.017],[.226,.216,.341,.029],[.333,.079,.208,.023],[.428,.046,-.074,.023],[.437,.067,-.089,.007]]),.021,light,7,4);
    curl(s*.352,.384,-.052,.085,s);
  }
  for(let i=0;i<5;i++){
    const t=i*.13;
    line([[0,.336,.116-t,.097],[0,.512+.071*i,.09-t,.098],[0,.607+.097*i,.011-t,.062],[0,.663+.097*i,-.107-t,.009]],.087,i%2?gold:glow,detail?9:5,detail?3:1)
  }
}
function mitre(){
  // Rounded lip, scrolls and a pointed apron at the very tip of the hip.
  box(0,.046,.128,.556,.363,.291,0xd78f32,kind,.891);
  box(0,.219,.119,.586,.067,.328,glow,kind);
  mound(0,.247,.199,.241,.234,.178,gold,14);
  ring([0,.233,.317],[.218,0,0],[0,.213,0],.023,deep,kind,19,6);
  ring([0,.233,.332],[.206,0,0],[0,.201,0],.026,glow,kind,21,6);
  for(const s of sides){
    line([[.284*s,.144,.224,.031],[.237*s,.039,.266,.033],[.184*s,-.073,.277,.031],[0,-.183,.286,.018]],.031,glow,7,3);
    line([[.036*s,.317,.377,.021],[.129*s,.277,.361,.028],[.106*s,.198,.367,.022],[.044*s,.129,.367,.008]],.023,glow,7,3);
    curl(.277*s,.023,.139,.111,s);
    mound(.048*s,.273,.38,.034,.03,.021,deep,9)
  }
  mound(0,.22,.391,.046,.042,.034,light,10)
}
export function ridgeTerminal(p,t0,dir,delta){
  const yaw=Math.atan2(dir[0],dir[2]);
  place(...t0,yaw,()=>instance('mask',1,304,()=>mask(false),24,{draw:()=>mask(true),distance:66.8}));
  place(...p(0),yaw,()=>instance('mitre',1,201,mitre,24));
  // Straps wrap around convex courses. Each stone follows the rising
  // pitch, including the small reverse curve near the edge of the roof.
  for(let i=0;i<11;i++){
    const t=(.72+i)*delta;
    const a=p(t-delta*.26),b=p(t+delta*.26);
    const slope=(a[1]-b[1])/.3406;
    place(...p(t),yaw,()=>{
      for(let j=0;j<2;j++){
        const d=j*.015;
        ring([0,.246+d*slope,d],[.238,0,0],[0,.239,-slope*.239],j?.011:.018,j?light:deep,kind,15,5);
        for(let side of sides)line([[side*.285,-.13,d],[side*.285,.249,d]],j?.008:.015,j?glow:deep,5,1)
      }
    })
  }
}
