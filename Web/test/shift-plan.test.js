import {test,expect} from 'bun:test';
import {GRADES,SECONDS,threshold,ranksFor} from '../../Campaign/rules.js';
import {clocks} from '../guide/routes.mjs';
import {schedule} from '../guide/shift-plan.js';

const web=18368263,native=18312665;

test('the first 30 minutes project three actual blueprints and 96 earned ranks',()=>{
  const first={total:web,grade:0,cleaned:0};
  const events=schedule(first,30,clocks.web);
  expect(events.map(e=>e.grade)).toEqual([1,2,3]);
  expect(events.map(e=>Math.round(e.seconds/60))).toEqual([9,19,28]);
  expect(events.at(-1)).toMatchObject({dust:205839,ranks:96});
  expect(schedule(first,10,clocks.web)).toEqual(events.slice(0,1));
  expect(schedule(first,20,clocks.web)).toEqual(events.slice(0,2));
  expect(schedule(first,0,clocks.web)).toEqual([]);
});

test('every route stays in order as the start point moves through each grade',()=>{
  for(const [total,series] of [[web,clocks.web],[native,clocks.unreal]]) {
    expect(series.length).toBe(total===web?12:3);
    for(let grade=0;grade<GRADES;grade++) {
      const a=threshold(total,grade),b=threshold(total,grade+1);
      const base=schedule({total,grade,cleaned:a},60,series);
      expect(base[0].seconds).toBeLessThanOrEqual(600);
      expect(base.find(e=>e.grade===grade+1).seconds).toBeGreaterThanOrEqual(SECONDS);
      for(const cleaned of [a,Math.floor((a+b)/2),b-1]) {
        const state={total,grade,cleaned};
        const full=schedule(state,60,series);
        expect(full[0].seconds).toBeLessThanOrEqual(base.find(e=>e.grade===full[0].grade).seconds);
        expect(full[0].seconds).toBeGreaterThan(0);
        expect(full.every((e,i)=>e.seconds<=3600&&e.dust>0&&
          (!i||e.seconds>full[i-1].seconds&&e.dust>full[i-1].dust))).toBe(true);
        expect(full.every(e=>e.ranks===ranksFor(total,e.dust+cleaned)-ranksFor(total,cleaned))).toBe(true);
        for(const minutes of [10,20,30]) {
          expect(schedule(state,minutes,series)).toEqual(full.filter(e=>e.seconds<=60*minutes));
        }
      }
    }
  }
});

test('shipping and the orbital sweep use exact thresholds and never recur after completion',()=>{
  for(const [total,series] of [[web,clocks.web],[native,clocks.unreal]]) {
    const remote=Math.ceil(total*97/100),orbital=threshold(total,GRADES);
    const upcoming=cleaned=>schedule({total,grade:71,cleaned},10,series);
    const before=upcoming(remote-1);
    expect(before.map(e=>e.grade)).toEqual([null,72]);
    expect(before[0].dust).toBe(1);
    expect(before[0].seconds).toBeLessThan(1);
    expect(upcoming(remote).map(e=>e.grade)).toEqual([72]);
    expect(upcoming(orbital-1)[0]).toMatchObject({grade:72,dust:1,ranks:1});
    expect(schedule({total,grade:72,cleaned:total},60,series)).toEqual([]);
  }
});

test('a multi-grade estimate uses complete runs, accounting for an unfinished first grade',()=>{
  // The per-grade medians would add to 900 s. The actual median is 1,020 s.
  const timings=[[0,45000,90000,135000],[0,45000,102000,147000],[0,58000,103000,148000]];
  const point={total:web,grade:0,cleaned:0};
  expect(schedule(point,17,timings).at(-1)).toMatchObject({grade:2,seconds:1020});
  const half=Math.floor(threshold(web,1)/2);
  const next=schedule({...point,cleaned:half},10,timings);
  expect(next[0].seconds).toBeCloseTo(450*(1-half/threshold(web,1)),5);
  expect(next[0].dust).toBe(threshold(web,1)-half);
});
