import { Quaternion } from 'three';
import { V, R, PI, axes, sectors, faceAt, height, clamp, ease, distance, forward, tangent,
  offset, home, spawn, dock, blocks, cores, Surface } from './world.js';

export const tools = ['Whisk','Spin mop','Vortex','Sun lance'];
export const vehicles = ['On foot','Bumble rover','Manta glider'];
const capacity = [220,850,3100,9800,30000];
const prices = {
  tools:[195,780,1950], tank:[160,490,1425,3550], fins:[420,1200,2880],
  jets:[330,975], rover:[1450], glider:[5100], uplink:[3600]
};
const radii = [.71,1.2,1.97,2.95,2.36,4.05], reach=[2.2,3.1,4.2,6.7,1.61,2.32];
const rates=[60,180,440,830,970,2250];
export const digits = n => n.toLocaleString('en-US');
export const formatTime = seconds => Math.floor(seconds/60)+'m '+String(Math.floor(seconds%60)).padStart(2,'0')+'s';
export function clearPoint(at,r=.47) {
  return blocks.every(b=>distance(at,b.n)>b.radius+r);
}

export class Shift {
  constructor(notify=()=>{}) {
    this.notice=notify;
    this.surface=new Surface();
    this.id=0;
    this.restart();
  }
  restart() {
    this.surface.reset();
    this.elapsed=this.credits=this.trips=this.sent=this.found=this.load=this.tool=this.vehicle=0;
    this.gear=Object.fromEntries(Object.keys(prices).map(k=>[k,0]));
    this.view=0;
    this.altView=false;
    this.done=false;
    this.completedAt=0;
    this.scanTime=this.scanNext=this.launch=0;
    this.scanned=this.scannedCore=null;
    this.flying=false;
    this.travel=0;
    this.working=false;
    this.target=spawn.clone();
    this.warp(spawn,V(1,-.57,0));
  }
  warp(n,f) {
    this.up=n.clone().normalize();
    this.front=tangent(f,n);
    if (this.front.lengthSq()<.5) this.front=forward(n);
    this.pitch=-.16;
    this.velocity=V();
    this.lift=this.climb=this.lean=this.buffer=this.cooldown=this.work=this.kick=0;
    this.grace=.105;
    this.jet=1;
    this.working=this.flying=false;
    this.scanNext=0;
    this.id++;
    this.aim();
  }
  get right() { return this.front.clone().cross(this.up); }
  get face() { return faceAt(this.up); }
  get slot() { return this.vehicle?this.vehicle+3:this.tool; }
  get label() { return this.vehicle?vehicles[this.vehicle]:tools[this.tool]; }
  get radius() { return radii[this.slot]*(1+.16*this.gear.fins); }
  get cap() { return capacity[this.gear.tank]+[0,3100,10000][this.vehicle]; }
  get full() { return this.load>=this.cap; }
  get near() { return distance(home,this.up)<(this.vehicle?8.9:6.75) && this.lift<5; }
  get remoteValue() { return this.load?Math.max(1,Math.floor(this.load*.8)):0; }
  get coreCount() { return this.found.toString(2).replaceAll('0','').length; }
  get core() {
    if (this.lift>4.5) return -1;
    return cores.findIndex((c,i) => !(this.found & (1<<i)) && distance(c,this.up)<(this.vehicle?4:3));
  }
  get offers() {
    const g=this.gear, level=Math.min(g.tools+1,3);
    return Object.entries(prices).map(([key,p])=>{
      const max=g[key]>=p.length;
      const [title,copy,image]={
        tools:[tools[level],['Twin rotors sweep wider strips.','Pull dust from 4 metres away.','Strip panels with a beam of light.','All four tools are yours.'][g.tools],'tool'+level],
        tank:['Cargo tank','Carry '+digits(capacity[Math.min(g.tank+1,4)])+' dust on foot.','tank'],
        fins:['Intake fins','Wider, faster sweep on every rig.','fins'],
        jets:['Jet boots',g.jets?'More flight time and faster runs.':'Hold jump to fly. Land to refuel.','jets'],
        rover:['Bumble rover','Drive with 3,100 extra cargo.','rover'],
        glider:['Manta glider','Fly with 10,000 extra cargo.','glider'],
        uplink:['Auto dispatch','Ship full tanks remotely for 80%.','rocket']
      }[key];
      return {key,title,copy,image,cost:p[g[key]]||0,max,level:g[key],count:p.length};
    });
  }
  buy(key) {
    const offer=this.offers.find(o=>o.key===key);
    if (!offer || offer.max) return false;
    if (this.credits<offer.cost) {
      this.notice('error','Earn '+digits(offer.cost-this.credits)+' more credits');
      return false;
    }
    this.credits-=offer.cost;
    this.gear[key]++;
    if (key==='tools') {this.tool=this.gear.tools;this.vehicle=0;}
    if (key==='rover' || key==='glider') this.vehicle=key==='rover'?1:2;
    this.aim();
    this.notice('buy',offer.title+' equipped');
    return true;
  }
  equip(vehicle,tool=this.tool) {
    if (![0,1,2].includes(vehicle) || !Number.isInteger(tool) || tool<0 ||
        tool>this.gear.tools || (vehicle===1 && !this.gear.rover) || (vehicle===2 && !this.gear.glider)) {
      this.notice('error','Unlock this in the workshop');
      return false;
    }
    this.vehicle=vehicle;
    this.tool=tool;
    this.aim();
    this.notice('equip',this.label);
    return true;
  }
  cycle(step=1) {
    const slots=Array.from({length:this.gear.tools+1},(_,i)=>i);
    if (this.gear.rover) slots.push(4);
    if (this.gear.glider) slots.push(5);
    if (slots.length===1) return this.notice('info','Unlock more gear in the workshop');
    const slot=slots[(slots.indexOf(this.slot)+step+slots.length)%slots.length];
    this.equip(slot>=4?slot-3:0,slot>=4?this.tool:slot);
  }
  changeView() {
    if (this.vehicle) this.altView=!this.altView;
    else this.view=(this.view+1)%3;
    this.pitch=-.16;
    this.notice('info',this.vehicle?(this.altView?'Raised view':'Chase view'):['Chase view','Helmet view','Raised view'][this.view]);
  }
  recall() {
    this.warp(dock,home);
    this.scanTime=0;
    this.notice('travel',this.load?'At the relay · Ship your cargo':'Back at the relay');
  }
  travelTo(face) {
    if (!Number.isInteger(face) || face<0 || face>=6) return false;
    const base=axes[face];
    const fresh=this.surface.nearest(base,face);
    let spot=base, look=face===0?V(1,-.57,0):forward(base).negate();
    if (fresh && distance(fresh,base)>5) {
      // Approach from a clear direction so a rock cannot trap a newly landed rig.
      const f=forward(fresh);
      for (let i=0;i<16;i++) {
        const test=offset(fresh,f.clone().applyAxisAngle(fresh,i*PI/8),this.vehicle?3.6:2.7);
        if (clearPoint(test,this.vehicle?1.58:.48)) {spot=test;look=fresh;break;}
      }
    }
    this.warp(spot,look);
    this.scanTime=0;
    this.notice('travel',sectors[face]);
    return true;
  }
  ship(remote=false) {
    if (!this.load || (!remote && !this.near)) {
      this.notice('error',this.load?'Return to the relay first':'Your cargo tank is empty');
      return 0;
    }
    const earned=remote?this.remoteValue:this.load;
    this.credits+=earned;
    this.sent+=this.load;
    this.load=0;
    this.trips++;
    this.launch=4.7;
    this.notice('ship',(remote?'Remote shipment':'Courier launched')+'  +'+digits(earned));
    return earned;
  }
  interact() {
    const i=this.core;
    if (i!==-1) {
      this.found|=1<<i;
      this.credits+=450;
      this.scanNext=0;
      this.notice('core','Sun core '+this.coreCount+'/6   +450');
    } else if (this.near) this.ship();
    else this.notice('info','Get closer to a core or the relay');
  }
  scan() {
    this.scanTime=10;
    this.refreshScan();
    this.notice('scan',this.done?'Searching for sun cores':'Tracking dust and sun cores');
  }
  refreshScan() {
    this.scanned=this.surface.nearest(this.up);
    this.scannedCore=null;
    for (let i=0;i<cores.length;i++) {
      if (this.found&(1<<i)) continue;
      if (!this.scannedCore || this.up.dot(cores[i])>this.up.dot(this.scannedCore)) this.scannedCore=cores[i];
    }
    this.scanNext=.32;
  }
  aim() {
    const range=reach[this.slot];
    const meters=this.vehicle ? range*(this.velocity.dot(this.front)<-.2?-.62:1)
      : clamp((1.47+this.lift)/Math.tan(clamp(-this.pitch,.01,1.43)),.37,range);
    this.target=offset(this.up,this.front,meters);
  }
  move(i,t,turn) {
    const up=this.up, f=this.front, v=this.velocity, rig=this.vehicle;
    const wheel=rig===1, wing=rig===2;
    const x=i.x||0,y=i.y||0;
    f.applyAxisAngle(up,-turn-(wheel?x*1.8*t:0));
    const intent=f.clone().multiplyScalar(y).addScaledVector(this.right,wheel?0:x).clampLength(0,1);
    const response=wheel?6:wing?6.8:this.lift>0?8:18.5;
    const brake=rig?8.6:this.lift>0?3.7:21;
    const speed=(wing?13:wheel?9.6:4.9+.35*this.gear.jets)*(i.run?(rig?1.36:1.61):1);
    v.lerp(intent.multiplyScalar(speed),ease(intent.lengthSq()>.00001?response:brake,t));
    if (v.lengthSq()<1e-5) v.setScalar(0);
    const next=offset(up,v,t);
    const clearance=wing?1.36:wheel?.98:.32;
    for (const b of blocks) {
      if (this.lift>b.tall+.15 || (rig && b.tall<1)) continue;
      const angle=(b.radius+clearance)/R;
      if (b.n.distanceToSquared(next)>=angle*angle) continue;
      let normal=tangent(next,b.n);
      if (normal.lengthSq()<.5) normal=forward(b.n);
      next.copy(b.n).multiplyScalar(Math.cos(angle)).addScaledVector(normal,Math.sin(angle)).normalize();
      v.addScaledVector(normal,-Math.min(normal.dot(v),0));
    }
    const q=new Quaternion().setFromUnitVectors(up,next);
    f.applyQuaternion(q).projectOnPlane(next).normalize();
    v.applyQuaternion(q).projectOnPlane(next);
    this.travel+=v.length()*t;
    this.lean+=(x-this.lean)*ease(9,t);
    this.kick*=Math.exp(-13*t);
    if (this.lift<.001) {
      this.grace=.105;
      this.jet=Math.min(1,this.jet+t*.63);
    } else this.grace-=t;
    if (this.buffer>0 && this.grace>0) {
      this.climb=rig?3.4:4.52;
      this.grace=this.buffer=0;
      this.cooldown=.18;
      this.notice('jump');
    }
    this.buffer-=t;
    this.cooldown-=t;
    this.flying=!!(i.hold && (wing || (!rig && this.gear.jets)) && this.jet>0 && this.cooldown<=0);
    if (this.flying) {
      this.climb=Math.min(5.85,this.climb+7.4*t);
      this.jet=Math.max(0,this.jet-t/(wing?3.1:.53+this.gear.jets*.68));
    } else this.climb-=t*(rig?7.7:6.1);
    if (this.lift>0) this.lift+=clamp(height(up)-height(next),-.19,.19);
    this.lift+=this.climb*t;
    if (this.lift<=0) {
      if (this.climb<-1.85) this.kick=clamp(-this.climb/5.2,0,1.4);
      this.lift=this.climb=0;
    }
    this.up=next;
  }
  sweep(t,fire) {
    this.aim();
    this.working=!!(fire && !this.done && !this.full && this.lift<(this.vehicle===2?9.5:2.5+.98*this.tool));
    if (!this.working) {this.work=0;return;}
    this.work+=rates[this.slot]*(1+.19*this.gear.fins)*t;
    const budget=Math.min(this.cap-this.load,Math.floor(this.work));
    if (!budget) return;
    this.work-=budget;
    const old=this.surface.left.slice();
    let count=this.surface.brush(this.target,this.radius,budget);
    if (this.vehicle && count<budget) count+=this.surface.brush(this.up,this.radius*.89,budget-count);
    if (!count) return;
    this.load+=count;
    this.notice('dust',count);
    if (this.surface.remaining<=this.surface.total*.01) {
      // The orbital array collects scattered last specks and settles them separately.
      const last=this.surface.finish();
      this.sent+=last;
      this.credits+=last;
      this.done=true;
      this.completedAt=this.elapsed;
      this.working=false;
    }
    for (let f=0;f<6;f++) if (old[f] && !this.surface.left[f]) {
      this.credits+=300;
      this.notice('sector',sectors[f]+' restored   +300');
    }
    if (this.full && this.gear.uplink) this.ship(!this.near);
    if (this.done) this.notice('win','Vesper restored');
    else if (this.full) this.notice('full','Cargo full');
  }
  advance(i,dt) {
    if (!Number.isFinite(dt) || dt<=0) return;
    dt=Math.min(.15,dt);
    this.elapsed+=dt;
    this.launch=Math.max(0,this.launch-dt);
    const steps=Math.ceil(dt*120), t=dt/steps;
    if (i.jump) this.buffer=.16;
    this.pitch=clamp(this.pitch+(i.pitch||0),-1.26,.87);
    for (let s=0;s<steps;s++) {
      this.move(i,t,(i.yaw||0)/steps);
      this.sweep(t,i.fire);
    }
    if (this.scanTime>0) {
      this.scanTime=Math.max(0,this.scanTime-dt);
      this.scanNext-=dt;
      if (this.scanNext<=0) this.refreshScan();
    }
  }
}
