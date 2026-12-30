// Read-only companion to Web/src/save.js and Sunskim/Source/Sunskim/Profile.cpp.
// No profile is opened. Only summaries and a reduced map leave the worker.
import {portablePixels,nativePixels,tones} from './coverage.js';
import {Surface} from '../src/world.js';
import {inspect,MAX_BYTES} from '../src/save.js';
import {toolGrade,vehicleGrade} from '../../Campaign/catalog.js';
import {SIDE,CORE_COUNT,GRADES,TRACKS,MAX_LINES,RANK_CAP,CORE_REWARD,SECTOR_REWARD,
  capacity,gradeFor,threshold,relayKits,beltKits,hopper,ranksFor,rankCost} from '../../Campaign/rules.js';
import counts from './native-sites.json';

const signature=0x32534b56,header=316,bitBytes=6*SIDE*SIDE/8;
const sum=list=>list.reduce((a,b)=>a+b,0);
const check=ok=>{if(!ok) throw Error('Invalid campaign');};
const bits=Uint8Array.from({length:256},(_,i)=>i.toString(2).replaceAll('0','').length);
const crcTable=Uint32Array.from({length:256},(_,n)=>{
  for(let i=0;i<8;i++) n=(n>>>1)^((n&1)?0xedb88320:0);
  return n;
});
export function crc(bytes) {
  let result=0xffffffff;
  for(const b of bytes) result=crcTable[(result^b)&255]^(result>>>8);
  return (~result)>>>0;
}

// Stop at the surface size even for malformed compressed data.
export async function terrain(input) {
  check(input.byteLength>=2&&input.byteLength<=bitBytes+1);
  if(input[0]===0) {
    check(input.byteLength===bitBytes+1);
    return input.subarray(1);
  }
  check(input[0]===1);
  if(typeof DecompressionStream==='undefined') throw Error('Unsupported compression');
  const source=new Blob([input.subarray(1)]).stream().pipeThrough(new DecompressionStream('deflate'));
  const reader=source.getReader(),out=new Uint8Array(bitBytes);
  let at=0;
  try {
    for(;;) {
      const {done,value}=await reader.read();
      if(done) break;
      check(at+value.length<=bitBytes);
      out.set(value,at);
      at+=value.length;
    }
    check(at===bitBytes);
    return out;
  } finally {
    await reader.cancel().catch(()=>{});
  }
}

// Native sites are groups of 16x16 bins. Browser sites have slightly different
// boundaries and are counted by Surface.restore instead.
function siteLeft(mask) {
  const left=counts.slice(),bin=16,row=SIDE/bin;
  const cols=Array.from({length:5},(_,i)=>Math.ceil(i*row/4)*bin/8);
  for(let f=0;f<6;f++) for(let y=0;y<SIDE;y++) {
    const start=(f*SIDE+y)*SIDE/8,group=12*f+4*Math.floor(Math.floor(y/bin)*3/row);
    for(let x=0;x<4;x++) {
      let taken=0;
      for(let b=start+cols[x];b<start+cols[x+1];b++) taken+=bits[mask[b]];
      left[group+x]-=taken;
    }
  }
  check(left.every(k=>k>=0));
  return left;
}

async function unreal(bytes,d,options) {
  const n=bytes.length;
  check(n>=header+6&&n<=bitBytes+32768);
  const u=pos=>d.getUint32(pos,true),time=pos=>d.getFloat64(pos,true);
  check(u(n-4)===crc(bytes.subarray(0,n-4)));
  const total=u(4),cleaned=u(8),polished=u(12),elapsed=time(16),active=time(24);
  const load=u(84),tool=u(88),vehicle=u(92),grade=u(220),credits=u(224),trips=u(228);
  const sent=u(232),claimed=u(236),relays=u(304),lines=u(308),packets=u(312);
  check(total===sum(counts)&&cleaned<=total&&grade===gradeFor(total,cleaned)
    &&(grade===GRADES)===(cleaned===total)&&polished<=total-threshold(total,GRADES)
    &&(!polished||cleaned===total)&&elapsed>=0&&elapsed<1e9&&active>=0&&active<=elapsed+1
    &&toolGrade[tool]<=grade&&vehicleGrade[vehicle]<=grade&&trips<=total&&claimed<64
    &&relays<=relayKits(grade)&&lines<=beltKits(grade)&&packets<=4*MAX_LINES&&u(240)<=1&&u(300)<=255);
  const ranks=Array.from({length:TRACKS},(_,i)=>u(244+4*i));
  const found=Array.from({length:CORE_COUNT},(_,i)=>u(292+4*(i>>5))>>>(i&31)&1);
  check(ranks.every(r=>r<=RANK_CAP)&&sum(ranks)<=ranksFor(total,cleaned,grade)
    &&load<=capacity(grade,ranks,vehicle));
  let gross=sent+CORE_REWARD*sum(found)+SECTOR_REWARD*bits[claimed];
  for(let j=0;j<sum(ranks);j++) gross-=rankCost(total,j);
  check(credits<=gross&&credits>=gross-sent);
  let pos=header+24*relays+56*lines,transit=0;
  check(pos+16*packets+6<=n);
  for(let i=0;i<packets;i++,pos+=16) {
    const amount=u(pos+4);
    check(u(pos)<lines&&amount>0&&amount<=hopper(grade,ranks)&&Number.isFinite(time(pos+8))&&time(pos+8)>=0);
    transit+=amount;
  }
  check(sent+transit+load+polished===cleaned);
  const cleanedBits=await terrain(bytes.subarray(pos,n-4));
  const left=siteLeft(cleanedBits);
  check(sum(left)===total-cleaned);
  const chart=options?.native?nativePixels(await options.native(),cleanedBits):null;
  return {chart,edition:'Windows Unreal',total,cleaned,grade,credits,trips,elapsed,tool,vehicle,load,locker:0,autoFit:!!u(240),
    ranks,found,lines,relays,transit,initial:counts.slice(),left};
}

export async function readSave(file,options) {
  check(file.size>=4&&file.size<=MAX_BYTES);
  const buf=await file.arrayBuffer(),bytes=new Uint8Array(buf),d=new DataView(buf);
  if(d.getUint32(0,true)===signature) return unreal(bytes,d,options);
  const surface=new Surface(),state=inspect({surface},new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  check(state);
  const base=options?.map?portablePixels(surface.mask):null;
  check(surface.restore(state.bits));
  const chart=base?tones(base,portablePixels(surface.mask)):null;
  const {total,cleaned,grade,credits,trips,elapsed,tool,vehicle,load,locker,autoFit,ranks,found,lines,relays,packets}=state.d;
  return {chart,edition:'Browser / portable',total,cleaned,grade,credits,trips,elapsed,tool,vehicle,load,locker,autoFit,
    ranks,found,lines:lines.length,relays:relays.length,transit:sum(packets.map(p=>p[1])),
    initial:[...surface.plots],left:[...surface.plotLeft]};
}
