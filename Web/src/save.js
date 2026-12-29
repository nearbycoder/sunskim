import {deckHeight} from './freight.js';
import {V,depots,distance,AREA} from './world.js';
import {toolGrade,vehicleGrade} from '../../Campaign/catalog.js';
import {CORE_REWARD,SECTOR_REWARD,SECONDS,GRADES,RANK_CAP,TRACKS,threshold,gradeFor,ranksFor,rankCost,
  capacity,beltLength,beltKits,relayKits,hopper} from '../../Campaign/rules.js';
import {KEY,BANDS,SIZE,MAX_BYTES,population,checksum,pagesOf,unpackPages,journal,readJournal,
  readLocal,writeLocal,openDatabase,readDatabase,writeDatabase} from './storage.js';
export {MAX_BYTES};
const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
const finite=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
const vec=x=>Array.isArray(x)&&x.length===3&&x.every(n=>finite(n,-1.001,1.001))&&
  Math.abs(V().fromArray(x).length()-1)<.00001;
const vector=x=>V().fromArray(x);
const orientation=(u,f)=>vec(u)&&vec(f)&&Math.abs(vector(u).dot(vector(f)))<.0001;
const sum=(a,b)=>a+b;
const fields=['elapsed','completedAt','credits','sent','trips','load','fees','tool','vehicle','view','altView','pitch',
  'autoFit','grade','claimed','lift','jet','travel'];
export function snapshot(s) {
  const f=s.flight;
  return {total:s.surface.total,cleaned:s.surface.cleaned,
    ...Object.fromEntries(fields.map(k=>[k,s[k]])),
    locker:s.held-s.load,found:s.found.slice(),ranks:s.ranks.slice(),
    up:s.up.toArray(),front:s.front.toArray(),
    bookmark:s.bookmark?[s.bookmark.n.toArray(),s.bookmark.f.toArray()]:null,
    flight:f?{a:f.a.toArray(),to:f.to.toArray(),look:f.look.toArray(),start:f.start,
      end:f.end,progress:f.progress,duration:f.duration}:null,
    relays:s.depots.slice(depots.length).map(n=>n.toArray()),
    lines:s.lines.map(l=>[l.n.toArray(),l.to]),
    packets:s.packets.map(p=>[p.at,p.amount,p.meters])};
}
export function encode(s) {
  const data=snapshot(s),terrain=pagesOf(s.surface).pages;
  const check=checksum(JSON.stringify([data,terrain]));
  return JSON.stringify({game:'sunskim',version:2,data,terrain,check});
}
export function validateState(s,d) {
  if(!d||d.total!==s.surface.total||!int(d.cleaned,d.total)||!orientation(d.up,d.front)||
    !finite(d.elapsed,0,1e9)||!finite(d.completedAt,0,d.elapsed)||!finite(d.travel,0,1e11)||
    !int(d.credits,2*d.total)||!int(d.sent,d.total)||!int(d.fees,d.sent)||!int(d.trips,d.sent)||
    !int(d.locker,d.total)||!int(d.tool,7)||!int(d.vehicle,6)||!int(d.view,2)||
    typeof d.altView!=='boolean'||typeof d.autoFit!=='boolean'||!finite(d.pitch,-1.27,.88)||
    !finite(d.lift,0,100)||!finite(d.jet,0,1)||!int(d.claimed,63)) return false;
  const {total,cleaned,ranks,grade:g}=d;
  if(g!==gradeFor(total,cleaned)||toolGrade[d.tool]>g||vehicleGrade[d.vehicle]>g||
    (g===GRADES)!==(cleaned===total)||(d.completedAt>0)!==(g===GRADES)) return false;
  const fraction=g===GRADES?0:(cleaned-threshold(total,g))/(threshold(total,g+1)-threshold(total,g));
  if((d.completedAt||d.elapsed)+.1<(g+fraction)*SECONDS) return false;
  if(!Array.isArray(ranks)||ranks.length!==TRACKS||!ranks.every(r=>int(r,RANK_CAP))||
    !int(d.load,capacity(g,ranks,d.vehicle))||!Array.isArray(d.found)||d.found.length!==72||!d.found.every(x=>int(x,1))) return false;
  const spent=ranks.reduce(sum,0);
  if(spent>ranksFor(total,cleaned,g)) return false;
  let credits=d.sent-d.fees+d.found.reduce(sum,0)*CORE_REWARD+d.claimed.toString(2).replaceAll('0','').length*SECTOR_REWARD;
  for(let j=0;j<spent;j++) credits-=rankCost(total,j);
  if(credits!==d.credits) return false;
  if(d.bookmark!==null&&(!Array.isArray(d.bookmark)||d.bookmark.length!==2||!orientation(...d.bookmark))) return false;
  if(d.flight!==null) {
    const f=d.flight;
    if(!f||!vec(f.a)||!vec(f.to)||!vec(f.look)||!finite(f.start,0,100)||!finite(f.end,0,60)||
      !finite(f.progress,0,1)||!finite(f.duration,1,36)) return false;
  }
  if(!Array.isArray(d.relays)||d.relays.length>relayKits(g)||!d.relays.every(vec)||
    !Array.isArray(d.lines)||d.lines.length>beltKits(g)||!Array.isArray(d.packets)||d.packets.length>192) return false;
  const stations=depots.concat(d.relays.map(vector)),lines=[],packets=[],storage=[];
  for(const row of d.lines) {
    if(!Array.isArray(row)||row.length!==2||!vec(row[0])||!Number.isInteger(row[1])||
      row[1]<-lines.length||row[1]>=stations.length) return false;
    const n=vector(row[0]),to=row[1],target=to<0?lines[~to].n:stations[to],len=distance(n,target);
    if(len<9.999||len>beltLength(g,ranks)+.001) return false;
    lines.push({n,to,len});storage.push(0);
  }
  let counted=d.load+d.locker+d.sent;
  for(const row of d.packets) {
    if(!Array.isArray(row)||row.length!==3) return false;
    const [at,amount,meters]=row;
    if(!int(at,lines.length-1)||!int(amount,total)||!amount||!finite(meters,0,lines[at].len+.001)) return false;
    storage[at]+=amount;
    if(storage[at]>hopper(g,ranks)) return false;
    counted+=amount;
    packets.push({at,amount,meters});
  }
  return counted===cleaned?{stations,lines,packets}:false;
}
function prepare(s,d,pages) {
  const freight=validateState(s,d);
  if(!freight) return null;
  const bits=unpackPages(pages);
  if(!bits||!s.surface.validateBits(bits)) return null;
  let cleaned=0,claimed=0;
  for(let f=0;f<6;f++) {
    const count=population(bits.subarray(f*AREA/8,(f+1)*AREA/8));
    cleaned+=count;
    if(count===s.surface.counts[f]) claimed|=1<<f;
  }
  if(cleaned!==d.cleaned||claimed!==d.claimed) return null;
  return {d,bits,freight};
}
export function inspect(s,text) {
  try {
    if(typeof text!=='string'||!text.length||text.length>MAX_BYTES) return null;
    const {game,version,data,terrain,check}=JSON.parse(text);
    if(game!=='sunskim'||version!==2||check!==checksum(JSON.stringify([data,terrain]))) return null;
    return prepare(s,data,terrain);
  } catch {return null;}
}
export function applyState(s,d,freight) {
  s.warp(vector(d.up),vector(d.front));
  for(const k of fields) s[k]=d[k];
  s.found=d.found.slice();
  s.ranks=d.ranks.slice();
  s.locker=d.locker;
  s.depots=freight.stations;
  s.lines=freight.lines;
  s.packets=freight.packets;
  s.networkVersion++;
  s.floor=deckHeight(s,s.up);
  s.done=s.surface.remaining===0;
  s.bookmark=d.bookmark?{n:vector(d.bookmark[0]),f:vector(d.bookmark[1])}:null;
  const f=d.flight;
  if(f) s.flight={a:vector(f.a),to:vector(f.to),look:vector(f.look),start:f.start,end:f.end,progress:f.progress,
    duration:f.duration,label:d.load?'At the relay  ·  Hand over your load':'Back at the relay'};
  s.launch=s.launchId=s.scanTime=s.work=s.scanAge=s.rotation=s.lastGain=0;
  s.scanned=s.scannedCore=null;
  s.syncLevel();
  s.aim();
}
export function applySave(s,prepared) {
  if(!prepared||s.peers.size||!s.surface.restore(prepared.bits)) return false;
  applyState(s,prepared.d,prepared.freight);
  return true;
}
export const decode=(s,text)=>applySave(s,inspect(s,text));

export class Profile {
  constructor(storage) {
    try {this.disk=storage??window.localStorage;} catch {}
    this.saved=this.recovered=false;
    this.available=!!this.disk;
    this.last=null;
    this.serial=0;
    this.pending=Promise.resolve();
  }
  // Native WebViews differ in IndexedDB availability. The local backend
  // uses exactly the same atomic manifest scheme and validation rules.
  async open(s) {
    let database;
    try {
      if(globalThis.indexedDB) {
        const db=await openDatabase();
        database=await readDatabase(db);
        this.db=db;
        this.dbHead=database.get('active')||null;
        this.available=true;
      }
    } catch {}
    let local;
    try {local=readLocal(this.disk);} catch {if(!this.db) this.available=false;}
    return this.restore(s,database,local);
  }
  load(s,items=null) {
    try {return this.restore(s,null,items??readLocal(this.disk));}
    catch {if(!this.db) this.available=false;return false;}
  }
  restore(s,database,local) {
    const options=[];
    for(const source of [database,local]) if(source) {
      for(const which of ['active','previous']) {
        try {
          const state=readJournal(source,which);
          if(state) options.push({state,source,which});
        } catch {}
      }
    }
    // A quota failure may have written a newer checkpoint to localStorage.
    // Never silently roll back to an older, valid IndexedDB checkpoint.
    options.sort((a,b)=>b.state.stamp-a.state.stamp);
    this.localHead=local?.get('active')||null;
    this.localLast=options.find(o=>o.source===local)?.state;
    for(const {state,source,which} of options) {
      try {
        if(!applySave(s,prepare(s,state.data,state.pages))) continue;
        this.last={...state,source:s.surface,generation:s.surface.initial};
        this.saved=this.available=true;
        this.recovered=which==='previous';
        if(source===local&&this.db) {
          this.localLast=this.last;
          this.last=null;
          this.save(s);
        }
        return true;
      } catch {}
    }
    return false;
  }
  writeLocalCheckpoint(next) {
    // Compare before opening a second writer on the same storage area.
    if(this.localHead!==undefined&&(this.disk?.getItem(KEY+':active')||null)!==this.localHead)
      throw Error('Campaign changed in another tab');
    writeLocal(this.disk,next.writes);
    this.localHead=next.head;
    this.localLast=next;
  }
  save(s,reset=false) {
    if(this.conflict) return false;
    try {
      const data=snapshot(s),state=pagesOf(s.surface,this.last);
      const stamp=Math.max(Date.now(),(this.last?.stamp||0)+1,(this.localLast?.stamp||0)+1);
      const next=journal(data,state,this.last,reset,stamp);
      if(this.db) {
        const serial=++this.serial,oldHead=this.dbHead;
        this.dbHead=next.head;
        this.pending=writeDatabase(this.db,next.writes,oldHead).catch(error=>{
          if(error?.message==='Campaign changed in another tab'&&!this.failedWrite) this.conflict=true;
          this.failedWrite=true;
          if(serial!==this.serial) return false;
          this.db=null;this.last=null;
          // Use the immutable snapshot from the attempted save, even if the
          // active moon has since switched to a guest session or restarted.
          if(!this.conflict) try {
            const all=Array.from({length:BANDS},(_,i)=>i);
            const copy=journal(data,{...state,changed:all},this.localLast,reset,next.stamp);
            this.writeLocalCheckpoint(copy);
            this.last=copy;
            this.available=this.saved=true;
            return true;
          } catch {}
          this.available=false;
          this.onError?.();
          return false;
        });
      } else {
        this.writeLocalCheckpoint(next);
        this.pending=Promise.resolve(true);
      }
      s.surface.dirty.clear();
      this.last=next;
      this.available=this.saved=true;
      return true;
    } catch(error) {
      if(error?.message==='Campaign changed in another tab') this.conflict=true;
      this.available=false;
      return false;
    }
  }
  preferences() {
    let p={};
    try {p=JSON.parse(this.disk?.getItem(KEY+':prefs'))||{};} catch {}
    return {
      paint:Number.isInteger(p.paint)?p.paint:0,
      circuits:Array.from({length:6},(_,i)=>{
        const ms=Array.isArray(p.circuits)?p.circuits[i]:0;
        return Number.isInteger(ms)&&ms>0&&ms<=2147483647?ms:0;
      }),
      sound:p.sound!==false,music:p.music!==false,mirror:p.mirror===true,
      sensitivity:finite(p.sensitivity,.4,2.2)?p.sensitivity:1,
      scale:['auto','low','high'].includes(p.scale)?p.scale:'auto',
      motion:p.motion===undefined?!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches:!!p.motion,
      touch:['auto','on','off'].includes(p.touch)?p.touch:'auto',
      deadzone:finite(p.deadzone,.06,.34)?p.deadzone:.16,rumble:p.rumble!==false,
      curve:['linear','soft','fine'].includes(p.curve)?p.curve:'soft',fixed:p.fixed===true,
      invert:p.invert===true,sprint:p.sprint===true,contrast:p.contrast===true,
      frameCap:[0,30,60,90,120].includes(p.frameCap)?p.frameCap:0,fps:p.fps===true
    };
  }
  savePreferences(p) {try {this.disk?.setItem(KEY+':prefs',JSON.stringify(p));} catch {}}
}
