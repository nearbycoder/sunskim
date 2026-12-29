import {V,R,axes,faceAt,clamp,distance,tangent,forward,offset,spawn,cores,depots,plotAt,plotCenter,cellAt,cellDir,Surface} from './world.js';
import {move,aim,wing,beginFlight} from './drive.js';
import {nearestNode,kits,construct,proposal,dispatch,moveBelts,landingAt,inTransit,deckHeight} from './freight.js';
import {tools,vehicles,tracks,milestones,toolGrade,vehicleGrade,landmarks,regions} from '../../Campaign/catalog.js';
import {GRADES,RANKS,RANK_CAP,CORE_REWARD,SECTOR_REWARD,threshold,rankCost,ranksFor,rate,capacity,
  remote,width,efficiency,scanTime,drones,droneRange} from '../../Campaign/rules.js';

export {tools,vehicles,tracks,milestones,toolGrade,vehicleGrade,landmarks};
export const siteNames=landmarks.flat();
export const digits=n=>n.toLocaleString('en-US');
export const formatTime=s=>(s>=3600?Math.floor(s/3600)+'h ':'')+Math.floor(s/60)%60+'m '+String(Math.floor(s%60)).padStart(2,'0')+'s';
const add=(a,b)=>a+b;
const sorted=(grades,offset)=>grades.map((g,i)=>[g,i+offset]).sort((a,b)=>a[0]-b[0]);
const order=sorted(toolGrade,0).concat(sorted(vehicleGrade,7).slice(1)).sort((a,b)=>a[0]-b[0]);
const altitude=[2.5,3.7,5.4,8.8,3,6.9,4.4,12.5];
const slotCount=tools.length+vehicles.length-1;
export const sectorOf=k=>Math.floor(k/12);

// A Shift is one pilot. The host owns the moon and advances a single clock,
// a single dust budget and a single conveyor network for every active pilot.
export class Shift {
  constructor(notify=()=>{},owner=null) {
    this.notice=notify;
    this.id=0;
    this.host=owner||this;
    if(owner) {
      this.surface=owner.surface;
      this.resetPilot();
    } else {
      this.surface=new Surface();
      this.peers=new Map();
      this.restart(true);
    }
  }
  restart(initial=false) {
    if(!initial) this.surface.reset();
    this.elapsed=this.credits=this.trips=this.sent=this.fees=this.grade=this.claimed=this.locker=0;
    this.completedAt=this.work=this.airtime=this.rotation=0;
    this.done=this.autoFit=false;
    this.found=Array(72).fill(0);
    this.ranks=Array(tracks.length).fill(0);
    this.depots=depots.slice();
    this.lines=[];
    this.packets=[];
    this.networkVersion=(this.networkVersion||0)+1;
    this.launch=0;
    this.launchId=0;
    this.peers.clear();
    this.resetPilot();
    this.syncLevel();
  }
  resetPilot() {
    this.load=this.tool=this.vehicle=this.view=this.travel=0;
    this.altView=false;
    this.scanTime=this.scanAge=this.scanNext=0;
    this.scanned=this.scannedCore=this.bookmark=null;
    this.lastGain=0;
    this.input={};
    this.warp(spawn,V(1,-.56,0));
  }
  syncLevel() {
    this.end=threshold(this.surface.total,this.grade+1);
    this.start=threshold(this.surface.total,this.grade);
    this.output=rate(this.surface.total,this.grade);
  }
  warp(n,f) {
    this.up=n.clone().normalize();
    this.front=tangent(f,this.up);
    if(this.front.lengthSq()<.5) this.front=forward(this.up);
    this.pitch=-.16;
    this.velocity=V();
    this.climb=this.lean=this.buffer=this.cooldown=this.kick=0;
    this.lift=this.floor=deckHeight(this,this.up);
    this.grace=.105;this.jet=1;
    this.working=this.flying=false;
    this.flight=null;
    this.scanNext=0;
    this.helpers=[];
    this.id++;
    aim(this);
  }
  get right() {return this.front.clone().cross(this.up);}
  get face() {return faceAt(this.up);}
  get plot() {return plotAt(cellAt(this.up));}
  get slot() {return this.vehicle?this.vehicle+7:this.tool;}
  get label() {return this.vehicle?vehicles[this.vehicle]:tools[this.tool];}
  get radius() {return width(this.grade,this.ranks,this.tool,this.vehicle);}
  get cap() {return capacity(this.grade,this.ranks,this.vehicle);}
  get full() {return this.load>=this.cap;}
  get hover() {return wing(this.vehicle);}
  get ceiling() {return this.vehicle?(this.hover?this.vehicle===2?9.5:15.2:2.95):altitude[this.tool];}
  get base() {return nearestNode(this,this.up);}
  get outlet() {return nearestNode(this,this.up,true);}
  get near() {return !this.flight&&this.lift<5.5&&this.base.distance<=(this.vehicle?8.75:6.42);}
  get inlet() {
    if(this.flight||this.lift>=4.5) return -1;
    const p=this.outlet;
    return p.id<0&&p.distance<=(this.vehicle?6.8:4.6)?~p.id:-1;
  }
  get remoteReady() {return remote(this.surface.total,this.surface.cleaned);}
  get remoteValue() {return this.load?Math.max(1,Math.floor(this.load*.8)):0;}
  get coreCount() {return this.found.reduce(add,0);}
  get core() {
    if(this.flight||this.lift>4.5) return -1;
    const limit=Math.cos((this.vehicle?4.9:3.5)/R);
    return cores.findIndex((c,i)=>!this.found[i]&&c.dot(this.up)>limit);
  }
  get purchased() {return this.ranks.reduce(add,0);}
  get available() {return ranksFor(this.surface.total,this.surface.cleaned,this.grade)-this.purchased;}
  get price() {return rankCost(this.surface.total,this.purchased);}
  get progress() {return this.done?1:(this.surface.cleaned-this.host.start)/(this.host.end-this.host.start);}
  get kits() {return kits(this);}
  get freight() {return inTransit(this);}
  get buildPlan() {return proposal(this);}
  get roster() {return order.filter(([g])=>g<=this.grade).map(([,slot])=>slot);}
  get assistants() {return drones(this.grade);}
  get offered() {
    return tracks.map(([title,copy],id)=>({title,copy,id,level:this.ranks[id],max:this.ranks[id]>=RANK_CAP}));
  }
  buy(track=-1,quantity=RANKS,quiet=false) {
    if(!Number.isInteger(track)||track< -1||track>=tracks.length||!Number.isInteger(quantity)||quantity<=0) return 0;
    const budget=Math.min(this.available,quantity);
    let count=0,paid=this.purchased;
    for(;count<budget;count++) {
      const i=track===-1?this.ranks.indexOf(Math.min(...this.ranks)):track;
      const cost=rankCost(this.surface.total,paid);
      if(this.ranks[i]>=RANK_CAP||!cost||cost>this.credits) break;
      this.credits-=cost;
      this.ranks[i]++;
      paid++;
    }
    if(!quiet) {
      if(count) this.notice('buy','+'+count+'  ·  '+(track<0?'Balanced tuning':tracks[track][0]));
      else this.notice('error',track!==-1&&this.ranks[track]===RANK_CAP?'Fully tuned':!this.available?
        this.purchased===RANKS?'All tracks complete':'Sweep to earn more tuning ranks':
        'Deliver dust for '+digits(this.price-this.credits)+' more credits');
    }
    return count;
  }
  toggleFit() {
    this.autoFit=!this.autoFit;
    if(this.autoFit) this.buy(-1,RANKS,true);
    this.notice('buy',this.autoFit?'Automatic tuning on':'Choose your own tuning');
  }
  equip(v,t=this.tool) {
    if(this.flight) return false;
    if(!Number.isInteger(t)||t<0||t>=tools.length||!Number.isInteger(v)||v<0||v>=vehicles.length||
        toolGrade[t]>this.grade||vehicleGrade[v]>this.grade) {
      this.notice('error','Earn this blueprint on the moon');return false;
    }
    if(this.load>capacity(this.grade,this.ranks,v)) {
      this.notice('error','Deliver cargo before switching to a smaller tank');return false;
    }
    this.vehicle=v;
    this.tool=t;
    aim(this);
    this.notice('equip',this.label);
    return true;
  }
  choose(slot) {
    if(!Number.isInteger(slot)||slot<0||slot>=slotCount) return false;
    return slot<8?this.equip(0,slot):this.equip(slot-7);
  }
  cycle(step=1) {
    const a=this.roster;
    if(a.length===1) return this.notice('info','Your next broom unlocks at grade 1');
    this.choose(a[(a.indexOf(this.slot)+step+a.length)%a.length]);
  }
  changeView() {
    if(this.vehicle) this.altView=!this.altView;
    else this.view=(this.view+1)%3;
    this.pitch=-.16;
    this.notice('info',this.vehicle?(this.altView?'Raised view':'Chase view'):['Chase view','Helmet view','Raised view'][this.view]);
  }
  recall() {
    if(this.flight) return false;
    if(this.near) {
      if(this.load) {this.notice('info','Hand over your load at the relay');return false;}
      if(this.bookmark) return this.travelTo(-1);
      this.notice('info','Already at the relay');return false;
    }
    const base=this.base;
    this.bookmark={n:this.up.clone(),f:this.front.clone()};
    const p=landingAt(base.n,this.up,this.vehicle,this.vehicle?6.5:5.35);
    beginFlight(this,p,base.n,this.load?'At the relay  ·  Hand over your load':'Back at the relay');
    this.notice('info','Returning to relay '+(base.id+1));
    return true;
  }
  travelTo(plot) {
    if(!Number.isInteger(plot)||plot< -1||plot>=72||this.flight) return false;
    if(this.load>0) {
      this.notice('error','Deliver your cargo to a relay or conveyor before travel');return false;
    }
    if(plot===-1) {
      if(!this.bookmark) return false;
      this.warp(this.bookmark.n,this.bookmark.f);
      this.bookmark=null;
      this.notice('travel','Back on your last strip');
    } else {
      const center=plotCenter(plot);
      const target=this.surface.nearest(center,sectorOf(plot),plot)||center;
      const p=landingAt(target,axes[sectorOf(plot)],this.vehicle,this.vehicle?4.35:2.62);
      this.warp(p,target);
      this.bookmark=null;
      this.notice('travel',siteNames[plot]);
    }
    this.scanTime=0;
    return true;
  }
  build(type) {return construct(this,type);}
  payout(amount,type,id) {
    const earned=type==='remote'?Math.max(1,Math.floor(amount*.8)):amount;
    this.credits+=earned;
    this.sent+=amount;
    this.fees+=amount-earned;
    this.trips++;
    this.launch=4.7;
    this.launchId=id;
    if(this.autoFit) this.buy(-1,RANKS,true);
    this.notice('ship',(type==='remote'?'Remote shipment':type==='belt'?'Conveyor delivery':'Courier launched')+'  +'+digits(earned));
    return earned;
  }
  ship(remote=false) {
    if(this.flight) return 0;
    if(remote&&!this.remoteReady) {this.notice('error','Remote shipping unlocks at 97% restored');return 0;}
    if(!remote&&!this.near) {this.notice('error','Reach a relay or conveyor first');return 0;}
    const amount=this.load+(!remote?this.locker:0);
    if(!amount) {this.notice('error','Cargo tank empty');return 0;}
    this.load=0;
    if(!remote) this.locker=0;
    return this.payout(amount,remote?'remote':'relay',this.base.id);
  }
  interact() {
    if(this.flight) return false;
    const i=this.core;
    if(i>=0) {
      this.found[i]=1;
      this.credits+=CORE_REWARD;
      this.scanNext=0;
      this.notice('core',siteNames[i]+'  ·  Core '+this.coreCount+'/72   +'+digits(CORE_REWARD));
      return true;
    }
    const index=this.inlet;
    if(this.load&&index>=0) return dispatch(this,index);
    if(this.near) return this.ship()>0;
    this.notice('info',index>=0?'Bring dust to this conveyor':'Move closer to an inlet, core or relay');
    return false;
  }
  scan() {
    this.scanTime=scanTime(this.grade,this.ranks);
    this.scanAge=0;
    this.refreshScan();
    this.notice('scan',this.done?'Searching for sun cores':'Tracking dust and sun cores');
  }
  refreshScan() {
    this.scanned=this.surface.nearest(this.up);
    this.scannedCore=null;
    for(let i=0;i<cores.length;i++) if(!this.found[i]&&
      (!this.scannedCore||this.up.dot(cores[i])>this.up.dot(this.scannedCore))) this.scannedCore=cores[i];
    this.scanNext=.35;
  }
  aim() {aim(this);}
  move(i,t,turn) {move(this,i,t,turn);}
  // Follow missed trails locally. Drones transfer to the pilot's tank and
  // spend the same filtration allowance. They cannot clean while unattended.
  collect(limit) {
    const surface=this.surface,span=this.radius;
    limit=Math.min(this.cap-this.load,limit);
    if(limit<=0) return 0;
    let count=surface.brush(this.target,span,limit);
    if(this.vehicle&&count<limit) count+=surface.brush(this.up,span*.91,limit-count);
    const moving=count>0||this.velocity.lengthSq()>.1225;
    for(let j=0;moving&&j<this.assistants&&count<limit;j++) {
      const range=droneRange(this.grade,this.ranks),side=j===0?1:j===1?-1:0;
      let point=this.helpers[j];
      const budget=Math.ceil((limit-count)/(this.assistants-j));
      if(point&&distance(point,this.up)<range) {
        const added=surface.brush(point,1.67,budget);
        if(added) {count+=added;continue;}
      }
      const origin=offset(this.up,j===2?this.front:this.right,(side||-1)*Math.min(range*.46,this.radius+1.04));
      point=surface.findPatch(origin,range);
      if(!point||distance(point,this.up)>range) point=surface.findPatch(this.up,range);
      this.helpers[j]=point;
      if(point) count+=surface.brush(point,1.67,budget);
    }
    if(!count) return 0;
    this.load+=count;
    this.lastGain=this.elapsed;
    this.notice('dust',count);
    return count;
  }
  reconcile() {
    if(this.surface.cleaned>=this.end&&!this.done) {
      this.grade++;
      this.syncLevel();
      if(this.grade>=GRADES) {
        const last=this.surface.finish();
        this.sent+=last;
        this.credits+=last;
        this.done=true;
        this.completedAt=this.elapsed;
        this.working=false;
      } else this.notice('grade','Grade '+this.grade+'  ·  '+milestones[this.grade][0]);
    }
    for(let f=0;f<6;f++) if(!this.surface.left[f]&&!(this.claimed&(1<<f))) {
      this.credits+=SECTOR_REWARD;
      this.claimed|=1<<f;
      this.notice('sector',regions[f]+' restored   +'+digits(SECTOR_REWARD));
    }
    if(this.autoFit&&this.available>0&&this.credits>=this.price) this.buy(-1,RANKS,true);
    if(this.done) this.notice('win','Vesper restored');
  }
  sweep(pilots,dt) {
    let power=0,active=0;
    for(const p of pilots) {
      p.working=!!(p.input.fire&&!this.done&&!p.full&&!p.flight&&p.lift<p.ceiling);
      if(p.working) {
        power+=efficiency(this.grade,this.ranks,p.tool,p.vehicle);
        active++;
      }
    }
    if(!active) {this.work=0;return;}
    this.work+=dt*this.output*Math.min(1,power);
    let units=Math.floor(this.work);
    if(!units) return;
    this.work-=units;
    const budget=units=Math.min(this.end-this.surface.cleaned,units);
    const first=this.rotation++%pilots.length;
    const willing=active>1?[]:null;
    for(let j=0;j<pilots.length&&units>0;j++) {
      const p=pilots[(first+j)%pilots.length];
      if(!p.working) continue;
      const share=Math.ceil(units/active--),taken=p.collect(share);
      units-=taken;
      if(willing&&taken===share&&!p.full) willing.push(p);
      if(p.full) {p.working=false;p.notice('full','Cargo full');}
    }
    // A late pilot on bare glass must not throttle an earlier one on fresh
    // dust. Redistribute only capacity left from this exact simulation step.
    if(willing&&units) {
      let left=willing.length;
      for(const p of willing) {
        if(!units) break;
        units-=p.collect(Math.ceil(units/left--));
        if(p.full) {p.working=false;p.notice('full','Cargo full');}
      }
    }
    if(units<budget) this.reconcile();
  }
  simulate(i,dt,authoritative) {
    if(!Number.isFinite(dt)||dt<=0) return;
    dt=Math.min(.15,dt);
    this.input=i;
    const people=this.peers.size&&authoritative?[this,...this.peers.values()]:[this];
    for(const p of people) {
      if(p.input.jump) p.buffer=.16;
      if(!p.flight) p.pitch=clamp(p.pitch+(p.input.pitch||0),-1.26,.87);
    }
    const steps=Math.ceil(dt*60),t=dt/steps;
    for(let j=0;j<steps;j++) {
      this.elapsed+=t;
      this.launch=Math.max(0,this.launch-t);
      if(authoritative) moveBelts(this,t);
      for(const p of people) p.move(p.input,t,(p.input.yaw||0)/steps);
      if(authoritative) this.sweep(people,t);
    }
    for(const p of people) {
      p.scanAge+=dt;
      if(p.scanTime>0) {
        p.scanTime=Math.max(0,p.scanTime-dt);
        p.scanNext-=dt;
        if(p.scanNext<=0) p.refreshScan();
      }
      if(p!==this) p.input={...p.input,jump:false,yaw:0,pitch:0};
    }
  }
  advance(i,dt) {this.simulate(i,dt,true);}
  predict(i,dt) {this.simulate(i,dt,false);}
  join(id,notice) {
    if(this.peers.has(id)||this.peers.size>=15) return null;
    const p=new Shift(notice,this);
    this.peers.set(id,p);
    return p;
  }
  leave(id) {
    const p=this.peers.get(id);
    if(!p) return;
    this.locker+=p.load;
    p.load=0;
    this.peers.delete(id);
  }
  get held() {
    let cargo=this.locker+this.load;
    for(const p of this.peers.values()) cargo+=p.load;
    return cargo;
  }
}
for(const prop of ['elapsed','credits','trips','sent','fees','grade','done','completedAt','locker','claimed','autoFit',
  'found','ranks','depots','lines','packets','networkVersion','launch','launchId']) {
  const field='_'+prop;
  Object.defineProperty(Shift.prototype,prop,{get(){return this.host[field];},set(value){this.host[field]=value;}});
}
