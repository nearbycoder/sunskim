import { sectors, cores, home, distance, clamp } from './world.js';
import { digits } from './shift.js';
import { $, $$, key, pct } from './menus.js';

const text=(el,v)=>{if (el.textContent!==v) el.textContent=v;};
const html=(el,v)=>{if (el._html!==v) {el.innerHTML=v;el._html=v;}};
const width=(el,v)=>{el.style.width=clamp(v*100,0,100).toFixed(2)+'%';};
const prompts={
  keys:{home:'H',remote:'V',interact:'E',view:'C',scan:'F',map:'M',garage:'R',shop:'Q',pause:'Esc',sweep:'Left click',move:'WASD'},
  pad:{home:'B',remote:'R stick',interact:'X',view:'D-pad →',scan:'D-pad ↑',map:'View',garage:'D-pad ↓',shop:'Y',pause:'Menu',sweep:'RT',move:'L stick'},
  touch:{home:'House',remote:'Rocket',interact:'Arrow',view:'Eye',scan:'Radar',map:'Globe',garage:'Car',shop:'Store',pause:'Pause',sweep:'Brush',move:'Pad'}
};
export class HUD {
  constructor() {
    this.nodes={};
    for (const n of $$('#hud [id]')) this.nodes[n.id]=n;
    this.actions=Object.fromEntries($$('#action-row button').map(b=>[b.dataset.act,b]));
    this.buttons=Object.fromEntries($$('[data-press]').map(b=>[b.dataset.press,b]));
    this.zone='';
    this.money=this.ore=this.gear=-1;
    this.spark=this.gain=0;
  }
  device(device) {
    this.deviceName=device;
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
    const touch=this.deviceName==='touch', p=this.keys;
    if (s.core!==-1) return p.interact+'  ·  Collect sun core  +450';
    if (s.full) return s.near?p.interact+'  ·  Ship your full tank':p.home+'  ·  Return to the relay with your full tank';
    if (s.done) return s.coreCount<6?p.scan+'  ·  Find the remaining sun cores':'Vesper restored';
    if (s.working && s.load>0) return s.near && s.load>=195?p.interact+'  ·  Ship for '+digits(s.load)+' credits':'';
    if (s.lift>(s.vehicle===2?9.5:2.5+.98*s.tool)) return 'Fly lower to collect dust';
    if (s.near && s.load>0) return p.interact+'  ·  Ship for '+digits(s.load)+' credits';
    if (!s.gear.tools&&s.credits>=195) return p.shop+'  ·  Buy a spin mop for 195 credits';
    if (s.gear.tools&&!s.gear.tank&&s.credits>=160) return p.shop+'  ·  Upgrade your cargo tank';
    if (s.scanTime>0) return '';
    if (!s.load && !s.trips) {
      if (touch) return input.auto?'Drag the pad to sweep pink dust':'Tap the brush, then drag the pad to move';
      if (this.deviceName==='pad') return 'Move with the left stick and hold RT to sweep';
      return 'Move with WASD and hold left click to sweep';
    }
    if (s.surface.percent>92) return p.scan+'  ·  Track the last patches of dust';
    if (!s.trips && s.load>0) return p.home+'  ·  Recall to ship, or keep sweeping';
    return '';
  }
  pin(el,n,s,stage,z=1) {
    el.hidden=!n;
    if (!n) return;
    const {w,h}=stage.size;
    const m=Math.round(distance(s.up,n));
    const point=stage.project(n,z);
    const direct=point.visible&&m<20&&point.y>h*.16&&point.y<h*.72;
    const side=n.dot(s.right);
    const bearing=Math.atan2(side,n.dot(s.front));
    const edge=clamp(bearing/(Math.PI*.5),-1,1);
    const x=direct?point.x:w*.5+(w*.5-42)*edge;
    let y=direct?point.y:el.id==='core'?h*.39:h*.3;
    // Keep bearings below the cargo display and the action hint on short screens.
    if (this.deviceName==='touch') {
      const headroom=w<h?Math.min(240,h*.38):x<185?Math.min(160,h*.46):Math.min(113,h*.31);
      y=Math.max(headroom,y);
    }
    el.style.transform='translate3d('+clamp(x,30,w-30).toFixed(1)+'px,'+y.toFixed(1)+'px,0) translate(-50%,-50%)';
    text(el.querySelector('b'),(direct?'':bearing<-.12?'‹ ':'')+m+' m'+(!direct&&bearing>.12?' ›':''));
  }
  draw(s,stage,input,dt) {
    const node=this.nodes, b=this.buttons;
    if (this.ore!==s.surface.remaining) {
      this.ore=s.surface.remaining;
      text(node.percent,pct(s.surface.percent));
      width(node.progress,s.surface.percent*.01);
    }
    text(node.sector,sectors[s.face]);
    if (s.credits!==this.money) {
      this.money=s.credits;
      text(node.credits,digits(s.credits));
    }
    text(node.cores,s.coreCount+'/6');
    if (s.slot!==this.gear) {
      this.gear=s.slot;
      text(node.tool,s.label);
      node['active-icon'].src='./assets/'+['brush','ride','hover'][s.vehicle]+'.png';
    }
    if (this.lastLoad!==s.load || this.lastCap!==s.cap || this.lastCredits!==s.credits || this.lastDone!==s.done) {
      this.lastLoad=s.load;this.lastCap=s.cap;this.lastCredits=s.credits;this.lastDone=s.done;
      text(node.load,digits(s.load)+' / '+digits(s.cap));
      width(node.fill,s.load/s.cap);
      node.cargo.classList.toggle('full',s.full);
      this.action('remote','Remote +'+digits(s.remoteValue));
      text(node['tank-hint'],s.done?'100% restored':s.full?'Cargo full':!s.gear.tools?'Spin mop  ·  195 credits':s.gear.uplink?'Auto dispatch on':'Remote shipment pays 80%');
    }
    node.toggle.hidden=!input.auto;
    node.jet.hidden=s.jet>.992&&!s.flying;
    if (!node.jet.hidden) width(node.jet.querySelector('i'),s.jet);
    this.actions.remote.hidden=!s.load||s.near;
    this.actions.interact.hidden=s.core===-1&&(!s.near||!s.load);
    this.actions.home.hidden=s.near;
    this.action('interact',s.core===-1?'Ship +'+digits(s.load):'Collect core');
    b.toggle.classList.toggle('on',input.auto);
    b.boost.classList.toggle('on',input.run);
    b.interact.classList.toggle('ready',!this.actions.interact.hidden);
    b.home.classList.toggle('ready',s.full&&!s.near);
    b.remote.classList.toggle('dim',!s.load);
    const goal=this.goal(s,input);
    node.instruction.hidden=!goal;
    if (goal) text(node.instruction,goal);
    this.pin(node.relay,s.load&&!s.near&&s.scanTime<=0?home:null,s,stage,3.4);
    this.pin(node.core,s.scanTime>0?s.scannedCore:s.core>=0?cores[s.core]:null,s,stage,1.7);
    this.pin(node['dust-pin'],s.scanTime>0?s.scanned:null,s,stage,.5);
    this.spark-=dt;
    node.earn.hidden=this.spark<=0;
    if (this.spark>0) {
      const point=stage.project(s.target,.71);
      const {w,h}=stage.size;
      text(node.earn,'+'+digits(this.gain));
      node.earn.style.transform='translate3d('+clamp(point.x,36,w-45).toFixed(0)+'px,'+clamp(point.y-18,85,h-80).toFixed(0)+'px,0)';
      node.earn.style.opacity=clamp(this.spark*5,0,1);
    } else this.gain=0;
  }
}
