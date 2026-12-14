// Ceremonial setting with the gilded nanmu seat from the Ming court.
// The published dimensions govern the plinth, seat, overall height and stool.
// Dragon poses and the carving follow the photographs, by interpretation.
import {PI,TAU,sin,cos,abs,place,detail,instance,box,cyl,rod,beam,lathe,ball,quad,front,ring,sweep,C,M,tone} from './masonry.js';
const bronze=0x9c5e1e,wood=0x642e14,light=0xe6b14f,leaf=0xc18739,black=0x32170e,red=0x8e3617;
const sides=[-1,1],metal=M.gold;
function mask(){
  const glint=0xf9cd73;
  const dot=(x,y,z,w,h,d,c=leaf,n=10)=>ball(x,y,z,w,h,d,c,metal,n);
  const relief=(p,c=leaf,w=.041)=>sweep(p,w,c,metal,6,3);
  dot(0,.01,0,.644,.519,.553,leaf,15);
  dot(0,-.214,.473,.389,.205,.28,bronze);
  dot(0,-.061,.446,.411,.159,.319,leaf);
  dot(0,-.173,.682,.332,.048,.193,black);
  dot(0,-.296,.571,.378,.087,.302,light);
  for(let i=-3;i<=3;i++)dot(.067*i,-.133,.821-.008*i*i,.036,.059,.03,glint,7);
  for(const s of sides){
    dot(s*.341,.087,.469,.196,.181,.118,wood);
    dot(s*.332,.094,.544,.146,.119,.078,light);
    dot(s*.307,.086,.623,.059,.058,.037,black,8);
    dot(s*.29,.113,.641,.017,.024,.021,glint,6);
    dot(s*.184,-.019,.693,.205,.136,.181,light);
    dot(s*.209,.006,.836,.079,.049,.044,wood);
    const side=pts=>pts.map(([x,y,z,d])=>[s*x,y,z,d]);
    relief(side([[.043,.238,.533,.044],[.21,.244,.6,.084],[.417,.315,.457,.072],[.58,.257,.363,.042],[.749,.351,.326,.008]]),light);
    relief(side([[.234,.361,-.08,.135],[.405,.667,-.149,.104],[.514,.754,-.42,.079],[.742,.913,-.553,.054],[.823,1.08,-.629,.006]]),leaf);
    relief(side([[.522,.76,-.397,.062],[.482,.892,-.63,.036],[.575,.976,-.785,.008]]),light);
    relief(side([[.243,-.097,.681,.035],[.518,-.009,.678,.025],[.84,-.077,.472,.023],[.974,.032,.492,.022],[.876,.105,.438,.013],[.81,.024,.436,.004]]),glint);
    for(let i=0;i<6;i++){
      const y=.294-.117*i;
      relief(side([[.416,y,.112,.128],[.66,y-.031,.055,.091],[.762,y+.041,-.122,.068],[.674,y-.051,-.32,.042],[.806,y+.052,-.536,.01]]),i%2===0?leaf:bronze)
    }
    for(let i=0;i<3;i++){
      const a=.048+i*.087;
      relief(side([[a,-.338,.693,.046],[a*1.123,-.482,.63,.036],[a*.866,-.587,.54,.026],[a*.712,-.623,.371,.008]]),leaf)
    }
  }
  for(let j=-1;j<=1;j++)relief([[j*.126,.189,.554,.061],[j*.145,.383,.393,.07],[j*.123,.476,.16,.061],[j*.115,.71,-.14,.001]],light)
}
function carvedFace(x,y,z,yaw,s){
  place(x,y,z,yaw,()=>instance('golden-mask',s,53,mask,58))
}
function blossom(){
  for(let i=0;i<9;i++){
    const t=i*TAU/9;
    ball(.566*cos(t),.566*sin(t),0,.237,.241,.124,i%2?leaf:bronze,metal,6)
  }
  ball(0,0,.009,.465,.437,.242,light,metal,9)
}
function lotus(x,y,z,s){place(x,y,z,0,()=>instance('gilt-rosette',s,49,blossom,64))}
function carving(x,y,z,w,h,flip=false){
  const u=w*.5;
  quad([x-u,y,z],[x+u,y,z],[x+u,y+h,z],[x-u,y+h,z],C.paint,M.frame,.496,.997,1,1,flip?.502:.001)
}
function thread(path,s){
  sweep(path,s,bronze,metal,7,3);
  sweep(path.map(([x,y,z])=>[x,y+s*.648,z+s*.662]),s*.251,light,metal,5,3)
}
function dragon(x,y,z,a,h,r){
  // The head faces outwards from a slim openwork pedestal, the neck
  // circles it twice, and small ridges continue the spiral of scales.
  const lo=.707;
  place(x,lo,z,a,()=>{
    const len=y-lo;
    lathe(0,0,0,[[0,r*.686],[.041,r*.652],[.055,r*.441],[len*.594,r*.311],[len*.871,r*.526],[len,r*.537]],bronze,metal,9);
    const pts=[];
    for(let i=0;i<=47;i++){
      const f=i/47,u=(f-1)*TAU*1.735+PI;
      const d=(.478-.126*cos(f*8.367))*r;
      const X=sin(u)*d,Z=cos(u)*d,Y=len*f;
      const R=(.057+.258*Math.pow(f,.54))*r;
      pts.push([X,Y,Z,R]);
      if(i>3&&i%2){
        const off=r*.178;
        rod([X,Y,Z],[X+sin(u)*(R+off),Y-.021,Z+cos(u)*(R+off)],R*.69,light,metal,6,.001)
      }
    }
    sweep(pts,r*.234,leaf,metal,9);
    for(const t of [.237,.643]){
      const v=len*t;
      for(const s of sides){
        sweep([[0,v,0],[r*s*.73,v+.016,r*.2],[r*s*.759,v-.01,r*.54],[r*s*.56,v-.034,r*.62]],.0079,leaf,metal,6,3);
        for(let i=-1;i<=1;i++)rod([r*s*.57,v-.027,r*.619],[r*s*(.37+i*.273),v-.048,r*.71],.0042,light,metal,5,.001)
      }
    }
    carvedFace(0,len,.015,0,h)
  })
}
function stool(){
  place(0,0,.793,0,()=>{
    for(const a of sides)for(const b of sides){
      const x=a*.293,z=b*.155;
      lathe(x,0,z,[[0,.039],[.039,.044],[.057,.029],[.151,.019],[.203,.049]],bronze,metal,9);
      ball(x,.034,z,.047,.034,.049,light,metal,9)
    }
    box(0,.193,0,.69,.077,.405,leaf,metal);
    box(0,.269,0,.705,.031,.42,light,metal);
    box(0,.296,0,.65,.005,.381,red,M.wood);
    front(0,.196,.205,.677,.067,C.paint,M.gilding,.7,.9);
    for(const s of sides)carvedFace(.246*s,.162,.178,.13*s,.041)
  })
}
export function throne(){
  place(0,2.028,-.533,0,()=>{
    for(const [w,d,y,h,c] of [[1.62,.995,0,.037,bronze],[1.609,.974,.037,.023,light],[1.582,.926,.06,.098,bronze],[1.604,.964,.158,.024,light],[1.62,.995,.182,.028,leaf]]){
      box(0,y,0,w,h,d,c,metal)
    }
    for(const z of [-.47,.47])for(const x of [-.648,.648])ball(x,.113,z,.09,.059,.04,leaf,metal,8);
    front(0,.061,.469,1.456,.09,C.paint,M.gilding,1.3,1);
    // The thin blue backing is visible between the gilt carvings.
    box(0,.21,0,1.329,.47,.624,wood,metal);
    for(const [y,h,w,d,c] of [[.217,.071,1.557,.779,bronze],[.292,.028,1.501,.71,leaf],
      [.321,.166,1.427,.697,0x243849],[.49,.051,1.492,.742,bronze],[.541,.037,1.522,.761,light],
      [.578,.059,1.517,.751,bronze],[.639,.061,1.585,.79,leaf]]){
      box(0,y,0,w,h,d,c,c===0x243849?M.wood:metal)
    }
    for(let j=0;j<4;j++)place(0,0,0,j*PI*.5,()=>{
      const u=j%2?.697:1.425,z=(j%2?1.427:.697)/2;
      const n=j%2?1:2;
      for(let i=0;i<n;i++){
        const x=u*((i+.5)/n-.5),w=u/n;
        for(const s of sides){
          carving(x+s*w*.25,.335,z+.024,w*.471,.141,s<0);
          ball(x+s*w*.475,.391,z+.016,.021,.071,.016,light,metal,8)
        }
        ball(x,.417,z+.036,.032,.037,.029,light,metal,10);
        for(let k=0;k<8;k++)lotus(x+(k-3.5)*w/8,.564,z+.044,.026)
      }
      for(const h of [.322,.487])box(0,h,z+.013,u,.013,.023,light,metal);
    });
    for(const s of sides)for(const k of sides){
      const x=s*.703,z=k*.334;
      lathe(x,.21,z,[[0,.073],[.057,.084],[.102,.05],[.239,.048],[.307,.073],[.402,.081],[.479,.064]],leaf,metal,10)
    }
    for(const a of sides)for(const b of sides)carvedFace(.714*a,.463,.363*b,.39*a+(b<0?PI:0),.089);
    front(0,.636,.397,1.564,.062,C.paint,M.gilding,.65,1);
    for(const y of [.643,.702])rod([-.784,y,.395],[.784,y,.395],.0096,light,metal,7);
    for(let i=0;i<34;i++){
      const x=-.687+i*.04177;
      ball(x,.512,.379,.021,.027,.014,i%2?light:bronze,metal,7);
      ball(x,.271,.394,.021,.018,.012,i%2?light:bronze,metal,7)
    }
    box(0,.7,0,1.479,.026,.712,0xcd7827,M.wood);
    box(0,.726,0,1.406,.009,.65,0xb63b1b,M.wood);
    // One high central crest, three paired back supports and three pairs
    // of arm supports give the thirteen coiling dragons of the chair rail.
    box(0,.706,-.351,.536,.871,.058,wood,M.wood);
    front(0,.971,-.311,.511,.563,C.paint,M.filigree);
    carving(0,.749,-.311,.494,.201);
    for(const s of sides){
      thread([[s*.013,1.607,-.362],[s*.188,1.571,-.337],[s*.329,1.449,-.31],[s*.52,1.378,-.222],
        [s*.676,1.311,-.105],[s*.729,1.183,.042],[s*.716,1.129,.206],[s*.699,1.126,.367]],.029);
      thread([[s*.02,.761,-.312],[s*.295,.774,-.282],[s*.547,.812,-.224],[s*.679,.797,-.098],
        [s*.709,.776,.112],[s*.724,.873,.274],[s*.693,.891,.337]],.022);
      for(const [x,y,z,a,r] of [[.275,1.493,-.327,-.36,.091],[.476,1.386,-.238,-.43,.094],[.648,1.283,-.121,-.478,.098],
        [.712,1.193,.046,-.39,.086],[.724,1.124,.193,-.16,.077],[.703,1.043,.349,.26,.092]]){
        dragon(x*s,y,z,a*s,r,r*.79)
      }
    }
    dragon(0,1.606,-.355,0,.11,.08);
    stool()
  })
}
export function screen(){
  // Seven leaves around the seat. The upper rails step down on either side.
  // Align the hinge edges along a shallow arc rather than intersecting boxes.
  const width=[1.193,.817,.721,.652],height=[3.796,3.519,3.311,3.062];
  function leafPanel(x,z,turn,i){
    const w=width[i],h=height[i];
    place(x,2.028,z,turn,()=>{
      box(0,0,0,w,h,.121,wood,M.wood);
      for(const s of sides) {
        box(s*(w/2-.058),.018,.074,.113,h-.018,.135,bronze,M.gold);
        for(const d of sides)box(s*(w/2-.058)+d*.043,.037,.153,.015,h-.068,.021,light,M.gold);
        for(let j=0;j<10;j++)lotus(s*(w/2-.058),.237+j*(h-.416)/9,.158,.042)
      }
      box(0,.512,.073,w-.171,h-.969,.022,0x5e2a10,M.wood);
      const half=(w-.192)*.5,high=h-.484;
      quad([-half,.54,.093],[half,.54,.093],[half,high,.093],[-half,high,.093],C.paint,M.screen,
        turn>0?-.491:.491,.991,.86,.92,(i%2)*.5+(turn>0?.496:.004),.004);
      for(const [y,H] of [[.097,.25],[.393,.114],[h-.45,.172],[h-.221,.154]]){
        front(0,y,.126,w-.162,H,C.paint,M.gilding,.378,1)
      }
      for(const y of [.034,.353,.508,h-.493,h-.263,h-.079,h-.016]){
        box(0,y,.113,w-.116,.029,.046,leaf,M.gold);
        box(0,y+.021,.143,w-.113,.008,.009,light,M.gold)
      }
      for(let k of sides){
        const a=t=>[k*t*w*.49,h-.031+(.153+.045*(i===0))*(1-t*t),.095];
        const pts=[];
        for(let j=0;j<=12;j++)pts.push(a(j/12));
        thread(pts,.023);
        for(let j=0;j<5;j++){
          const [x,y,z]=a(j*.2+.083);
          ball(x,y-.047,z,.045,.06*(1-.122*j),.043,j%2?leaf:bronze,M.gold,7)
        }
      }
      carvedFace(0,h+.113,.16,0,i===0?.139:.084)
    })
  }
  leafPanel(0,-2.36,0,0);
  for(const s of sides){
    let x=s*width[0]/2,z=-2.36;
    for(let i=1;i<=3;i++){
      const angle=-s*(i===1?.121:i===2?.291:.621);
      const u=s*width[i]*cos(angle),v=-s*width[i]*sin(angle);
      leafPanel(x+.5*u,z+.5*v,angle,i);
      x+=u;z+=v
    }
  }
}
