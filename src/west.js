// The western courts of the dowagers, placed against the visitor plan.
// A narrow north-south garden links the ceremonial court and the river side.
import {PI,TAU,sin,cos,rng,batch,place,detail,quad,box,cyl,front,flat,rod,beam,lathe,ball,C,M,block,pad,ao,plan,overhead,obstacle,bayLight} from './masonry.js';
import {roof} from './roofs.js';
import {column,lintel,plaque,hall,wing,wall,lamp} from './halls.js';
import {rail,stairs,terrace} from './terraces.js';
import {burner} from './furnishings.js';
import {gardenStone,ponds} from './orchard.js';
import {guardian} from './guardians.js';
const sides=[-1,1],half=PI/2,green=0x346744;
const [gx,gz,pw,pd]=ponds[3];
function path(x,z,w,d){
  flat(x,.019,z,w,d,0xc0ad96,M.slab);
  for(const s of sides)flat(x+s*(w/2-.121),.022,z,.245,d,C.stone,M.marble)
}
function splitWall(x,z,w,gap,angle=0,h=4.62){
  const u=(w-gap)*.5;
  place(x,0,z,angle,()=>{
    for(const s of sides)wall(s*(gap+u)/2,0,u,0,h)
  })
}
function gate(x,z,w,ang=0,name='',d=5.29,h=7.513){
  hall(x,z,w,d,h,{name,n:5,m:2,angle:ang,base:.271,l:1,over:1.393,gate:true,style:'gable',through:true,beasts:3})
}
function cining(){
  const x=-243.6,deck=1.768;
  batch(()=>place(x,0,0,0,()=>{
    terrace(0,-210.55,43.32,34.6,deck,{l:1,back:false,link:{face:0,width:7.18,cuts:[[-10.411,4.783],[10.411,4.783]]}});
    hall(0,-214.491,34.94,15.28,18.006,{y:deck,base:.438,name:'慈宁宫',n:7,m:3,double:true,style:'gable',l:2,lit:true,beasts:7,s:.754,drop:1.908});
    for(const s of sides){
      for(const q of [6.067,15.312])burner(s*q,deck,-195.627,.815,C.brass);
      stairs(s*10.097,-205.545,5.25,1.269,deck,.438,0,{rails:false,s:.739});
      for(let b of sides)wall(s*28.729+b*4.57,-214.51,4.692,0,4.97);
      // Pendant lotus finials under the two small gates to the back court.
      place(s*28.729,0,-214.51,0,()=>{
        gate(0,0,7.144,0,'',3.238,6.08);
        for(const a of sides){
          lathe(a*1.981,2.476,2.108,[[0,.039],[.077,.158],[.256,.187],[.31,.126],[.515,.128],[.559,.174],[.885,.163]],C.cinnabar,M.wood,9);
          for(const y of [2.529,2.812,3.051])cyl(a*1.981,y,2.108,.163,.029,C.gold,M.gold,10)
        }
      });
      // These covered lateral walks break only at the two side doors.
      for(const [a,b] of [[-255.1,-217.712],[-211.407,-198.246],[-188.63,-163.6]])
        wing(s*33.715,(a+b)/2,b-a,5.891,-s*half,{open:true,h:4.534});
      wall(s*37.19,-228.697,59.577,half,5.66);
      wall(s*37.19,-172.581,30.791,half,5.66);
      gate(s*35.21,-193.422,11.563,-s*half);
      wing(s*24.952,-160.48,21.662,6.611,0,{open:true});
      wall(s*25.128,-157.186,24.247,0,5.22)
    }
    stairs(0,-205.555,8.781,1.39,deck,.438,0,{rails:false,s:.816});
    terrace(0,-159,27.852,16,deck,{l:1,side:false,link:{face:2,width:7.18},cuts:[[-8.567,4.216],[0,6.59],[8.567,4.216]],ramp:3.063});
    hall(0,-159,22.26,10.493,12.843,{y:deck,base:0,name:'慈宁门',style:'gable',n:5,m:3,l:2,lit:true,through:true,gate:true,s:.591,beasts:5});
    box(0,.01,-180.125,7.19,deck-.012,26.252,C.block,M.stone);
    pad(0,deck,-180.125,7.19,26.25);
    flat(0,deck,-180.125,7.19,26.25,C.stone,M.slab);
    for(const s of sides){
      rail([s*3.59,deck,-167],[s*3.59,deck,-193.25],.89,1);
      guardian(s*11.992,0,-146.839,.586,true)
    }
    wall(0,-258.47,74.59,0,5.423);
    hall(0,-246.72,34.396,13.787,13.187,{name:'大佛堂',style:'gable',base:1.056,n:7,m:3,l:1,beasts:5});
    stairs(0,-238.762,7.847,2.331,0,1.056,0,{s:.825});
    path(0,-137.3,6.64,20.55);
    splitWall(0,-134,49.19,13.543);
    gate(0,-134,16.367,0,'长信门',6.807,8.54);
  }));
  batch(()=>{
    // Two small gates end the east–west square.
    for(const [x,a] of [[-318,half],[-177,-half]]){
      gate(x,-144.658,11.727,a);
      for(const s of sides)wall(x,-144.652+s*8.784,6.81,half,5.03);
    }
    path(-247.5,-144.736,141.51,5.813);
    wall(-299.482,-157.186,36.98,0,5.22);
    wall(-191.63,-157.186,29.28,0,5.22);
    wall(-211.49,-134,15.04,0,4.62);
    // Shoukang to the west, looking onto an inner court of its own.
    splitWall(-308.67,-171.3,43.76,10.414);
    gate(-308.67,-171.3,14.634);
    wall(-330.55,-215,87.404,half,4.91);
    wall(-286.79,-215,87.404,half,4.91);
    wall(-308.67,-258.72,43.76,0,4.91);
    hall(-308.67,-205.549,23.063,11.34,11.27,{name:'寿康宫',style:'gable',base:.742,n:5,m:3,l:1,lit:true});
    stairs(-308.67,-199.04,5.9,1.47,0,.742,0,{s:.777});
    hall(-308.67,-233.452,24.78,10.814,10.955,{style:'gable',base:.53,n:5,m:3,l:1});
    wing(-308.67,-251.005,32.176,8.715,0,{kind:1});
    for(const s of sides)for(const z of [-186.792,-221.006])
      wing(-308.67+s*16.91,z,19.35,6.913,-s*half,{kind:1});
    // Rear service courts between the residences and the western six.
    for(const x of [-302,-259,-216]){
      wing(x,-276.433,35.764,10.21,0,{kind:1,color:C.aged});
      if(x!==-216)wing(x,-309.46,36.576,11.162,0,{kind:1,color:C.aged});
      wall(x,-293.148,42,0,4.796)
    }
    for(const z of [-240.62,-214.25,-178.76])
      wing(-193.3,z,20.492,9.341,0,{color:C.aged,style:'gable'})
  })
}
function screen(w,door){
  const n=door?2:3,c=0xa92e1a,a=0xc99043;
  const foot=door?.109:.921,top=3.102;
  obstacle(0,0,0,w,.146);
  box(0,.01,0,w,foot,.154,door?C.umber:C.plaster,door?M.wood:M.plaster);
  if(!door){
    box(0,.026,0,w,.177,.235,0x998474,M.marble);
    box(0,foot-.047,0,w,.107,.342,0x963427,M.wood);
    for(const s of sides){
      for(const b of [-1,0,1]){
        const x=b*w/3;
        box(x,.218,.088*s,w*.317,.641,.045,0x356345,M.ceramic);
        box(x,.249,.116*s,w*.286,.567,.039,0x8c672d,M.ceramic);
        front(x,.277,.139*s,w*.259,.512,C.paint,M.tileEnd)
      }
    }
  }
  // Real apertures, hinged leaves and thin battens admit views of the pond
  // from inside. The centre faces north and south through open doors.
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*w;
    box(x,foot,0,.089,top-foot,.147,c,M.wood);
    box(x,foot,.078,.031,top-foot,.013,a,M.bronze);
    box(x,foot,-.078,.031,top-foot,.013,a,M.bronze)
  }
  const sill=door?1.013:1.215;
  if(door){
    box(0,foot,0,w,sill-foot,.09,c,M.wood);
    for(const s of sides){
      for(const q of sides)front(q*w*.25,.217,.055*s,w*.452,.69,C.paint,M.enamel);
    }
  }
  for(const z of [-.031,.031]){
    for(const y of [sill,top-.252])box(0,y,z,w,.071,.047,a,M.bronze);
    for(let i=0;i<n;i++)for(const s of sides){
      const x=((i+.5)/n-.5)*w+s*(w/n*.5-.087);
      box(x,sill,z,.026,top-sill-.232,.042,a,M.bronze);
      for(const [h,b] of [[sill+.049,1],[top-.245,-1]]){
        box(x-s*.092,h+b*.128,z,.026,.267,.037,a,M.bronze);
        box(x-s*.089,h+b*.254,z,.199,.027,.039,a,M.bronze);
        box(x-s*.039,h+b*.107,z,.092,.03,.039,a,M.bronze)
      }
    }
  }
  // Clip diagonal timber strips to each open rectangle. They stay real
  // openings from either face, so the sky and trees parallax through them.
  detail(69,()=>{
    const b=w/n-.183,h=top-.241-sill-.045;
    for(let i=0;i<n;i++)for(let j of sides)for(let k=.232;k<b+h-.05;k+=.231){
      const x=w*((i+.5)/n-.5),u=Math.max(0,k-h),v=Math.min(b,k);
      const at=t=>[x+j*(t-b*.5),sill+.045+k-t,j*.006];
      beam(at(u),at(v),.018,.021,0x5d291c,M.wood)
    }
  });
  box(0,top-.184,0,w,.296,.136,c,M.wood);
  front(0,top-.154,.077,w,.174,C.paint,M.greenBeam,2,1)
}
function linxi(){
  const span=pw/2,r=pd/2,deck=.762,w=4.895;
  batch(()=>place(gx,0,gz,0,()=>{
    plan(0,0,10.64,10.64);
    overhead(0,0,0,11.771,9.276,11.771);
    ao(0,0,9.88,10.27,.713);
    for(const s of sides){
      box((span+.097)*s,-2.14,0,.276,2.251,pd+.413,C.block,M.stone);
      rail([span*s,.048,-r],[span*s,.048,r],.693,1);
      box(0,-2.14,(r+.093)*s,pw,2.24,.262,C.stone,M.stone);
      for(const a of sides){
        rail([w*s,.048,a*r],[span*s,.048,a*r],.69,1);
        box(s*w,-1.827,a*(r+.712),.243,2.578,1.426,C.stone,M.stone)
      }
    }
    const arch=t=>.471-1.998*t*t-.391*t**6;
    for(let i=0;i<24;i++){
      const u=i/12-1,v=(i+1)/12-1,z=u*r,Z=v*r,y=arch(u),Y=arch(v);
      quad([-w,y,z],[-w,Y,Z],[w,Y,Z],[w,y,z],C.lead,M.stone,1,1,.538);
      for(const s of sides){
        const x=s*w;
        quad([x,y,z],[x,Y,Z],[x,.701,Z],[x,.701,z],C.stone,M.ashlar,.398,.759,.651,.923);
        beam([x,y+.071,z],[x,Y+.071,Z],.131,.181,i%3?C.stone:C.block,M.marble)
      }
    }
    for(const s of sides)box(0,-1.781,(r+.716)*s,2*w,2.375,1.435,C.block,M.stone);
    box(0,.588,0,w*2+.128,.174,w*2+.128,C.stone,M.slab);
    flat(0,deck+.006,0,8.122,8.122,0x8e8070,M.ground);
    pad(0,deck,0,9.919,9.919);
    for(const s of sides){
      stairs(0,4.954*s,3.737,1.864,0,deck,s>0?0:PI,{s:.712,l:1,rails:false});
      for(const a of sides)rail([a*1.904,deck,s*4.881],[a*4.881,deck,s*4.881],.671,1);
      rail([s*4.881,deck,-4.881],[s*4.881,deck,4.881],.671,1)
    }
    place(0,deck,0,0,()=>{
      const k=3.977;
      box(0,3.578,0,2*k+.112,.844,2*k+.112,C.umber,M.wood);
      flat(0,3.561,0,2*k+.013,2*k+.013,C.paint,M.ceiling,10,10);
      // The caisson in Linxi is painted in perspective on paper, not carved.
      const r=2.611;
      quad([-r,3.531,-r],[r,3.531,-r],[r,3.531,r],[-r,3.531,r],C.paint,M.paintedSky,1,1,1,1);
      for(let j=0;j<4;j++)place(0,0,0,half*j,()=>{
        box(0,3.464,r+.043,2*r+.162,.123,.123,0x7d2c20,M.wood);
        box(0,3.447,r+.043,2*r+.162,.021,.034,0xcb8d38,M.bronze);
        for(let i=-1;i<=1;i++)box(i*2.613,3.488,3.24,.09,.121,1.24,0x91331b,M.wood);
        for(const x of [-k,-1.417,1.417])column(x,k,3.499,.414,2);
        lintel(k*2,4.163,k,3,.453,2,false);
        for(const s of sides)place(s*2.697,0,k,0,()=>screen(2.531,false));
        if(j%2)screenSide();
        else{
          for(const s of sides){
            place(s*1.284,0,k-.559,half,()=>screen(1.165,true));
            box(1.285*s,.269,k-.551,.083,.941,.137,0x9d2218,M.wood)
          }
          box(0,3.015,k,2.814,.28,.174,C.cinnabar,M.wood);
          front(0,3.036,k+.099,2.759,.219,C.paint,M.greenBeam);
          for(const s of sides)lamp(s*1.97,2.913,k+.438,.493)
        }
        bayLight(0,.091,k,6.47,2.916,1.41,.138)
      });
      function screenSide(){
        for(const s of sides)place(s*.707,0,k,0,()=>screen(1.411,true));
        for(const y of [.109,.777,.935])box(0,y,k+.258,2.758,.075,.09,0x863120,M.wood);
        for(let i=-6;i<=6;i++)box(i*.202,.161,k+.258,.039,.644,.052,0x8e2918,M.wood);
        for(const x of [-1.34,1.34])box(x,.017,k+.26,.125,1.116,.122,0x6a2a19,M.wood)
      }
      roof(11.654,11.654,4.166,3.134,{form:'spire',level:2,scale:.428,color:C.tile,edge:0x22544b,trim:0x1d6153,beasts:3,lift:.88})
    })
  }))
}
function garden(){
  batch(()=>place(gx,0,0,0,()=>{
    const rz=rng(981);
    splitWall(0,-4,50,5.33,0,4.34);
    splitWall(25,-69,130,9.023,half,4.183);
    gate(25,-69,10.3,half,'',4.441,6.11);
    wall(-25,-69,130,half,4.363);
    wall(0,-134,50,0,4.62);
    gate(0,-4,8.739,0,'',3.891,5.896);
    // Paired square peony beds and the short paths around them.
    for(const z of [-75.842,-26.725]){
      for(const [w,h,y,c] of [[6.5,.161,0,C.block],[6.389,.147,.161,C.stone],[6.081,.524,.308,C.block],[6.467,.169,.832,C.stone]])
        box(0,y,z,w,h,w,c,M.marble);
      flat(0,1.016,z,5.719,5.719,0x524635,M.moss);
      obstacle(0,0,z,6.469,6.469);ao(0,z,7.618,7.623,.994);
      for(const a of sides){
        path(5.33*a,z,3.911,14.4);
        path(0,z+a*5.287,6.882,3.826)
      }
    }
    for(const [z,d] of [[-90.08,14.17],[-61.962,13.314],[-37.991,8.432],[-12.105,14.841]])path(0,z,4.672,d);
    for(const a of sides){
      for(const [z,d] of [[-79.161,49.072],[-28.704,30.24]])path(a*14.052,z,2.741,d);
      for(const [z,d] of [[-64.06,14.048],[-37.411,13.211],[-14,7.711]]){
        const w=z===-14?13.332:10.226;
        flat(a*8.112,.008,z,w,d,0x736947,M.moss)
      }
      for(const q of [-1,0,1])gardenStone(a*(6.974+q*4.795),-11.327+q*1.973,.879+.033*a,rz);
      gardenStone(a*18.582,-11.63,.949,rz);
      // Side pavilions give way to five-bay wings in the southern half.
      hall(20.815*a,-28.397,17.402,6.602,7.719,{n:5,m:2,l:1,base:.397,angle:-a*half,style:'plain',s:.42,screen:'文华殿'});
      hall(19.642*a,-74.176,13.108,8.626,7.557,{angle:-a*half,style:'gable',l:1,base:.36,n:3,m:2,screen:'文华殿',s:.388,color:green});
      // Two-storey scripture repositories on the east and west.
      for(let j=0;j<2;j++)hall(20.107*a,-108.524,25.395,8.048,8.214,{
        angle:-a*half,n:7,m:2,s:.442,l:1,base:j?.191:.534,y:j?5.219:0,h:4.353,
        screen:'文华殿',over:1.605,style:'gable',color:green,edge:C.tile
      });
      path(11.213*a,-89.04,3.086,11.056)
    }
    for(let i=0;i<2;i++)hall(0,-129.632,21.897,6.931,7.535,{
      n:5,m:2,style:'gable',s:.428,l:1,base:i?.263:.391,y:i?4.583:0,name:i?'慈荫楼':'',
      h:3.98,color:green,screen:'文华殿'
    });
    hall(0,-111.5,20.536,11.09,12.068,{n:5,m:3,style:'gable',l:2,base:.821,beasts:5,s:.597,screen:'文华殿'});
    // Projecting three-bay porch with a rounded ridge and six little bells.
    const porch=6.881,h=5.812;
    box(0,0,-103.45,14.828,.82,8.157,C.block,M.stone);
    pad(0,.82,-103.45,14.87,8.157);
    stairs(0,-99.37,6.587,1.904,0,.814,0,{s:.742,rails:false});
    place(0,.824,-103.875,0,()=>{
      box(0,h-1.153,0,porch*2,.962,6.924,C.umber,M.wood);
      flat(0,h-1.167,0,13.721,6.819,C.paint,M.ceiling,7,3);
      for(const x of [-porch,-porch/3,porch/3,porch])column(x,3.431,h-.674,.532,2);
      lintel(2*porch,h,3.431,3,.547,2,false);
      plaque('咸若馆',3.749,h-1.625,.565,2);
      for(const s of sides){
        place(0,0,0,s*half,()=>lintel(6.946,h,porch,2,.542,1,false));
        rail([s*7.179,0,-1.685],[s*7.179,0,4.301],.701,1);
        rail([s*7.179,0,4.301],[s*3.497,0,4.301],.701,1)
      }
      roof(17.284,10.373,h,2.688,{form:'gable',rolled:true,level:2,scale:.547,beasts:3});
      overhead(0,0,0,17.284,h+3.156,10.373);
      plan(0,0,16.18,9.916,1)
    });
    for(const s of sides)for(const [x,y,z] of [[8.286,6.663,-98.99],[12.298,8.029,-104.209],[12.298,8.029,-118.67]])detail(117,()=>{
      rod([s*x,y-.46,z],[s*x,y+.076,z],.011,C.dark,M.bronze,4);
      lathe(s*x,y-.536,z,[[0,.122],[.062,.103],[.167,.076],[.178,.02]],0xa67330,M.bronze,9);
      ball(s*x,y-.559,z,.04,.067,.04,C.brass,M.gold,7)
    })
  }))
}
function serviceCourts(){
  batch(()=>{
    for(const x of [-218,-185,-153]){
      for(const z of [-116,-89,-59,-27])
        wing(x,z,24.361,10.617,0,{style:z===-116?'gable':'plain',color:x===-185?C.aged:C.tile,kind:1});
      wall(x,-135.97,32.01,0,5.415);
      wall(x,-8.589,32.01,0,4.59);
      wall(x+15.667,-72.331,127.438,half,4.016)
    }
    splitWall(-234.981,-72.431,127.614,9.463,half);
    gate(-234.981,-72.431,12.38,half);
    wall(-251.79,-4.06,31.674,0,4.336);
    for(const z of [-97,-56,-19])wing(-326.682,z,26.555,8.553,half,{color:C.aged})
  })
}
export function westernCourts(){
  cining();linxi();garden();serviceCourts()
}
