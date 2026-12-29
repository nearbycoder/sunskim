// A save is 330 independent bands of 32x32 tiles and a small manifest.
// Only touched bands are encoded. Both storage backends retain the previous
// manifest and never overwrite a band referenced by the current generation.
import {TILE,ROW,BYTES} from './world.js';
export const KEY='sunskim:web:2';
export const BANDS=6*ROW,SIZE=ROW*BYTES;
export const MAX_BYTES=4*1024*1024;
const conversion=Uint8Array.from({length:256},(_,x)=>{
  let v=0;
  while(x){v+=x&1;x>>=1;}
  return v;
});
export function population(bytes) {
  let n=0;
  for(let i=0;i<bytes.length;i++) n+=conversion[bytes[i]];
  return n;
}
// A literal spans 1..128 bytes. Runs of 2..65 zeroes or ones dominate a
// swept moon. Bounded overhead even for fully random, fragmented terrain.
export function pack(b) {
  const out=[];
  let i=0;
  while(i<b.length) {
    const c=b[i];
    if((c===0||c===255)&&b[i+1]===c) {
      let end=i+2;
      while(end<b.length&&end-i<65&&b[end]===c) end++;
      out.push(128+(c?64:0)+end-i-2);
      i=end;
    } else {
      const start=i++;
      while(i<b.length&&i-start<128&&((b[i]!==0&&b[i]!==255)||b[i+1]!==b[i])) i++;
      out.push(i-start-1);
      for(let j=start;j<i;j++) out.push(b[j]);
    }
  }
  return btoa(String.fromCharCode(...out));
}
export function unpack(text,bytes) {
  if(typeof text!=='string'||text.length>SIZE*1.4) return false;
  if(!text.length) {bytes.fill(0);return true;}
  const input=atob(text);
  let i=0,o=0;
  while(i<input.length) {
    const v=input.charCodeAt(i++);
    if(v&128) {
      const n=(v&63)+2;
      if(o+n>bytes.length) return false;
      bytes.fill(v&64?255:0,o,o+n);
      o+=n;
    } else {
      if(i+v>=input.length||o+v>=bytes.length) return false;
      for(let j=0;j<=v;j++) bytes[o++]=input.charCodeAt(i++);
    }
  }
  return o===bytes.length;
}
// This is an accidental corruption check, not an authenticity mechanism.
export function checksum(text) {
  let sum=2166136261;
  for(let i=0;i<text.length;i++) sum=Math.imul(sum^text.charCodeAt(i),16777619);
  return (sum>>>0).toString(16);
}
export function pagesOf(surface,previous) {
  const full=previous?.generation!==surface.initial||previous?.source!==surface;
  const pages=full?Array(BANDS).fill(''):previous.pages.slice();
  const changed=full?Array.from({length:BANDS},(_,i)=>i):new Set(Array.from(surface.dirty,t=>Math.floor(t/ROW)));
  for(const i of changed) {
    const bytes=surface.bits.subarray(i*SIZE,(i+1)*SIZE);
    pages[i]=bytes.some(v=>v!==0)?pack(bytes):'';
  }
  return {generation:surface.initial,source:surface,pages,changed};
}
export function unpackPages(pages) {
  if(!Array.isArray(pages)||pages.length!==BANDS) return null;
  const b=new Uint8Array(BANDS*SIZE);
  for(let i=0;i<BANDS;i++) if(!unpack(pages[i],b.subarray(SIZE*i,SIZE*(i+1)))) return null;
  return b;
}
const keyOf=(i,slot)=>'p'+i+'-'+slot;
export function journal(data,state,old,reset,stamp=Math.max(Date.now(),(old?.stamp||0)+1)) {
  const bank=old?.bank.slice()||Array(BANDS).fill(0),writes=[];
  for(const i of state.changed) {
    if(old&&state.pages[i]===old.pages[i]) continue;
    bank[i]=state.pages[i]?(bank[i]===1?2:1):0;
    if(bank[i]) writes.push([keyOf(i,bank[i]),state.pages[i]]);
  }
  const sums=state.pages.map((p,i)=>p===old?.pages[i]?old.sums[i]:checksum(p));
  const body=JSON.stringify({data,bank,sums,stamp});
  const head=JSON.stringify({body,check:checksum(body)});
  writes.push(['previous',reset?'':old?.head||''],['active',head]);
  return {...state,bank,sums,head,writes,stamp};
}
export function readJournal(values,which) {
  const head=values.get(which);
  if(!head) return null;
  const {body,check}=JSON.parse(head);
  if(checksum(body)!==check) return null;
  const {data,bank,sums,stamp=0}=JSON.parse(body);
  if(!Array.isArray(bank)||bank.length!==BANDS||!Array.isArray(sums)||sums.length!==BANDS) return null;
  const pages=bank.map((slot,i)=>slot?values.get(keyOf(i,slot)):'');
  if(pages.some((text,i)=>typeof text!=='string'||sums[i]!==checksum(text))) return null;
  return {data,head,bank,sums,pages,stamp:Number.isSafeInteger(stamp)?stamp:0};
}
export function readLocal(disk) {
  const result=new Map();
  for(const name of ['active','previous']) {
    const item=disk?.getItem(KEY+':'+name);
    if(!item) continue;
    result.set(name,item);
    try {
      const {bank}=JSON.parse(JSON.parse(item).body);
      if(!Array.isArray(bank)||bank.length!==BANDS) continue;
      bank.forEach((slot,i)=>{
        if(slot!==1&&slot!==2) return;
        const k=keyOf(i,slot);
        if(!result.has(k)) result.set(k,disk.getItem(KEY+':'+k));
      });
    } catch {}
  }
  return result;
}
export function writeLocal(disk,list) {
  if(!disk) throw new Error('No local storage');
  for(const [name,value] of list) disk.setItem(KEY+':'+name,value);
}
export function openDatabase() {
  return new Promise((resolve,reject)=>{
    const db=indexedDB.open(KEY,1);
    db.onupgradeneeded=()=>db.result.createObjectStore('campaign');
    db.onsuccess=()=>resolve(db.result);
    db.onerror=()=>reject(db.error||Error('Storage unavailable'));
    db.onblocked=()=>reject(Error('Campaign storage is in use'));
  });
}
export function readDatabase(db) {
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('campaign','readonly');
    const store=tx.objectStore('campaign'),keys=store.getAllKeys(),values=store.getAll();
    tx.oncomplete=()=>resolve(new Map(keys.result.map((k,i)=>[k,values.result[i]])));
    tx.onabort=()=>reject(tx.error);
  });
}
export function writeDatabase(db,list,expected=undefined) {
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('campaign','readwrite');
    const store=tx.objectStore('campaign');
    let conflict=false;
    const write=()=>{
      try {for(const [k,v] of list) store.put(v,k);}
      catch {tx.abort();}
    };
    // Each incremental commit refers to exact banks in the previous one.
    // Reject stale tabs and broken write chains in the same transaction.
    if(expected===undefined) write();
    else {
      const current=store.get('active');
      current.onsuccess=()=>{
        if((current.result||null)!==expected) {conflict=true;tx.abort();}
        else write();
      };
    }
    tx.oncomplete=()=>resolve(true);
    tx.onabort=()=>reject(conflict?Error('Campaign changed in another tab'):tx.error);
  });
}
