import { test,expect } from 'bun:test';
import {Surface,SIDE,CELLS,R,V,cores,spawn,axes,forward,direction,cellDir,cellAt,
  plotAt,plotCenter,landing,distance,arc,offset} from '../src/world.js';
import {Shift} from '../src/shift.js';
import {command} from '../src/commands.js';
import {deckHeight,queued,moveBelts} from '../src/freight.js';
import {rankCost,threshold,rate,remote,hopper} from '../../Campaign/rules.js';

const sum=a=>a.reduce((x,y)=>x+y,0);
const run=(s,seconds,input={},hz=60)=>{
  for(let i=0;i<Math.round(seconds*hz);i++) s.advance(input,1/hz);
};
test('30 times the original surface, valid cells across all 72 worksites and 6 charts',()=>{
  expect((R/54)**2).toBeCloseTo(30,10);
  expect(CELLS).toBe(6*1760*1760);
  const m=new Surface();
  expect(m.total).toBeGreaterThan(18_000_000);
  expect(sum(m.plots)).toBe(m.total);
  expect(sum(m.counts)).toBe(m.total);
  expect(sum(m.tileLeft)).toBe(m.total);
  for(let i=0;i<CELLS;i+=457) if(cellAt(cellDir(i))!==i) throw Error('Round trip '+i);
  for(let f=0;f<6;f++) for(const a of [0,1]) for(const b of [0,1]) {
    const corner=direction(f,a,b);
    expect(distance(corner,cellDir(cellAt(corner)))).toBeLessThan(.23);
  }
  for(let i=0;i<72;i++) {
    expect(plotAt(cellAt(plotCenter(i)))).toBe(i);
    expect(plotAt(cellAt(cores[i]))).toBe(i);
    const n=m.nearest(plotCenter(i),Math.floor(i/12),i);
    expect(n).toBeTruthy();
    expect(plotAt(cellAt(n))).toBe(i);
  }
  expect(SIDE%32).toBe(0);
});
test('brush crosses three-face corners, never collects a cell twice and updates all indexes',()=>{
  const m=new Surface(),n=V(1,1,1).normalize();
  const visited=new Set();
  m.onTake=i=>{if(visited.has(i)) throw Error('Dust duplicated');visited.add(i);};
  expect(m.brush(n,3,21)).toBe(21);
  expect(m.brush(n,3,1200)).toBeGreaterThan(0);
  expect(m.brush(n,3,1200)).toBe(0);
  expect(m.counts.filter((count,i)=>m.left[i]<count).length).toBe(3);
  expect(m.cleaned).toBe(visited.size);
  expect(sum(m.plots)-sum(m.plotLeft)).toBe(visited.size);
  expect(sum(m.tileLeft)).toBe(m.remaining);
  const clone=new Surface();
  expect(clone.restore(m.bits.slice())).toBeTrue();
  expect(clone.cleaned).toBe(m.cleaned);
  expect(clone.tileLeft).toEqual(m.tileLeft);
  expect(clone.plotLeft).toEqual(m.plotLeft);
  expect(distance(m.nearest(n),n)).toBeGreaterThan(2.9999);
  expect(m.findPatch(n,2)).toBeNull();
  expect(m.findPatch(n,14)).toBeTruthy();
});
test('consistent steering and first delivery at ten rates, no cargo warp or automatic recall sale',()=>{
  const s=new Shift();
  const metres=[];
  for(const hz of [7,10,20,30,50,60,90,120,144,240]) {
    s.restart();
    run(s,56,{y:1,fire:true},hz);
    expect(s.load).toBe(6200);
    expect(s.full).toBeTrue();
    metres.push(s.travel);
    const start=s.up.clone();
    expect(s.travelTo(0)).toBeFalse();
    expect(s.ship(true)).toBe(0);
    expect(s.ship()).toBe(0);
    expect(s.recall()).toBeTrue();
    expect(s.flight).toBeTruthy();
    expect(command(s,'interact')).toBeFalse();
    while(s.flight) s.advance({},1/hz);
    expect(s.near).toBeTrue();
    expect(s.sent).toBe(0);
    expect(s.load).toBe(6200);
    expect(s.interact()).toBeTrue();
    expect(s.sent).toBe(6200);
    expect(s.interact()).toBeFalse();
    expect(s.recall()).toBeTrue();
    expect(distance(s.up,start)).toBeLessThan(.0001);
    expect(s.bookmark).toBeNull();
    expect(s.credits).toBe(6200);
  }
  expect(Math.max(...metres)-Math.min(...metres)).toBeLessThan(1.2);
});
test('orientation remains tangent across the poles, jets, jump buffer and a complete orbital drive',()=>{
  const s=new Shift();
  s.grade=68;s.syncLevel();
  expect(s.equip(6)).toBeTrue();
  const seen=new Set();
  for(let i=0;i<3000;i++) {
    s.advance({y:1,jump:i%80===0,hold:s.lift<13,run:true,yaw:.0011},1/30);
    seen.add(s.face);
    if(i%50===0) {
      expect(s.up.length()).toBeCloseTo(1,8);
      expect(s.front.dot(s.up)).toBeCloseTo(0,8);
      expect(s.velocity.dot(s.up)).toBeCloseTo(0,7);
      expect(s.jet).toBeGreaterThanOrEqual(0);
      expect(s.lift).toBeGreaterThanOrEqual(0);
    }
  }
  expect(seen.size).toBeGreaterThanOrEqual(4);
  expect(s.travel).toBeGreaterThan(2*Math.PI*R);
  run(s,16);
  expect(s.lift).toBe(0);
  expect(s.jet).toBe(1);
});
test('all 72 cores grant once, equipment gates cannot be bypassed, and a smaller tank cannot lose cargo',()=>{
  const s=new Shift();
  for(let i=0;i<72;i++) {
    s.warp(cores[i],forward(cores[i]));
    expect(s.core).toBe(i);
    expect(s.interact()).toBeTrue();
    expect(s.interact()).toBeFalse();
  }
  expect(s.credits).toBe(72*12500);
  expect(s.available).toBe(0);
  expect(s.buy()).toBe(0);
  expect(s.roster).toEqual([0]);
  expect(s.equip(1)).toBeFalse();
  expect(s.choose(14)).toBeFalse();
  for(const i of [-1,NaN,1.3,15,Infinity]) expect(s.choose(i)).toBeFalse();
  s.grade=60;s.syncLevel();s.equip(4);s.load=s.cap;
  const cargo=s.load;
  expect(s.equip(0,7)).toBeFalse();
  expect(s.load).toBe(cargo);
  expect(s.vehicle).toBe(4);
  s.load=0;
  for(let i=0;i<14;i++) s.cycle();
  expect(s.vehicle).toBe(4);
});
test('remote shipments begin at the first whole cell at 97%, pay 80% and never draw crew cargo',()=>{
  const s=new Shift(),m=s.surface,boundary=Math.ceil(m.total*.97);
  expect(remote(m.total,boundary-1)).toBeFalse();
  expect(remote(m.total,boundary)).toBeTrue();
  s.load=321;s.locker=700;
  m.remaining=m.total-boundary+1;
  expect(command(s,'remote')).toBeFalse();
  expect(s.load).toBe(321);
  m.remaining--;
  expect(s.ship(true)).toBe(256);
  expect(s.locker).toBe(700);
  expect(s.sent).toBe(321);
  expect(s.fees).toBe(65);
  expect(s.ship(true)).toBe(0);
});
test('conveyors deliver only after traversal, can be crossed on foot or wheels, and respect outlet capacity',()=>{
  const s=new Shift();
  s.warp(landing(-24,3),V(-1));
  expect(s.build('relay')).toBeFalse();
  expect(s.build('belt')).toBeTrue();
  expect(s.build('belt')).toBeFalse();
  const first=s.lines[0];
  expect(s.inlet).toBe(0);
  const middle=arc(first.n,s.depots[0],.5),across=first.n.clone().cross(s.depots[0]).normalize();
  expect(deckHeight(s,middle)).toBeCloseTo(.81,4);
  for(const rig of [0,1]) {
    s.grade=8;s.syncLevel();s.equip(rig);
    const from=offset(middle,across,-4);
    s.warp(from,middle);
    let max=0;
    for(let i=0;i<(rig?59:106);i++) {s.advance({y:1},1/60);max=Math.max(max,s.lift);}
    expect(max).toBeGreaterThan(.79);
    expect(s.lift).toBeLessThan(.05);
    expect(s.up.dot(across)).toBeGreaterThan(0);
  }
  s.equip(0);
  s.warp(landing(-49,3),V(-1));
  expect(s.build('belt')).toBeTrue();
  expect(s.lines[1].to).toBe(-1);
  s.load=5100;
  expect(s.interact()).toBeTrue();
  expect(s.credits).toBe(0);
  expect(s.freight).toBe(5100);
  expect(queued(s,1)).toBe(5100);
  while(s.packets[0].at===1) moveBelts(s,1/60);
  expect(queued(s,0)).toBe(5100);
  expect(s.sent).toBe(0);
  while(s.freight) moveBelts(s,1/60);
  expect(s.credits).toBe(5100);
  expect(s.trips).toBe(1);
  s.packets=[{at:0,amount:hopper(s.grade,s.ranks),meters:0},{at:1,amount:75,meters:s.lines[1].len}];
  moveBelts(s,.016);
  expect(s.packets[1].at).toBe(1);
  expect(s.packets[1].meters).toBe(s.lines[1].len);
  run(s,17);
  expect(s.freight).toBe(0);
  expect(s.trips).toBe(3);
  s.warp(axes[5],forward(axes[5]).negate());
  expect(s.build('relay')).toBeTrue();
  expect(s.near).toBeTrue();
});
test('crew upper bound, departure locker, filter redistribution and command validation',()=>{
  const s=new Shift();
  for(let id=1;id<16;id++) {
    const p=s.join(id,()=>{});
    expect(p).toBeTruthy();
    expect(p.travelTo(id*4)).toBeTrue();
    p.input={y:1,fire:true};
  }
  expect(s.join(16,()=>{})).toBeNull();
  run(s,12,{fire:true,y:1});
  expect(s.surface.cleaned).toBeLessThanOrEqual(Math.floor(12*rate(s.surface.total,0))+.001);
  expect(s.surface.cleaned).toBeGreaterThan(12*rate(s.surface.total,0)-2);
  expect(s.held).toBe(s.surface.cleaned);
  const carried=s.peers.get(3).load;
  s.leave(3);
  expect(s.locker).toBe(carried);
  expect(s.held).toBe(s.surface.cleaned);
  expect(command(s,'credit',1000)).toBeFalse();
  expect(command(s,'buy',-1,-1)).toBeFalse();
  expect(command(s,'travel',10000)).toBeFalse();
  for(const id of s.peers.keys()) s.leave(id);
  s.restart();
  const peer=s.join(1,()=>{});
  peer.input={fire:true};
  peer.warp(landing(-26,22),V(1));
  s.warp(landing(-26,40),V(1));
  peer.collect=()=>0;
  run(s,6,{y:1,fire:true});
  expect(s.load).toBeGreaterThan(6*rate(s.surface.total,0)-2);
});
test('standing idle and leaving a brush on bare glass cannot bank progress or earn passive credits',()=>{
  const s=new Shift();
  run(s,20);
  expect(s.surface.cleaned).toBe(0);
  run(s,45,{fire:true});
  const dry=s.load;
  expect(dry).toBeGreaterThan(0);
  run(s,20,{fire:true});
  expect(s.load).toBe(dry);
  run(s,1,{fire:true,y:1});
  expect(s.load-dry).toBeLessThanOrEqual(Math.ceil(rate(s.surface.total,0)));
  expect(s.load).toBeLessThan(threshold(s.surface.total,1));
  expect(s.credits).toBe(0);
  expect(s.price).toBe(rankCost(s.surface.total,0));
});
