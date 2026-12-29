import { test, expect } from 'bun:test';
import { axes, CELLS, SIDE, AREA, Surface, direction, cellAt, distance, cores, forward, spawn, dock, height } from '../src/world.js';
import { Shift, clearPoint } from '../src/shift.js';
import { encode, decode, Profile } from '../src/save.js';

test('charts agree at corners and round-trip every dust sample', () => {
  for (let i=0;i<CELLS;i++) {
    const n=direction(i/AREA|0,(i%SIDE+.5)/SIDE,((i%AREA/SIDE|0)+.5)/SIDE);
    if (cellAt(n)!==i) throw Error('Wrong cell '+i);
  }
  for (const n of [...axes,...cores,dock]) expect(clearPoint(n)).toBe(true);
  const c=direction(0,1,1);
  expect(distance(c,direction(1,1,1))).toBeLessThan(1e-5);
  expect(height(c)).toBeCloseTo(height(direction(2,0,1)),6);
});
test('the brush crosses seams, charges only once and obeys cargo budgets', ()=>{
  const s=new Surface(), n=direction(0,1,1);
  const first=s.brush(n,5,6);
  expect(first).toBe(6);
  const second=s.brush(n,5,10000);
  expect(second).toBeGreaterThan(200);
  expect(s.brush(n,5,10000)).toBe(0);
  expect(s.total-s.remaining).toBe(first+second);
  for (let i=0;i<3;i++) expect(s.left[i]).toBeLessThan(s.counts[i]);
  expect(distance(n,s.nearest(n))).toBeGreaterThan(5);
  expect(s.left.reduce((a,b)=>a+b)).toBe(s.remaining);
});
test('a first trip is reachable at eight frame rates with the same steering',()=>{
  let point;
  for (const hz of [20,30,45,60,90,120,144,165]) {
    const s=new Shift();
    for (let i=0;i<6*hz;i++) s.advance({y:1,fire:true},1/hz);
    if (point) expect(distance(point,s.up)).toBeLessThan(.08);
    point=s.up;
    expect(s.load).toBe(220);
    expect(distance(spawn,s.up)).toBeGreaterThan(28);
    expect(s.ship()).toBe(0);
    s.recall();
    expect(s.near).toBeTrue();
    expect(s.ship()).toBe(220);
    expect(s.ship()).toBe(0);
    expect(s.buy('tools')).toBeTrue();
    expect(s.buy('tools')).toBeFalse();
    expect(s.tool).toBe(1);
    expect(s.credits).toBe(25);
  }
});
test('movement stays tangent through turns, jetting, landing and a full orbit',()=>{
  const s=new Shift();
  s.gear.glider=1;s.equip(2);
  let max=0;
  for (let i=0;i<2500;i++) {
    s.advance({x:.35*Math.sin(i*.01),y:1,yaw:.001,pitch:.05,jump:i===50,hold:i>50&&i<230},1/60);
    max=Math.max(max,s.lift);
    if (i%7===0) {
      expect(s.front.length()).toBeCloseTo(1,6);
      expect(s.front.dot(s.up)).toBeCloseTo(0,6);
      expect(s.up.length()).toBeCloseTo(1,6);
    }
  }
  expect(max).toBeGreaterThan(10);
  expect(s.lift).toBe(0);
  expect(s.pitch).toBeLessThan(1);
});
test('sun cores pay once, a full cargo survives a gear change, and remote sales round down',()=>{
  const s=new Shift();
  cores.forEach((n,i)=>{
    s.warp(n,forward(n));
    expect(s.core).toBe(i);
    s.interact();s.interact();
  });
  expect(s.coreCount).toBe(6);
  expect(s.credits).toBe(2700);
  expect(s.buy('rover')).toBeTrue();
  s.travelTo(2);
  for (let i=0;i<75;i++) s.advance({fire:true,y:1},1/60);
  const load=s.load;
  expect(load).toBeGreaterThan(220);
  s.equip(0);
  expect(s.full).toBeTrue();
  expect(s.ship(true)).toBe(Math.floor(load*.8));
  expect(s.load).toBe(0);
  expect(s.ship(true)).toBe(0);
  expect(s.equip(2)).toBeFalse();
});
test('autosave verifies terrain and recovers a previous write without mutating a valid game',()=>{
  const db=new Map(), disk={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
  const profile=new Profile(disk),s=new Shift();
  for (let i=0;i<120;i++) s.advance({y:1,fire:true},1/60);
  const first=encode(s);
  expect(profile.save(s)).toBeTrue();
  s.ship(true);profile.save(s);
  const last=encode(s);
  for (const invalid of ['','{}',null,'{','false',JSON.stringify({...JSON.parse(last),sent:12}),
       JSON.stringify({...JSON.parse(last),position:[1,2,3]})]) {
    expect(decode(s,invalid)).toBeFalse();
    expect(encode(s)).toBe(last);
  }
  disk.setItem('sunskim:web:1','truncated');
  const restored=new Shift();
  expect(new Profile(disk).load(restored)).toBeTrue();
  expect(restored.surface.mask).toEqual(s.surface.mask);
  expect(restored.load).toBe(JSON.parse(first).load);
  const bad=new Profile({setItem(){throw Error('full')}});
  expect(bad.save(s)).toBeFalse();
  expect(bad.available).toBeFalse();
});
