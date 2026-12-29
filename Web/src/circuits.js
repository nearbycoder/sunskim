import layouts from '../../Campaign/circuits.json';
import {axes,R,forward,blocks,cores,distance,tangent,clamp,PI,V} from './planet.js';

const clearance=8, radius=6.4;
export function clearGate(n) {
  return blocks.every(b=>b.n.distanceToSquared(n)>((b.radius+clearance)/R)**2)&&
    cores.every(c=>c.distanceToSquared(n)>(clearance/R)**2);
}
// Keep the same lap when the pilot builds a new station or picks up a core.
// Moving a gate a few metres avoids procedural rocks on each edition's terrain.
function place(origin,f,r,[x,y]) {
  const p=origin.clone().multiplyScalar(R).addScaledVector(f,x).addScaledVector(r,y).normalize();
  if(clearGate(p)) return p;
  const u=tangent(f,p),v=u.clone().cross(p);
  for(let m=2;m<=32;m+=2) for(let j=0;j<16;j++) {
    const n=p.clone().multiplyScalar(R).addScaledVector(u,m*Math.cos(j*PI/8))
      .addScaledVector(v,m*Math.sin(j*PI/8)).normalize();
    if(clearGate(n)) return n;
  }
  throw Error('No clear survey gate');
}
const cached=[];
export function course(sector) {
  if(!Number.isInteger(sector)||!layouts[sector]) return null;
  if(!cached[sector]) {
    const o=axes[sector],f=forward(o),r=f.clone().cross(o);
    const {name,gates}=layouts[sector];
    const points=gates.map(v=>place(o,f,r,v));
    const length=points.reduce((sum,p,i)=>sum+distance(p,points[(i+1)%points.length]),0);
    cached[sector]={sector,name,points,length:Math.round(length)};
  }
  return cached[sector];
}
export function lapClock(ms,precise=false) {
  const n=Math.floor(ms/1000);
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')+'.'+String(Math.floor(ms%1000)).padStart(3,'0').slice(0,precise?3:1);
}
const delta=V(),toward=V();
function crossed(from,to,p) {
  delta.subVectors(to,from);
  toward.subVectors(p,from);
  const t=clamp(toward.dot(delta)/Math.max(1e-16,delta.lengthSq()),0,1);
  return toward.addScaledVector(delta,-t).lengthSq()<=(radius/R)**2;
}

// This is a local activity, independent of the host's clock and economy.
// next=0 waits for the start. next=12 points back to the start to finish.
export class Circuit {
  constructor(records) {this.records=records;this.previous=V();this.clear();}
  clear() {this.route=null;this.next=this.seconds=0;}
  get target() {return this.route?.points[this.next%12];}
  get following() {return this.route?.points[(this.next+1)%12];}
  get label() {
    return this.next? (this.next===12?'Finish':'Gate '+(this.next+1)+' / 12')+'  ·  '+lapClock(this.seconds*1000):
      this.route.name+'  ·  Start gate';
  }
  mark(s,sector) {
    const route=course(sector);
    if(!route) return false;
    const cancel=this.route===route;
    this.clear();
    if(cancel) return false;
    this.route=route;
    this.warp=s.id;
    this.previous.copy(s.up);
    return true;
  }
  advance(s,dt) {
    if(!this.route) return;
    const from=this.previous;
    const skip=s.flight||this.warp!==s.id||s.up.distanceToSquared(from)>(24/R)**2;
    this.warp=s.id;
    const hit=!skip&&crossed(from,s.up,this.target);
    from.copy(s.up);
    if(skip) {
      const reset=this.next>0;
      this.next=this.seconds=0;
      if(reset) return {reset:true};
      return;
    }
    if(this.next) this.seconds+=dt;
    if(!hit) return;
    if(++this.next<=12) return {gate:this.next};
    const ms=Math.min(2147483647,Math.max(1,Math.round(this.seconds*1000)));
    const {sector,name}=this.route;
    const record=!this.records[sector]||ms<this.records[sector];
    if(record) this.records[sector]=ms;
    this.clear();
    return {name,ms,record};
  }
}
