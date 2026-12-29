import { test,expect } from 'bun:test';
import { Shift } from '../src/shift.js';
import { encode,decode } from '../src/save.js';
import { distance,faceAt } from '../src/world.js';

test('complete a whole shift with ordinary sweeps, shopping, travel and save recovery',()=>{
  let won=0;
  const events=(k)=>{ if (k==='win') won++; };
  let s=new Shift(events);
  const buy=['tools','tank','jets','tools','rover','fins','tank','tools','glider','uplink','tank','fins','fins'];
  let saved=false, both=0, next=0;
  for (let i=0;i<3200 && !s.done;i++) {
    if (s.full || (!s.trips && s.load>=195)) {
      if (s.trips%3===0) {s.recall();s.interact();both|=1;}
      else {s.ship(true);both|=2;}
    }
    while (next<buy.length && s.buy(buy[next])) next++;
    if (s.gear.glider && s.vehicle!==2) s.equip(2);
    else if (!s.gear.glider && s.gear.rover && s.vehicle!==1) s.equip(1);
    if (!saved && s.surface.percent>50) {
      const other=new Shift(events);
      expect(decode(other,encode(s))).toBeTrue();
      expect(other.surface.remaining).toBe(s.surface.remaining);
      s=other;
      saved=true;
    }
    s.scan();
    const n=s.scanned;
    expect(n).not.toBeNull();
    if (distance(n,s.up)>12) s.travelTo(faceAt(n));
    const yaw=Math.atan2(n.dot(s.right),n.dot(s.front));
    for (let j=0;j<15 && !s.done;j++) {
      s.advance({yaw:j<6?yaw/6:0,y:1,fire:true},1/30);
    }
    if (i%20===19) {
      const left=Array.from(s.surface.left);
      s.travelTo(left.indexOf(Math.max(...left)));
    }
  }
  console.log('Journey',s.elapsed.toFixed(1),'s,',s.trips,'shipments,',s.surface.percent.toFixed(2)+'%,',next,'purchases');
  expect(s.done).toBeTrue();
  expect(won).toBe(1);
  expect(both).toBe(3);
  expect(saved).toBeTrue();
  expect(next).toBe(buy.length);
  expect(s.sent+s.load).toBe(s.surface.total);
  expect(s.surface.left.every(n=>n===0)).toBeTrue();
  const resumed=new Shift();
  expect(decode(resumed,encode(s))).toBeTrue();
  expect(resumed.done).toBeTrue();
  expect(resumed.surface.nearest(resumed.up)).toBeNull();
  resumed.restart();
  expect(resumed.surface.percent).toBe(0);
  expect(resumed.sent+resumed.credits+resumed.load).toBe(0);
});
