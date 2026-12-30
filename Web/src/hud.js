import { sectors, cores, distance, clamp } from './world.js';
import { digits, milestones } from './shift.js';
import {reward} from './panels.js';
import {nextGoal,firstRank} from './progress.js';
import {Radar} from './radar.js';
import {FrameMeter} from './display.js';
import { $, $$, key, pct, rankCount } from './menus.js';

const text=(el,v)=>{if (el.textContent!==v) el.textContent=v;};
const html=(el,v)=>{if (el._html!==v) {el.innerHTML=v;el._html=v;}};
const width=(el,v)=>{el.style.width=clamp(v*100,0,100).toFixed(2)+'%';};
const prompts={
  keys:{build:'G',home:'H',remote:'V',interact:'E',view:'C',scan:'F',map:'M',garage:'R',shop:'Q',pause:'Esc',sweep:'Left click',move:'WASD'},
  pad:{build:'D-pad ←',home:'B',remote:'R stick',interact:'X',view:'D-pad →',scan:'D-pad ↑',map:'View',garage:'D-pad ↓',shop:'Y',pause:'Menu',sweep:'RT',move:'L stick'},
  touch:{build:'Antenna',home:'House',remote:'Rocket',interact:'Arrow',view:'Eye',scan:'Radar',map:'Globe',garage:'Car',shop:'Store',pause:'Pause',sweep:'Brush',move:'Pad'}
};
export class HUD {
  constructor() {
    this.nodes={};
    for (const n of $$('#hud [id]')) this.nodes[n.id]=n;
    this.actions=Object.fromEntries($$('#action-row button').map(b=>[b.dataset.act,b]));
    this.buttons=Object.fromEntries($$('[data-press]').map(b=>[b.dataset.press,b]));
    this.radar=new Radar(this.nodes.radar);
    this.zone='';
    this.cargoState={};
    this.unlockTime=0;
    this.meter=new FrameMeter();
    this.occlusion=[];
    // The HUD changes with orientation, notches, input method and text metrics.
    // Cache panel bounds when they resize instead of forcing layout per marker.
    if(typeof ResizeObserver!=='undefined') {
      this.resizeObserver=new ResizeObserver(()=>{this.boundsDirty=true;});
      for (const id of ['hud','track','cargo','resources','quick','instruction','milestone','radar'])
        this.resizeObserver.observe(id==='hud'?$('#hud'):this.nodes[id]);
    }
    this.money=this.ore=this.gear=-1;
    this.spark=this.gain=0;
  }
  device(device) {
    this.deviceName=device;
    this.boundsDirty=true;
    this.keys=prompts[device];
    for (const btn of $$('#quick button')) {
      const label=this.keys[btn.dataset.act];
      html(btn.querySelector('i'),key(label));
      btn.setAttribute('aria-label',btn.title+' ('+label+')');
    }
    this.action('home','Recall');
    this.action('view','Camera');
  }
  action(cmd,label) {html(this.actions[cmd],key(this.keys[cmd])+label);}
  dust(n) { this.gain+=n;this.spark=.44; }
  goal(s,input) {
    const p=this.keys;
    if(s.flight) return 'Shuttle to relay  ·  '+Math.ceil((1-s.flight.progress)*s.flight.duration)+' s';
    if(s.circuit?.route) return s.circuit.label;
    if(s.core!==-1) return p.interact+'  ·  Recover sun core  +12,500';
    if(s.inlet>=0&&s.load) return p.interact+'  ·  Send '+digits(s.load)+' dust along line '+(s.inlet+1);
    if(s.near&&s.locker>0) return p.interact+'  ·  Collect held crew cargo  +'+digits(s.load+s.locker);
    if(s.near&&s.load>0&&(!s.working||s.full)) return p.interact+'  ·  Hand over '+digits(s.load)+' dust';
    if(s.full) return s.remoteReady?p.remote+'  ·  Send for 80% or visit a relay':
      p.home+'  ·  Tank full. Ride back to the relay';
    if(s.done) return s.coreCount<72?p.scan+'  ·  Track the remaining sun cores':'Vesper restored';
    if(s.lift>s.ceiling) return 'Fly lower to collect dust';
    if(!s.trips&&!s.load) {
      if(s.freight) return 'First load on the belt  ·  Paid on arrival';
      if(this.deviceName==='touch') return input.auto?'Drag the pad to sweep rose dust':'Tap the brush, then drag the pad to move';
      if(this.deviceName==='pad') return 'Move with the left stick and hold RT to sweep';
      return 'Move with WASD and hold left click to sweep';
    }
    if(!s.purchased) {
      if(s.available>0&&s.credits>=s.price) return p.shop+'  ·  Choose your first upgrade';
      if(s.grade===0&&!s.available&&s.load&&(!s.working||s.elapsed-s.lastGain<1.85))
        return digits(firstRank(s))+' dust to your first rank';
    }
    if(s.grade===71&&!s.done) {
      const goal=nextGoal(s);
      if(goal.remaining<=10000) return digits(goal.remaining)+' dust to '+goal.name.toLowerCase();
      if(s.remoteReady&&s.load&&!s.near&&!s.working) return p.remote+'  ·  Send for '+digits(s.remoteValue)+' credits (80%)';
    }
    if(s.near&&!s.load&&s.bookmark) return p.home+'  ·  Return to the last strip';
    if(s.scanTime>0||s.working&&s.elapsed-s.lastGain<1.85) return '';
    if(s.working&&s.elapsed-s.lastGain>1.85) return p.scan+'  ·  Find a fresh strip';
    if(s.load&&!s.trips) return p.home+'  ·  Take your dust back to the relay';
    if(s.trips&&s.grade<4&&!s.lines.length&&s.base.distance<56&&s.base.distance>13)
      return p.build+'  ·  Build your first conveyor';
    if(s.surface.percent>94) return p.scan+'  ·  Track the last patches';
    return '';
  }
  cargo(s) {
    const previous=this.cargoState,node=this.nodes;
    const {load,cap,freight,available,purchased,autoFit,remoteReady,done}=s;
    // A crewmate can earn a rank or unlock shipping without changing this
    // pilot's tank. A control switch must also refresh the remote shortcut.
    if(previous.load===load&&previous.cap===cap&&previous.freight===freight&&
       previous.available===available&&previous.purchased===purchased&&previous.autoFit===autoFit&&
       previous.remoteReady===remoteReady&&previous.done===done&&previous.device===this.deviceName) return;
    previous.load=load;previous.cap=cap;previous.freight=freight;
    previous.available=available;previous.purchased=purchased;previous.autoFit=autoFit;
    previous.remoteReady=remoteReady;previous.done=done;previous.device=this.deviceName;
    text(node.load,digits(load)+' / '+digits(cap));
    width(node.fill,load/cap);
    node.cargo.classList.toggle('full',s.full);
    this.action('remote','Remote +'+digits(s.remoteValue));
    text(node['tank-hint'],done?'100% restored':s.full?'Cargo full':freight?digits(freight)+' dust in transit':
      autoFit?'Auto-fit  ·  '+rankCount(purchased):available?rankCount(available)+' ready  ·  '+digits(s.price)+' cr':
      remoteReady?'Remote shipping pays 80%':'Sweep to earn tuning ranks');
  }
  unlock(grade) {
    if(grade>=72) return;
    this.unlockTime=5.5;
    const box=this.nodes.milestone;
    html(this.nodes['reward-art'],reward(grade));
    text(box.querySelector('b'),'Grade '+grade+'  /  Unlocked');
    text(box.querySelector('strong'),milestones[grade][0]);
    text(box.querySelector('span'),milestones[grade][1]);
  }
  clearPoint(x,y,w,h,margin=33) {
    if(this.boundsDirty||this.w!==w||this.h!==h) {
      this.w=w;this.h=h;this.boundsDirty=false;
      this.occlusion=['track','cargo','resources','quick','instruction','milestone','radar']
        .map(key=>this.nodes[key].getBoundingClientRect()).filter(r=>r.width&&r.height);
    }
    const xx=clamp(x,34,w-34);
    let yy=clamp(y,margin,h-margin);
    for(const r of this.occlusion) {
      if(xx<r.left-33||xx>r.right+33||yy<=r.top-margin||yy>=r.bottom+margin) continue;
      yy=r.top>h*.54?r.top-margin:r.bottom+margin;
    }
    return [xx,clamp(yy,margin,h-margin)];
  }
  pin(el,n,s,stage,z=1) {
    el.hidden=!n;
    if (!n) return;
    const {w,h}=stage.size;
    const m=Math.round(distance(s.up,n));
    const point=stage.project(n,z);
    const direct=point.visible&&m<(el.id==='arch'?90:20)&&point.y>h*.16&&point.y<h*.72;
    const side=n.dot(s.right);
    const bearing=Math.atan2(side,n.dot(s.front));
    if(el.id==='arch') el.querySelector('i').style.transform='rotate('+bearing+'rad)';
    const edge=clamp(bearing/(Math.PI*.5),-1,1);
    const x=direct?point.x:w*.5+(w*.5-42)*edge;
    let y=direct?point.y:el.id==='core'?h*.39:h*.3;
    const [xx,yy]=this.clearPoint(x,y,w,h);
    el.style.transform='translate3d('+xx.toFixed(1)+'px,'+yy.toFixed(1)+'px,0) translate(-50%,-50%)';
    text(el.querySelector('b'),(direct?'':bearing<-.12?'‹ ':'')+m+' m'+(!direct&&bearing>.12?' ›':''));
  }
  draw(s,stage,input,dt,frameTime=dt) {
    const node=this.nodes, b=this.buttons;
    if (this.ore!==s.surface.remaining) {
      this.ore=s.surface.remaining;
      text(node.percent,pct(s.surface.percent));
      width(node.progress,s.surface.percent*.01);
    }
    text(node.sector,sectors[s.face]);
    const next=Math.min(72,s.grade+1);
    if(s.grade===71&&!s.done) {
      const target=nextGoal(s);
      text(node.grade,s.remoteReady?'99%':'97%');
      text(node['unlock-title'],target.name);
      width(node['unlock-progress'],target.ratio);
    } else {
      text(node.grade,s.done?'Grade 72':'Next '+next);
      text(node['unlock-title'],s.done?'Restored':milestones[next][0]);
      width(node['unlock-progress'],s.progress);
    }
    this.unlockTime-=dt;
    node.milestone.hidden=this.unlockTime<=0;
    node.fps.hidden=!stage.prefs.fps;
    if(!frameTime) this.meter.reset();
    if(stage.prefs.fps) {
      const fps=frameTime>0?this.meter.advance(frameTime):0;
      text(node.fps,(fps===0?'…':fps<10?fps.toFixed(1):Math.round(fps))+' fps');
    }
    if (s.credits!==this.money) {
      this.money=s.credits;
      text(node.credits,digits(s.credits));
    }
    text(node.cores,s.coreCount+'/72');
    if (s.slot!==this.gear) {
      this.gear=s.slot;
      text(node.tool,s.label);
      node['active-icon'].src='./assets/'+(s.vehicle?s.hover?'hover':'ride':'brush')+'.png';
    }
    this.cargo(s);
    node.toggle.hidden=!input.auto;
    node.jet.hidden=s.jet>.992&&!s.flying;
    if (!node.jet.hidden) width(node.jet.querySelector('i'),s.jet);
    const handoff=s.core!==-1||s.near&&(s.load||s.locker)||s.inlet>=0&&s.load;
    this.actions.remote.hidden=!s.remoteReady||!s.load||s.near||!!s.flight;
    this.actions.interact.hidden=!handoff||!!s.flight;
    this.actions.home.hidden=!!s.flight||s.near&&(!s.bookmark||!!s.load);
    this.action('home',s.near?'Last strip':'Shuttle');
    this.action('interact',s.core!==-1?'Collect core':s.inlet>=0?'Load line':'Ship +'+digits(s.load+s.locker));
    b.toggle.classList.toggle('on',input.auto);
    b.boost.classList.toggle('on',input.run);
    b.interact.classList.toggle('ready',!this.actions.interact.hidden);
    b.home.classList.toggle('ready',s.full&&!s.near);
    b.remote.hidden=!s.remoteReady;
    b.remote.classList.toggle('dim',!s.load);
    this.radar.draw(s,dt);
    const goal=this.goal(s,input);
    node.instruction.hidden=!goal||this.unlockTime>0;
    if (goal) text(node.instruction,goal);
    const target=!s.flight&&s.circuit?.target;
    this.pin(node.arch,target,s,stage,6.6);
    this.pin(node.relay,!target&&s.load&&!s.near&&!s.flight&&s.inlet===-1&&s.scanTime<=0?s.outlet.n:null,s,stage,3.4);
    this.pin(node.core,target&&s.scanTime<=0?null:s.scanTime>0?s.scannedCore:s.core>=0?cores[s.core]:null,s,stage,1.7);
    this.pin(node['dust-pin'],s.scanTime>0&&s.scanned&&distance(s.up,s.scanned)>3?s.scanned:null,s,stage,.5);
    this.spark-=dt;
    node.earn.hidden=this.spark<=0;
    if (this.spark>0) {
      const point=stage.project(s.target,.71);
      const {w,h}=stage.size;
      text(node.earn,'+'+digits(this.gain));
      const [xx,yy]=this.clearPoint(clamp(point.x,36,w-76),clamp(point.y-18,85,h-80),w,h,24);
      node.earn.style.transform='translate3d('+xx.toFixed(0)+'px,'+yy.toFixed(0)+'px,0)';
      node.earn.style.opacity=clamp(this.spark*5,0,1);
    } else this.gain=0;
  }
}
