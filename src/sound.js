import {clamp,sin} from './masonry.js';
import {waterDistance} from './waterways.js';
// Everything is synthesised locally. The audio graph is only created on request.
export class Soundwalk {
  constructor(){this.enabled=false;this.next=0;this.nextBird=0;this.lastFoot=null}
  prepare(){
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(!Ctx)return false;
    const c=this.context=new Ctx(),main=this.master=c.createGain();
    main.gain.value=0;main.connect(c.destination);
    const space=c.createConvolver(),ir=c.createBuffer(2,Math.round(c.sampleRate*1.6),c.sampleRate);
    for(let n=0;n<2;n++){
      const buf=ir.getChannelData(n);
      for(let j=0;j<buf.length;j++)buf[j]=(Math.random()*2-1)*Math.pow(1-j/buf.length,4)
    }
    space.buffer=ir;
    const level=c.createGain();level.gain.value=.29;space.connect(level).connect(main);this.space=space;
    const duration=Math.round(c.sampleRate*7.7);
    this.air=c.createBuffer(2,duration,c.sampleRate);
    for(let i=0;i<2;i++){
      const noise=this.air.getChannelData(i);
      for(let j=0;j<duration;j++)noise[j]=Math.random()*2-1;
    }
    this.wind=this.rustle(327,.62,.126);
    this.branch=this.rustle(2185,.5,.005);
    this.water=this.rustle(1077,1.3,0);
    this.spread=c.createStereoPanner();
    this.spread.connect(main);
    this.falls=this.rustle(2156,1.44,0,this.spread);
    this.sampleRunoff=0;
    this.shower=this.rustle(6510,.64,0);
    this.drum=this.rustle(1340,.49,0);
    this.drip=0;
    return true
  }
  rustle(freq,q,gain,output=this.master){
    const c=this.context,n=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();
    n.buffer=this.air;n.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;
    v.gain.value=gain;n.connect(f).connect(v).connect(output);n.start(0,Math.random()*2);
    return v.gain
  }
  async toggle(){
    if(!this.context&&!this.prepare())return false;
    const c=this.context;await c.resume();
    this.enabled=!this.enabled;this.fade();
    if(this.enabled){this.strike(392,.048,2.52);this.next=c.currentTime+3;this.nextBird=c.currentTime+1.4}
    return this.enabled
  }
  fade(){
    const c=this.context;if(!c)return;
    const on=this.enabled&&!document.hidden&&!document.body.classList.contains('suspended');
    this.master.gain.setTargetAtTime(on?.76:0,c.currentTime,.228);
    clearTimeout(this.timer);
    if(!on)this.timer=setTimeout(()=>c.suspend().catch(()=>{}),1500);
    else if(c.state==='suspended')c.resume().catch(()=>{})
  }
  tone(hz,vol,len,pan=0,delay=0,sweep=1,curve=null){
    if(!this.enabled)return;
    const c=this.context,t=c.currentTime+delay;
    const osc=c.createOscillator(),gain=c.createGain(),p=c.createStereoPanner();
    p.pan.value=clamp(pan,-1,1);
    osc.frequency.value=hz;
    if(curve)osc.frequency.setValueCurveAtTime(curve,t,len);
    else osc.frequency.exponentialRampToValueAtTime(hz*sweep,t+len);
    gain.gain.setValueAtTime(.00001,t);
    gain.gain.exponentialRampToValueAtTime(vol,t+Math.min(.018,len*.11));
    gain.gain.exponentialRampToValueAtTime(.00001,t+len);
    osc.connect(gain);gain.connect(p);p.connect(this.space);p.connect(this.master);
    osc.start(t);osc.stop(t+len+.01)
  }
  strike(hz=293.66,g=.034,len=2.41,pan=0){
    for(let [m,s,d] of [[1,1,1],[2.001,.18,.7],[2.992,.104,.64],[4.12,.032,.42],[5.41,.039,.41],[1.004,.34,.915]]){
      this.tone(hz*m,g*s,len*d,pan)
    }
  }
  tabby(pan,meters){
    if(!this.enabled)return;
    const c=this.context,t=c.currentTime+.327,volume=.047/(1+.162*meters);
    // A soft, short trill. A single glottal contour supplies the harmonics.
    const curve=new Float32Array([367,443,507,554,565,561,573,581,593,578,533,469,413,343,294]);
    const q=c.createStereoPanner(),env=c.createGain();
    q.pan.value=clamp(pan,-1,1);
    env.gain.setValueAtTime(.00001,t);
    env.gain.exponentialRampToValueAtTime(volume,t+.048);
    env.gain.setTargetAtTime(volume*.69,t+.118,.073);
    env.gain.exponentialRampToValueAtTime(.00001,t+.484);
    env.connect(q);q.connect(this.master);q.connect(this.space);
    for(let i=0;i<6;i++){
      const voice=c.createOscillator(),gain=c.createGain();
      voice.frequency.setValueCurveAtTime(curve.map(n=>n*(1+i)),t,.449);
      gain.gain.value=[.52,.326,.237,.126,.024,.016][i];
      voice.connect(gain);gain.connect(env);voice.start(t);voice.stop(t+.502)
    }
  }
  chirp(pan){
    const f=clamp(2400+Math.random()*1110,1800,3250);
    for(let i=0;i<3;i++){
      const n=f*(1-.027*i);
      this.tone(n,.0064,.226,pan,.194*i,1,new Float32Array([n*.85,n,n*1.135,n*1.061,n*.886,n*.91]));
    }
  }
  knock(pan,meters,quiet){
    if(!this.enabled)return;
    const gain=1/(1+.092*meters);
    this.tone(1380,gain*.009,.197,pan,0,.88);
    // Initial contact and the two small rebounds of bronze on wood.
    for(const [t,a] of (quiet?[[.02,1]]:[[.376,1],[.532,.216],[.618,.068]])){
      for(const [f,v,d,s] of [[138,.092,.166,.832],[223,.03,.096,.886],[673,.013,.26,1],
        [1153,.021,.386,1.001],[1911,.013,.279,.999],[2373,.011,.197,1],[3847,.012,.124,.971]]){
        this.tone(f,gain*a*v,d,pan,t-.006,s)
      }
    }
  }
  door(open){
    if(!this.enabled)return;
    const delay=open?.01:1.04;
    for(const f of [73.41,134,218]){
      this.tone(f,.021,open?.34:.53,0,delay,.665)
    }
    for(const sign of [-1,1]){
      const f=sign===1?101:118;
      this.tone(f,.0068,.953,sign*.314,.096+(sign+1)*.067,1,
        new Float32Array([f,f*.9,f*1.07,f*.91,f*1.19,f*1.07,f*.85,f*.69]));
      this.tone(332+sign*7,.002,.67,sign*.45,.286,.67)
    }
  }
  splash(){
    if(!this.enabled)return;
    for(let i=0;i<5;i++)this.tone(332+Math.random()*410,.014,.235,-.3+.14*i,.081*i,2.14)
  }
  footstep(hit,snow,rain){
    // A heel contact and a softer sole, followed by either dry grit,
    // a wet lift or snow compressing. Pan these small noises with the foot.
    if(!this.enabled)return;
    const c=this.context,t=c.currentTime+.002;
    const balance=c.createStereoPanner(),echo=c.createGain();
    balance.pan.value=hit.side*(.142+Math.random()*.073);
    echo.gain.value=hit.covered?.614:.128;
    balance.connect(this.master);balance.connect(echo);echo.connect(this.space);
    const speed=2.57*clamp(.721+hit.pace*.153,.768,1.279);
    const air=c.createBufferSource();
    air.buffer=this.air;
    const spread=.863+Math.random()*.241;
    const grain=(delay,freq,res,peak,rise,life,end)=>{
      const f=c.createBiquadFilter(),v=c.createGain(),start=t+delay;
      // Unlike the diffuse background, a single shoe is a point source.
      f.channelCount=1;f.channelCountMode='explicit';
      f.type='bandpass';f.Q.value=res;
      f.frequency.setValueAtTime(freq*spread,start);
      f.frequency.exponentialRampToValueAtTime(end*spread,start+life);
      v.gain.setValueAtTime(.00001,t);
      v.gain.setValueAtTime(.00001,start);
      v.gain.linearRampToValueAtTime(speed*peak,start+rise);
      v.gain.exponentialRampToValueAtTime(.00001,start+life);
      air.connect(f).connect(v).connect(balance);
    };
    if(hit.covered)snow=rain=0;
    grain(.0,173,.711,.157*(1.-snow*.571),.008,.242,86);
    grain(.042,411,.824,.091*(1.-snow*.806),.025,.207,221);
    grain(.011,1951,.667,.016*(1.-snow*.946),.004,.095,786);
    if(snow>.017){
      grain(.011,1696,.366,.042*snow,.043,.275,482);
      grain(.072,3694,.78,.023*snow,.037,.199,2081);
      grain(.089,797,1.33,.038*snow,.018,.249,1102)
    }
    if(rain>.017){
      grain(.01,3529,1.29,.041*rain,.009,.219,1321);
      grain(.106,925,.552,.031*rain,.012,.136,3754)
    }
    air.start(t,Math.random()*6.97,.342)
  }
  update(rig){
    if(!this.enabled)return;
    const c=this.context,t=c.currentTime;
    const {x,y,z}=rig.pose;
    // Integrate the nearby outlets. The sound follows the foot of the
    // wall instead of hopping between adjacent stone heads as we walk.
    if(t>=this.sampleRunoff){
      this.sampleRunoff=t+.083;
      let total=0,lateral=0;
      if(rig.rain>.01&&y<28&&Math.abs(x)<105&&z<82&&z>-187){
        const ax=Math.cos(rig.heading),az=-Math.sin(rig.heading);
        for(const [px,py,pz,drop,nx,nz,open] of rig.view.data.outlets){
          if(!open)continue;
          const dx=px+.41*nx-x,dz=pz+.41*nz-z;
          const d2=dx*dx+dz*dz+(py-drop-y)**2;
          if(d2>=256)continue;
          const w=(1-d2/256)**2/(3.5+d2);
          lateral+=w*(dx*ax+dz*az)/Math.sqrt(1+d2);total+=w;
        }
      }
      this.spread.pan.setTargetAtTime(.9*lateral/(.01+total),t,.18);
      this.falls.setTargetAtTime(.112*rig.rain*total/(.28+total),t,.49)
    }
    const waterDist=waterDistance(x,z);
    const sheltered=y<18&&z<-457&&z>-582;
    const under=rig.rain>.01&&rig.land.overhead(x,z)>y+.672;
    this.shower.setTargetAtTime(rig.rain*(under?.018:.043)*(.82+.16*sin(.77*t)),t,.34);
    this.drum.setTargetAtTime(rig.rain*(under?.064:.038),t,.412);
    if(rig.rain>.23&&t>this.drip){
      this.drip=t+Math.random()*(under?.43:1.04)+.132;
      const side=Math.random()*2-1;
      this.tone(515+Math.random()*935,rig.rain*(under?.009:.004),.091+Math.random()*.113,side,0,1.56)
    }
    this.water.setTargetAtTime(.052*Math.exp(-waterDist*.036-y*.028),t,.53);
    this.wind.setTargetAtTime((.063+.031*sin(t*.614)+.012*sin(t*1.43)+clamp(y/135,0,1)*.063)*(1-rig.snow*.42),t,.59);
    this.branch.setTargetAtTime((sheltered?.019:.0057)*(1+.59*sin(t*.58)),t,.51);
    if(rig.footfall&&rig.footfall!==this.lastFoot){
      this.lastFoot=rig.footfall;
      if(rig.mode&&rig.lastTime-this.lastFoot.at<.099)this.footstep(this.lastFoot,rig.snow,rig.rain)
    }
    if(t>this.next){
      this.next=t+10+Math.random()*18;
      const tones=[196,220,293.66,329.63,392,440,587.33],n=Math.floor(Math.random()*4);
      this.strike(tones[n],.022,4.7,Math.random()*.7-.35);
      this.tone(tones[n+2],.013,3.8,.19,1.14);
    }
    if(t>this.nextBird){
      this.nextBird=t+(sheltered?4:10)+Math.random()*8;
      if(rig.sun<.837&&rig.snow<.84&&rig.rain<.47)this.chirp(Math.random()*1.7-.85)
    }
  }
}
