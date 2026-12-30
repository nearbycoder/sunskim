import {test,expect} from 'bun:test';
import {Shift} from '../src/shift.js';
import {offset,forward,distance,nearby,arc,R,axes} from '../src/world.js';
import {hull} from '../src/drive.js';
import {route,nextStrip} from '../src/navigation.js';

// Test the actual travel arc against the game's collision bins independently
// of the scanner, which estimates clearance in a local tangent plane.
function blocked(s,goal) {
  const steps=Math.ceil(distance(s.up,goal.n)*4);
  for(let i=1;i<=steps;i++) {
    const p=arc(s.up,goal.n,i/steps);
    if(nearby(p).some(b=>(!s.vehicle||b.tall>=1)&&
       p.distanceToSquared(b.n)<((b.radius+hull[s.vehicle])/R)**2)) return true;
  }
  return false;
}

test('the guidance ring avoids blocked lanes on foot and in all six vehicles',()=>{
  const s=new Shift();
  s.grade=72;s.syncLevel();
  for(let rig=0;rig<7;rig++) {
    expect(s.equip(rig,0)).toBeTrue();
    let direct=0,guided=0;
    for(let site=0;site<72;site++) {
      expect(s.travelTo(site)).toBeTrue();
      const suggestion=nextStrip(s);
      expect(s.surface.tileLeft[suggestion.i]).toBeGreaterThan(0);
      direct+=+blocked(s,route(s));
      guided+=+blocked(s,suggestion);
    }
    expect(guided).toBeLessThan(direct);
  }
});

test('scan stays stable and refreshes before passing a marker or when a rig changes',()=>{
  const s=new Shift();
  const first=nextStrip(s);
  s.elapsed+=.5;
  expect(nextStrip(s,first)).toBe(first);
  s.grade=20;s.syncLevel();
  expect(s.equip(3,0)).toBeTrue();
  const second=nextStrip(s,first);
  expect(second).not.toBe(first);
  s.up=arc(s.up,second.n,.85);
  s.elapsed+=.11;
  expect(nextStrip(s,second)).toBe(second);
  s.elapsed+=.2;
  const third=nextStrip(s,second);
  expect(third).not.toBe(second);
  expect(distance(s.up,third.n)).toBeGreaterThan(distance(s.up,second.n));
  s.elapsed+=.1;
  s.surface.tileLeft[third.i]=0;
  expect(nextStrip(s,third).i).not.toBe(third.i);
  s.surface.tileLeft.fill(0);
  s.surface.tileLeft[first.i]=1;
  expect(nextStrip(s).i).toBe(first.i);
  s.surface.tileLeft.fill(0);
  expect(nextStrip(s)).toBeNull();
});

test('new field structures change the route without consuming the dust',()=>{
  const s=new Shift();
  const n=offset(axes[0],forward(axes[0]),98);
  s.warp(n,forward(n));
  const original=nextStrip(s);
  const structure=arc(s.up,original.n,.55);
  s.depots.push(structure);
  s.networkVersion++;
  const alternate=nextStrip(s,original);
  expect(alternate.i).not.toBe(original.i);
  expect(s.surface.cleaned).toBe(0);
  expect(s.travel).toBe(0);
  expect(s.elapsed).toBe(0);
});
