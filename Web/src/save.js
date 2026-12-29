import { V, CELLS } from './world.js';

const KEY='sunskim:web:1';
const PREVIOUS=KEY+':previous';
const fields=['elapsed','completedAt','credits','sent','trips','load','found','tool','vehicle','view','altView','pitch'];
const int=(n,max=1000000) => Number.isInteger(n) && n>=0 && n<=max;
const finite=(n,lo,hi) => Number.isFinite(n) && n>=lo && n<=hi;
const vec=x => Array.isArray(x) && x.length===3 && x.every(n=>finite(n,-1.001,1.001)) &&
  Math.abs(V().fromArray(x).length()-1)<.0001;

export function encode(s) {
  const bits=new Uint8Array(Math.ceil(CELLS/8));
  for (let i=0;i<CELLS;i++) if (s.surface.mask[i]) bits[i>>3]|=1<<(i&7);
  return JSON.stringify({
    version:1, total:s.surface.total, gear:s.gear,
    position:s.up.toArray(), forward:s.front.toArray(),
    ...Object.fromEntries(fields.map(k=>[k,s[k]])),
    terrain:btoa(String.fromCharCode(...bits))
  });
}

// Validate the whole save before changing a running game.
export function decode(s,text) {
  try {
    const d=JSON.parse(text);
    if (!d || d.version!==1 || d.total!==s.surface.total || !d.gear ||
        !vec(d.position) || !vec(d.forward) ||
        !finite(d.elapsed,0,1e9) || !finite(d.completedAt,0,d.elapsed) ||
        !int(d.credits) || !int(d.sent,d.total) || !int(d.load,d.total) || !int(d.trips,d.sent) ||
        !int(d.found,63) || !int(d.tool,3) || !int(d.vehicle,2) || !int(d.view,2) ||
        typeof d.altView!=='boolean' || !finite(d.pitch,-1.27,.88) ||
        typeof d.terrain!=='string' || d.terrain.length>CELLS/5) return false;
    for (const {key,count} of s.offers) if (!int(d.gear[key],count)) return false;
    if (d.gear.tools<d.tool || (d.vehicle===1 && !d.gear.rover) || (d.vehicle===2 && !d.gear.glider)) return false;
    const up=V().fromArray(d.position), f=V().fromArray(d.forward);
    if (Math.abs(up.dot(f))>.001) return false;
    const bits=atob(d.terrain);
    if (bits.length!==Math.ceil(CELLS/8)) return false;
    const mask=new Uint8Array(CELLS);
    let left=0;
    for (let i=0;i<CELLS;i++) if (bits.charCodeAt(i>>3)&(1<<(i&7))) {
      if (s.surface.seed[i]!==255) return false;
      mask[i]=255;
      left++;
    }
    if (left+d.load+d.sent!==d.total || (left===0)!==(d.completedAt>0)) return false;
    if (!s.surface.restore(mask)) return false;
    s.warp(up,f);
    for (const key of Object.keys(s.gear)) s.gear[key]=d.gear[key];
    for (const key of fields) s[key]=d[key];
    s.done=!left;
    s.launch=s.scanTime=s.travel=0;
    s.aim();
    return true;
  } catch { return false; }
}

export class Profile {
  constructor(storage) {
    try { this.disk=storage ?? window.localStorage; } catch {}
    this.saved=false;
    this.available=!!this.disk;
    this.last=null;
  }
  load(s) {
    try {
      for (const k of [KEY,PREVIOUS]) {
        const text=this.disk?.getItem(k);
        if (text && decode(s,text)) {
          this.saved=true;
          this.last=text;
          return true;
        }
      }
    } catch { this.available=false; }
    return false;
  }
  save(s,reset=false) {
    try {
      if (!this.disk) return false;
      const value=encode(s);
      if (reset) this.disk.removeItem(PREVIOUS);
      else if (this.last && this.last!==value) this.disk.setItem(PREVIOUS,this.last);
      this.disk.setItem(KEY,value);
      this.last=value;
      this.available=this.saved=true;
      return true;
    } catch {
      this.available=false;
      return false;
    }
  }
  preferences() {
    let p={};
    try { p=JSON.parse(this.disk?.getItem(KEY+':prefs'))||{}; } catch {}
    return {
      sound:p.sound!==false, music:p.music!==false, mirror:p.mirror===true,
      sensitivity:finite(p.sensitivity,.4,2.2)?p.sensitivity:1,
      scale:['auto','low','high'].includes(p.scale)?p.scale:'auto',
      motion:p.motion===undefined ? !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches : !!p.motion,
      touch:['auto','on','off'].includes(p.touch)?p.touch:'auto'
    };
  }
  savePreferences(p) {
    try { this.disk?.setItem(KEY+':prefs',JSON.stringify(p)); } catch {}
  }
}
