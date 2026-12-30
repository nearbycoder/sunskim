import {test,expect} from 'bun:test';
import {deflateSync} from 'node:zlib';
import {Shift} from '../src/shift.js';
import {cargoShift} from './guide-cargo.mjs';
import {encode,MAX_BYTES} from '../src/save.js';
import {readSave} from '../guide/read-save.js';
import counts from '../guide/native-sites.json';
import {blueprints,findBlueprints,garage,kitsAt,plans,tuning,value,budget,goals,route,worksites,totalOf,
  balances,nextPass} from '../guide/plan.js';
import {GRADES,PER_GRADE,RANK_CAP,RANKS,SIDE,TRACKS,capacity,rankCost,threshold,ranksFor,rate,
  efficiency} from '../../Campaign/rules.js';

test('field guide offers exactly the gear unlocked at each grade',()=>{
  expect(garage.length).toBe(14);
  expect(new Set(garage.map(k=>k.slot)).size).toBe(14);
  const shift=new Shift();
  for(let g=0;g<=GRADES;g++) {
    shift.grade=g;
    const kits=kitsAt(g);
    expect(kits.map(k=>k.slot)).toEqual(shift.roster);
    expect(findBlueprints('Grade '+g)).toEqual([blueprints[g]]);
    for(const [i] of plans.entries()) {
      const state=tuning(g,i);
      expect(totalOf(state.levels)).toBe(g*PER_GRADE);
      expect(state.levels.every(r=>r>=0&&r<=RANK_CAP)).toBeTrue();
      const kit=kits.at(-1);
      for(let t=0;t<TRACKS;t++) {
        if(!/^\d/.test(value(t,g,state.levels,kit))) throw Error('Invalid stat '+t);
      }
      expect(value(2,g,state.levels,kit)).toBe(capacity(g,state.levels,kit.vehicle).toLocaleString('en-US'));
    }
  }
  expect(findBlueprints('AURORA')[0].grade).toBe(60);
  expect(findBlueprints('Belt').length).toBeGreaterThan(0);
  expect(findBlueprints('100')).toHaveLength(0);
});
test('workshop quote matches a real shift after first handoff and preserves fitted ranks',async()=>{
  const s=new Shift();
  for(let i=0;i<560;i++) s.advance({y:1,fire:true},.1);
  s.recall();
  while(s.flight) s.advance({},.1);
  expect(s.ship()).toBe(6200);
  const exportFile=new Blob([encode(s)]);
  const save=await readSave(exportFile);
  expect(save.cleaned).toBe(6200);
  expect(save.credits).toBe(s.credits);
  expect(save.left).toEqual(Array.from(s.surface.plotLeft));
  expect(save.initial).toEqual(Array.from(s.surface.plots));
  const quote=tuning(0,0,save);
  expect(quote.canFit).toBe(3);
  expect(s.buy(-1)).toBe(quote.canFit);
  expect(quote.levels).toEqual(s.ranks);
  expect(save.credits-quote.cost).toBe(s.credits);
  expect(save.ranks.every(r=>r===0)).toBeTrue();
  const named=await readSave(new Blob([encode(s)]));
  expect(budget(named).canFit).toBe(0);
  expect(tuning(0,2,named).levels).toEqual(s.ranks);
  const fresh=route(named);
  expect(fresh.found).toBeFalse();
  expect(fresh.left).toBe(Math.max(...named.left));
  expect(!!(await readSave(exportFile)).credits).toBeTrue();
  const broken=new Uint8Array(await exportFile.arrayBuffer());
  broken[30]^=1;
  await expect(readSave(new Blob([broken]))).rejects.toThrow();
  await expect(readSave(new Blob([new Uint8Array(MAX_BYTES+1)]))).rejects.toThrow();
});

test('the pass planner estimates both editions and finds every next rank and freight gate exactly',()=>{
  for(const total of [new Shift().surface.total,totalOf(counts)]) {
    for(let g=0;g<GRADES;g++) {
      const first=threshold(total,g),end=threshold(total,g+1);
      const levels=tuning(g,2).levels,kit=kitsAt(g).at(-1);
      const state={total,grade:g,cleaned:first,load:0};
      for(let i=0;i<PER_GRADE;i++) {
        const p=nextPass(state,levels,kit);
        expect(p.rank).toBe(g*PER_GRADE+i+1);
        const target=state.cleaned+p.untilRank;
        expect(ranksFor(total,target-1)).toBe(p.rank-1);
        expect(ranksFor(total,target)).toBe(p.rank);
        state.cleaned=target;
      }
      expect(state.cleaned).toBe(end);
      state.cleaned=first;
      for(const gear of kitsAt(g)) {
        const full=capacity(g,levels,gear.vehicle);
        const p=nextPass(state,levels,gear);
        const flow=rate(total,g)*efficiency(g,levels,gear.tool,gear.vehicle);
        expect((p.seconds-1)*flow<p.remaining&&p.seconds*flow>=p.remaining).toBeTrue();
        expect(p.stops).toBe(Math.ceil(p.remaining/full)-1);
        expect(nextPass({...state,load:full},levels,gear).stops).toBe(p.stops+1);
        expect(nextPass({...state,load:full+1},levels,gear)).toMatchObject({unload:true,stops:p.stops+1});
      }
    }
    const levels=tuning(71,1).levels,kit=garage.at(-1);
    const gate=Math.ceil(97*total/100);
    const s={total,grade:71,cleaned:gate-1,credits:45,load:19,locker:23,transit:1500};
    expect(nextPass(s,levels,kit)).toMatchObject({name:'Remote shipping',remaining:1,seconds:1,stops:0});
    expect(balances(s).map(b=>b.state.credits)).toEqual([45,87]);
    s.cleaned++;
    expect(nextPass(s,levels,kit)).toMatchObject({name:'Orbital array',remaining:threshold(total,72)-gate});
    expect(balances(s).map(b=>[b.state.credits,b.state.load,b.state.locker])).toEqual([[45,19,23],[87,0,0],[60,0,23]]);
    expect(balances({...s,load:0})).toHaveLength(2);
    expect(balances({...s,load:1})[2].state.credits).toBe(46);
    expect(nextPass({...s,grade:72,cleaned:total},levels,kit)).toBeNull();
  }
});

test('a real crew export quotes locker and tank once, even after a pilot leaves',async()=>{
  const s=cargoShift();
  expect(s.locker>0&&s.load>0).toBeTrue();
  const file=encode(s);
  const saved=await readSave(new Blob([file]));
  expect(saved.locker).toBe(s.locker);
  const [now,later]=balances(saved);
  expect(tuning(0,0,now.state).canFit).toBe(0);
  expect(s.recall()).toBeTrue();
  while(s.flight) s.advance({},.1);
  expect(s.ship()).toBe(later.state.credits);
  const plan=tuning(0,0,later.state);
  expect(s.buy(-1)).toBe(plan.canFit);
  expect(s.credits).toBe(later.state.credits-plan.cost);
  expect(saved).toEqual(await readSave(new Blob([file])));
});
test('route, credits, final sweep, and remote threshold track the campaign',()=>{
  const total=totalOf(counts),s={total,grade:71,cleaned:Math.ceil(total*.97)-1,
    ranks:Array(TRACKS).fill(0),found:Array(72).fill(1),left:counts.slice(),initial:counts,credits:1e7};
  expect(goals(s).direct).toBeFalse();
  expect(goals(s).needed).toBe(1);
  s.cleaned++;
  expect(goals(s).direct).toBeTrue();
  expect(goals(s).remaining).toBe(threshold(total,72)-s.cleaned);
  s.cleaned=total;
  s.grade=72;
  s.left.fill(0);
  expect(route(s)).toBeNull();
  s.found[71]=0;
  expect(route(s).index).toBe(71);
  expect(worksites(s,5).at(-1).name).toBe('The Nursery');
  expect(goals(s).next).toBeNull();
  s.credits=0;
  for(let i=0;i<RANKS;i++) s.credits+=rankCost(total,i);
  expect(budget(s).canFit).toBe(RANKS);
  expect(tuning(72,1,s).levels.every(n=>n===RANK_CAP)).toBeTrue();
  s.credits--;
  expect(budget(s).canFit).toBe(RANKS-1);
});
// Build a tiny synthetic VKS2 record for layout tests. The headless integration
// test separately consumes a real development save from a disposable slot.
function fixture(compressed=true,extra=0) {
  const mask=Buffer.alloc(SIDE*SIDE*6/8+extra),header=Buffer.alloc(316);
  const indices=[];
  for(let i=0;i<72;i++) {
    const f=Math.floor(i/12),col=i%4,row=Math.floor((i%12)/4);
    const x=Math.ceil(110*col/4)*16,y=Math.ceil(110*row/3)*16;
    const offset=(f*SIDE+y)*SIDE/8+x/8;
    mask[offset]=255>>(i%8);
    indices.push(8-i%8);
  }
  const n=totalOf(indices);
  header.writeUInt32LE(0x32534b56,0);header.writeUInt32LE(totalOf(counts),4);
  header.writeUInt32LE(n,8);header.writeDoubleLE(10,16);header.writeDoubleLE(8,24);
  header.writeDoubleLE(1,48);header.writeDoubleLE(1,56);
  header.writeUInt32LE(n,84);header.writeUInt32LE(128,300);
  header.writeUInt32LE(12500,224);
  const buf=Buffer.concat([header,Buffer.of(compressed?1:0),compressed?deflateSync(mask):mask,Buffer.alloc(4)]);
  let c=0xffffffff;
  for(const b of buf.subarray(0,-4)) {
    c^=b;
    for(let i=0;i<8;i++) c=(c>>>1)^((c&1)?0xedb88320:0);
  }
  buf.writeUInt32LE(~c>>>0,buf.length-4);
  return {buf,indices};
}
test('Unreal VKS2 preview counts bin boundaries on six faces and refuses bad or oversized data',async()=>{
  for(const compressed of [true,false]) {
    const {buf,indices}=fixture(compressed),s=await readSave(new Blob([buf]));
    expect(s.total).toBe(18312665);
    expect(s.found[71]).toBe(1);
    expect(s.load).toBe(totalOf(indices));
    expect(s.left).toEqual(counts.map((n,i)=>n-indices[i]));
    buf[84]^=1;
    await expect(readSave(new Blob([buf]))).rejects.toThrow();
  }
  for(const change of [-8,8]) {
    const {buf}=fixture(true,change);
    await expect(readSave(new Blob([buf]))).rejects.toThrow();
  }
});
