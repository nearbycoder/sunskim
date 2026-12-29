import {test,expect} from 'bun:test';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {Shift,milestones,tracks,tools,vehicles} from '../src/shift.js';
import * as rules from '../../Campaign/rules.js';
import {equipment} from '../../Campaign/catalog.js';

test('every grade unlocks a mechanical effect and 32 affordable, individually useful ranks',()=>{
  const s=new Shift(),total=s.surface.total;
  expect(rules.GRADES*rules.SECONDS).toBeGreaterThanOrEqual(8*3600);
  expect(milestones.length).toBe(73);
  expect(new Set(milestones.map(m=>m[0])).size).toBe(73);
  expect(tools.length).toBe(8);
  expect(vehicles.length).toBe(7);
  expect(tracks.length).toBe(12);
  const stats=[
    r=>rules.width(60,r,0,0), r=>rules.efficiency(60,r,0,0), r=>rules.capacity(60,r,0),
    r=>rules.speed(60,r,0), r=>rules.jetTime(60,r,0), r=>rules.jetRegen(60,r),
    r=>rules.handling(60,r), r=>rules.scanTime(60,r), r=>rules.beltLength(60,r),
    r=>rules.beltSpeed(60,r), r=>rules.hopper(60,r), r=>rules.droneRange(60,r)
  ];
  let prev=0,spent=0,ranks=Array(12).fill(0);
  for(let g=1;g<=72;g++) {
    const next=rules.threshold(total,g);
    expect(rules.gradeFor(total,next-1)).toBe(g-1);
    expect(rules.gradeFor(total,next)).toBe(g);
    expect((next-prev)/rules.rate(total,g-1)).toBeCloseTo(420,8);
    expect(rules.ranksFor(total,next,g)).toBe(g*32);
    if(g!==72) {
      const [,,kind,id]=milestones[g];
      if(kind==='tool'||kind==='rig') {
        s.grade=g-1;
        expect(s.choose(kind==='tool'?id:id+7)).toBeFalse();
        s.grade=g;
        expect(s.choose(kind==='tool'?id:id+7)).toBeTrue();
      } else expect(equipment[g][kind]).toBeGreaterThan(equipment[g-1][kind]);
    }
    for(let rank=32*(g-1);rank<32*g;rank++) {
      const price=rules.rankCost(total,rank);
      expect(price).toBeGreaterThan(0);
      const i=rank%12,read=stats[i],before=read(ranks);
      ranks[i]++;
      expect(read(ranks)).toBeGreaterThan(before);
      spent+=price;
    }
    expect(spent).toBeLessThan(next*.781);
    prev=next;
  }
  expect(ranks.every(n=>n===192)).toBeTrue();
  expect(rules.rankCost(total,2304)).toBe(0);
  expect(rules.beltKits(72)).toBe(64);
  expect(rules.relayKits(72)).toBe(24);
  expect(rules.drones(72)).toBe(3);
  expect(prev/total).toBeCloseTo(.99,6);
});

test('autofit respects currency and choices, credit comes from physical sales',()=>{
  const s=new Shift();
  for(let j=0;j<560;j++) s.advance({y:1,fire:true},.1);
  expect(s.available).toBe(3);
  expect(s.buy(1,1)).toBe(0);
  s.recall();
  while(s.flight) s.advance({},.1);
  expect(s.credits).toBe(0);
  expect(s.interact()).toBeTrue();
  const price=s.price;
  expect(s.buy(1,8)).toBe(3);
  expect(s.credits).toBe(6200-price*3);
  s.toggleFit();
  s.recall();
  for(let i=0;i<480;i++) s.advance({fire:true,y:1,yaw:i===52||i===180?1.34:0},.1);
  expect(s.ranks[1]).toBe(3);
  expect(s.recall()).toBeTrue();
  while(s.flight) s.advance({},.1);
  s.ship();
  expect(s.purchased).toBeGreaterThan(3);
  expect(s.available).toBe(0);
});

test('play the entire campaign with ordinary inputs, freight, upgrades, 12 save restores and no time skips',()=>{
  const folder=mkdtempSync(join(tmpdir(),'sunskim-campaign-'));
  try {
    const file=join(folder,'report.json');
    const sim=resolve(import.meta.dir,'../simulation/drive.mjs');
    const result=Bun.spawnSync([process.execPath,sim,'72','34',file,'freight'],{stdout:'pipe',stderr:'pipe'});
    if(result.exitCode!==0) throw Error(result.stdout.toString().slice(-360)+' '+result.stderr.toString());
    const data=JSON.parse(readFileSync(file,'utf8'));
    expect(data.grade).toBe(72);
    expect(data.purchases).toBe(2304);
    expect(data.saveCount).toBe(12);
    expect(data.belts).toBeGreaterThan(25);
    expect(data.stations).toBeGreaterThan(10);
    expect(data.beltLoads).toBeGreaterThan(25);
    expect(data.elapsed).toBeGreaterThanOrEqual(8*3600);
    expect(data.elapsed).toBeLessThan(11*3600);
    expect(data.fastest).toBeGreaterThanOrEqual(5);
    expect(data.slowest).toBeLessThanOrEqual(10);
    expect(data.shipped+data.held+data.inTransit).toBe(data.total);
    expect(data.cleared).toBe(data.total);
    for(const r of data.records) expect(r.time+.01).toBeGreaterThanOrEqual(r.grade*420);
  } finally {
    rmSync(folder,{recursive:true,force:true});
  }
},180000);
