import {test,expect} from 'bun:test';
import {Shift} from '../src/shift.js';
import {encode,inspect,decode,snapshot,validateState,Profile,MAX_BYTES} from '../src/save.js';
import {KEY,SIZE,pack,unpack,readLocal,readJournal,checksum} from '../src/storage.js';
import {landing,V,distance} from '../src/world.js';

class Disk {
  entries=new Map();
  reads=0;
  sets=0;
  fail=Infinity;
  getItem(k) {this.reads++;return this.entries.get(k)??null;}
  setItem(k,v) {
    if(++this.sets>this.fail) throw Error('Quota');
    this.entries.set(k,v);
  }
}
const fill=(s,t=45)=>{for(let i=0;i<t*10;i++) s.advance({y:1,fire:true},.1);};
const checksumJSON=o=>{o.check=checksum(JSON.stringify([o.data,o.terrain]));return JSON.stringify(o);};

test('lossless page codec for sparse and incompressible data fits portable limits',()=>{
  const data=new Uint8Array(SIZE),copy=new Uint8Array(SIZE);
  let seed=252;
  for(let pass=0;pass<8;pass++) {
    for(let i=0;i<SIZE;i++) {
      seed=Math.imul(seed,1664525)+1013904223|0;
      data[i]=pass===0?0:pass===1?255:pass===2?(i%2)*255:pass===3&&i%57?0:seed>>>24;
    }
    const packed=pack(data);
    expect(packed.length*330+200000).toBeLessThan(MAX_BYTES);
    expect(unpack(packed,copy)).toBeTrue();
    expect(copy).toEqual(data);
  }
  expect(unpack('A'.repeat(SIZE*2),copy)).toBeFalse();
  expect(unpack(btoa(String.fromCharCode(127,1)),copy)).toBeFalse();
});
test('flight and waypoint survive a save with exactly one on-site sale',()=>{
  const s=new Shift();
  fill(s,53);
  const start=s.up.clone();
  s.recall();s.advance({},.12);
  const restored=new Shift();
  expect(decode(restored,encode(s))).toBeTrue();
  expect(restored.flight.progress).toBeCloseTo(s.flight.progress,8);
  while(restored.flight) restored.advance({},.1);
  expect(restored.credits).toBe(0);
  expect(restored.load).toBe(s.load);
  expect(restored.ship()).toBe(s.load);
  expect(restored.ship()).toBe(0);
  expect(restored.recall()).toBeTrue();
  expect(distance(restored.up,start)).toBeLessThan(.0001);
});
test('shipped and moving freight, prior checkpoint recovery and v1 protection',()=>{
  const disk=new Disk(),p=new Profile(disk),s=new Shift();
  disk.setItem('sunskim:web:1','keep v1');
  s.warp(landing(-24,3),V(-1));
  expect(s.build('belt')).toBeTrue();
  fill(s,.5);
  expect(s.interact()).toBeTrue();
  s.advance({},.15);
  expect(s.freight).toBe(65);
  expect(p.save(s)).toBeTrue();
  const stored=s.packets[0].meters;
  for(let i=0;i<100;i++) s.advance({},.1);
  expect(s.sent).toBe(65);
  expect(p.save(s)).toBeTrue();
  disk.setItem(KEY+':active','truncated');
  const q=new Profile(disk),restored=new Shift();
  expect(q.load(restored)).toBeTrue();
  expect(q.recovered).toBeTrue();
  expect(restored.packets[0].meters).toBeCloseTo(stored,6);
  expect(restored.credits).toBe(0);
  for(let i=0;i<120;i++) restored.advance({},.1);
  expect(restored.credits).toBe(65);
  expect(restored.sent).toBe(65);
  expect(restored.trips).toBe(1);
  expect(disk.getItem('sunskim:web:1')).toBe('keep v1');
});
test('incomplete and stale-tab writes preserve the last valid generation',()=>{
  const s=new Shift(),disk=new Disk(),p=new Profile(disk);
  fill(s,2);
  expect(p.save(s)).toBeTrue();
  const original=s.surface.cleaned;
  const other=new Profile(disk),copy=new Shift();
  expect(other.load(copy)).toBeTrue();
  disk.fail=disk.sets+1;
  fill(s,3);
  expect(p.save(s)).toBeFalse();
  expect(new Profile(disk).load(copy)).toBeTrue();
  expect(copy.surface.cleaned).toBe(original);
  disk.fail=Infinity;
  expect(p.save(s)).toBeTrue();
  expect(other.save(copy)).toBeFalse();
  expect(other.conflict).toBeTrue();
  expect(new Profile(disk).load(copy)).toBeTrue();
  expect(copy.surface.cleaned).toBe(s.surface.cleaned);
  copy.restart();
  expect(p.save(copy,true)).toBeTrue();
  expect(readJournal(readLocal(disk),'previous')).toBeNull();
});
test('database failure saves an immutable checkpoint even if the user has switched moons',async()=>{
  const s=new Shift(),disk=new Disk(),p=new Profile(disk);
  fill(s,1);
  expect(p.save(s)).toBeTrue();
  const older=readLocal(disk);
  // Simulate a backend that rejects two queued writes before either commit.
  p.db={transaction(){throw Error('Unavailable');}};
  fill(s,5);
  p.save(s);
  fill(s,4);
  p.save(s);
  const kept=s.load;s.restart();
  expect(await p.pending).toBeTrue();
  const q=new Profile(disk);
  expect(q.restore(s,older,readLocal(disk))).toBeTrue();
  expect(s.load).toBe(kept);
  expect(s.surface.cleaned).toBe(kept);
});
test('corrupt or incompatible campaigns are rejected before changing the moon',()=>{
  const s=new Shift();fill(s,3);
  const valid=encode(s),sample=JSON.parse(valid);
  const reject=change=>{
    const o=structuredClone(sample);
    change(o);
    expect(decode(s,checksumJSON(o))).toBeFalse();
    expect(encode(s)).toBe(valid);
  };
  reject(o=>o.version=1);
  reject(o=>o.game='other');
  reject(o=>o.data.total--);
  reject(o=>o.data.credits++);
  reject(o=>o.data.load++);
  reject(o=>o.data.grade=70);
  reject(o=>o.data.elapsed=0);
  reject(o=>o.data.front=o.data.up);
  reject(o=>o.data.flight={duration:0});
  reject(o=>o.data.found[0]=1);
  reject(o=>o.data.packets.push([0,55,0]));
  reject(o=>o.data.lines.push([[0,1,0],-1]));
  reject(o=>o.terrain=o.terrain.map(()=>''));
  reject(o=>o.terrain[0]='corrupt base64!');
  expect(inspect(s,'{bad')).toBeNull();
  expect(inspect(s,' '.repeat(MAX_BYTES+1))).toBeNull();
  expect(validateState(s,snapshot(s))).toBeTruthy();
});
