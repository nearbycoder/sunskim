import {test,expect} from 'bun:test';
import {Circuit,clearGate,course,lapClock} from '../src/circuits.js';
import {Profile,encode} from '../src/save.js';
import {Shift} from '../src/shift.js';
import {sites,axes,offset,distance,faceAt,forward,clamp} from '../src/world.js';
import {gardenSpeed,observatory} from '../src/base.js';
import {RANK_CAP} from '../../Campaign/rules.js';

test('All 72 survey gates are within their own sector and clear of permanent obstacles',()=>{
  const names=new Set();
  for(let i=0;i<6;i++) {
    const {name,points,length}=course(i);
    names.add(name);
    expect(points).toHaveLength(12);
    expect(length).toBeGreaterThan(500);
    expect(length).toBeLessThan(1500);
    expect(distance(points[0],axes[i])).toBeLessThan(50);
    for(const n of points) {
      expect(faceAt(n)).toBe(i);
      expect(clearGate(n)).toBeTrue();
      for(const p of points) if(p!==n) expect(distance(p,n)).toBeGreaterThan(22);
    }
  }
  expect(names.size).toBe(6);
  for(const i of [6,1.5,-1,null,'0',NaN]) expect(course(i)).toBeNull();
});
test('Five distinct relay observatories advance with their own restored glass and cores',()=>{
  const found=new Uint8Array(72),left=[100,100,100,100,100,100],counts=left.slice();
  const s={found,surface:{counts,left}};
  const gardens=sites.filter(x=>x.mesh==='tower'&&observatory(x.n)>0);
  expect(gardens.map(x=>observatory(x.n))).toEqual([1,2,3,4,5]);
  const speed=axes.map((_,i)=>gardenSpeed(s,i));
  expect(new Set(speed).size).toBe(6);
  expect(speed[0]).toBe(0);
  for(let i=1;i<6;i++) {
    const j=i%5+1,other=gardenSpeed(s,j);
    found.fill(1,i*12,i*12+12);
    const cores=gardenSpeed(s,i);
    expect(cores).toBeGreaterThan(speed[i]);
    left[i]=0;
    expect(gardenSpeed(s,i)).toBeGreaterThan(cores);
    expect(gardenSpeed(s,j)).toBe(other);
  }
});
test('Survey records are device preferences. Timing cannot begin at a later gate or continue through a warp',()=>{
  const s=new Shift(),data=new Map();
  const profile=new Profile({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)});
  profile.savePreferences({circuits:[0,-1,1.2,'41',2147483648,84231,1000]});
  const prefs=profile.preferences(),c=s.circuit=new Circuit(prefs.circuits);
  expect(c.records).toEqual([0,0,0,0,0,84231]);
  expect(lapClock(84231,true)).toBe('1:24.231');
  expect(lapClock(84231)).toBe('1:24.2');
  const save=encode(s);
  expect(c.mark(s,0)).toBeTrue();
  expect(encode(s)).toBe(save);
  expect(c.mark(s,0)).toBeFalse();
  expect(c.route).toBeNull();
  c.mark(s,0);
  const p=c.target,dir=forward(p);
  s.warp(c.following,dir);c.advance(s,.1);
  expect(c.advance(s,.1)).toBeUndefined();
  s.warp(offset(p,dir,-9),dir);c.advance(s,.1);
  s.up=offset(p,dir,9);
  expect(c.advance(s,.1).gate).toBe(1);
  s.warp(c.target,dir);
  expect(c.advance(s,.1).reset).toBeTrue();
  expect(c.next).toBe(0);
  s.warp(p,dir);c.advance(s,.1);c.advance(s,.1);
  expect(c.next).toBe(1);
  expect(s.recall()).toBeTrue();
  expect(c.advance(s,.1).reset).toBeTrue();
  expect(c.advance(s,.1)).toBeUndefined();
  expect(c.seconds).toBe(0);
  c.clear();
  expect(c.target).toBeUndefined();
});

function drive(s,c,i) {
  const dt=.05;
  s.warp(axes[i],course(i).points[0]);
  c.mark(s,i);
  const gates=[];
  let time=0,stuck=0,last=Infinity,finish;
  while(c.route&&time<250) {
    const d=distance(s.up,c.target);
    const yaw=Math.atan2(c.target.dot(s.right),c.target.dot(s.front));
    stuck=last-d<.02?stuck+dt:0;
    last=d;
    s.advance({y:Math.abs(yaw)>.59?.44:1,yaw:clamp(yaw,-.22,.22),jump:stuck>.28,run:true},dt);
    const event=c.advance(s,dt);
    if(event?.gate) gates.push(event.gate);
    if(event?.ms) finish=event;
    time+=dt;
  }
  expect(gates).toEqual(Array.from({length:12},(_,j)=>j+1));
  expect(finish.ms).toBeGreaterThan(5000);
  return finish;
}
test('Each vehicle can complete a circuit in normal 60 Hz physics without modifying campaign progress',()=>{
  const s=new Shift(),c=new Circuit(Array(6).fill(0));
  s.grade=71;s.syncLevel();s.ranks.fill(RANK_CAP);
  for(let vehicle=1;vehicle<=6;vehicle++) {
    s.equip(vehicle,0);
    expect(s.vehicle).toBe(vehicle);
    for(let i=0;i<6;i++) {
      const prior=c.records[i];
      const finish=drive(s,c,i);
      expect(finish.record).toBe(!prior||finish.ms<prior);
      expect(c.records[i]).toBe(Math.min(prior||Infinity,finish.ms));
    }
  }
  s.equip(0,0);
  for(let i=0;i<6;i++) {
    const best=c.records[i];
    const slow=drive(s,c,i);
    expect(slow.record).toBeFalse();
    expect(c.records[i]).toBe(best);
  }
  expect(s.credits+s.load+s.surface.cleaned+s.sent).toBe(0);
  expect(s.grade).toBe(71);
});
