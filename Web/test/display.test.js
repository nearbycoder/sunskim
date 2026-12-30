import {expect,test} from 'bun:test';
import {DrawClock,FrameMeter,adaptiveScale} from '../src/display.js';

test('frame limits preserve actual animation time at integer and fractional display rates',()=>{
  const stamp=(i,rate)=>Math.round(i*10000/rate)/10; // tenths of a millisecond
  for(const hz of [24,30,50,59.94,60,75,90,100,119.88,120,144,165,240,360]) {
    for(const limit of [0,30,60,90,120]) {
      const clock=new DrawClock(),meter=new FrameMeter();
      clock.reset(0,limit);
      let first=Infinity,last=0,worst=0,count=0,animated=0,fps=0,measurements=0;
      for(let i=1;i<=hz*30;i++) {
        const now=stamp(i,hz),step=clock.advance(now);
        if(!step) continue;
        worst=Math.max(worst,Math.abs(step*1000-(now-last)));
        first=Math.min(first,step);
        animated+=step;
        count++;
        last=now;
        const reading=meter.advance(step);
        if(reading) {measurements++;fps+=reading;}
      }
      const expected=Math.min(hz,limit||hz);
      expect(Math.abs(count/animated-expected)).toBeLessThan(.15);
      expect(worst).toBeLessThan(.000001);
      expect(first).toBeGreaterThanOrEqual(1/hz-.00011);
      expect(animated).toBeCloseTo(last/1000,6);
      expect(fps/measurements).toBeCloseTo(count/animated,1);
    }
  }
});

test('a missed frame and a menu pause cannot double-count a draw',()=>{
  const clock=new DrawClock();
  clock.reset(0,30);
  expect(clock.advance(16.7)).toBe(0);
  expect(clock.advance(33.3)).toBeCloseTo(.0333,6);
  expect(clock.advance(116.7)).toBeCloseTo(.0834,6);
  expect(clock.advance(133.3)).toBe(0);
  expect(clock.advance(150)).toBeCloseTo(.0333,6);
  clock.reset(20000,60);
  expect(clock.advance(19999)).toBe(0);
  expect(clock.advance(20016.7)).toBeCloseTo(.0167,6);
  expect(clock.advance(20016.7)).toBe(0);
  clock.reset(30000,0);
  expect(clock.advance(30008.3)).toBeCloseTo(.0083,6);
  const meter=new FrameMeter();
  for(let i=0;i<10;i++) {meter.advance(.02);meter.advance(.04);}
  expect(meter.fps).toBeGreaterThan(32);
  expect(meter.fps).toBeLessThan(35);
  meter.reset();
  expect(meter.advance(.033)).toBe(0);
});

test('auto quality respects an intentional cap but still reacts to slow rendering',()=>{
  const limits=[0,30,60,90,120];
  for(const cap of limits) {
    const target=cap===30?30:60;
    expect(adaptiveScale(1,1,target,cap)).toBe(1);
    expect(adaptiveScale(.85,1,target,cap)).toBeCloseTo(.92);
    expect(adaptiveScale(.85,1,target-3,cap)).toBe(.85);
    expect(adaptiveScale(.85,1,20,cap)).toBeCloseTo(.71);
    expect(adaptiveScale(.61,1,15,cap)).toBe(.61);
  }
});
