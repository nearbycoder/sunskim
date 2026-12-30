import {test,expect} from 'bun:test';
import {Shift} from '../src/shift.js';
import {command} from '../src/commands.js';
import {plans,distribute} from '../../Campaign/plans.js';
import {RANKS,RANK_CAP,threshold,rankCost,remote} from '../../Campaign/rules.js';
import {tuning} from '../guide/plan.js';
import {quote} from '../src/tuning.js';
import {firstRank,nextGoal,pct} from '../src/progress.js';
import {workshop} from '../src/panels.js';

const empty=()=>Array(12).fill(0);
function loadout(grade,credits=25000000) {
  const s=new Shift();
  s.grade=grade;
  s.credits=credits;
  s.surface.remaining=s.surface.total-(grade===72?s.surface.total:threshold(s.surface.total,grade));
  s.done=grade===72;
  s.syncLevel();
  return s;
}

test('the first load offers four choices before spending credits',()=>{
  const s=new Shift();
  expect(firstRank(s)).toBe(Math.ceil(threshold(s.surface.total,1)/32));
  for(let i=0;i<580;i++) s.advance({y:1,fire:true},.1);
  expect(s.load).toBe(6200);
  s.recall();
  while(s.flight) s.advance({},.1);
  expect(s.ship()).toBe(6200);
  const options=plans.map((_,i)=>quote(s,i));
  expect(new Set(options.map(p=>String(p.levels))).size).toBe(plans.length);
  for(let i=0;i<options.length;i++) {
    const html=workshop(s,8,i)[2];
    expect(html).toContain('Fit 3 ranks');
    expect(html).toContain('data-act="priority:'+i+'" class="chosen"');
    expect(options[i].cost).toBe(3*s.price);
  }
  expect(s.purchased).toBe(0);
  expect(command(s,'fit',2,options[2].order)).toBeTrue();
  expect(s.ranks).toEqual(options[2].levels);
  expect(s.credits).toBe(6200-options[2].cost);
  expect(s.ranks[2]).toBeGreaterThan(0);
});

test('all four priorities agree with the field guide through 2304 purchases',()=>{
  for(const [i] of plans.entries()) {
    const s=loadout(0);
    for(let g=1;g<=72;g++) {
      s.grade=g;
      s.surface.remaining=g===72?0:s.surface.total-threshold(s.surface.total,g);
      s.syncLevel();
      if(g%7===0) s.buy((g+i)%12,5,true);
      const {levels,canFit,cost,order}=quote(s,i);
      const {credits}=s,before=s.ranks.slice();
      const guide=tuning(g,i,{grade:g,ranks:before,total:s.surface.total,cleaned:s.surface.cleaned,credits});
      expect(levels).toEqual(guide.levels);
      expect(canFit).toBe(guide.canFit);
      expect(command(s,'fit',i,order)).toBeTrue();
      expect(s.ranks).toEqual(levels);
      expect(s.credits).toBe(credits-cost);
      expect(s.purchased).toBe(32*g);
      expect(s.ranks.every((v,j)=>v>=before[j]&&v<=RANK_CAP)).toBeTrue();
    }
    expect(s.purchased).toBe(RANKS);
    expect(quote(s,i).canFit).toBe(0);
    expect(distribute(s.ranks,99,i)).toEqual(s.ranks);
  }
});

test('stale crew quotes, negative values and attempts to spend unearned ranks fail atomically',()=>{
  const s=loadout(5),guest=s.join(1);
  const value=quote(guest,1);
  const initial=s.credits;
  for(const [index,order] of [[-1,1],[4,1],[1.3,1],[2,-1],[3,1.1],[0,0],[3,Infinity],[2,value.order+1]]) {
    expect(command(guest,'fit',index,order)).toBeFalse();
  }
  expect(s.credits).toBe(initial);
  expect(s.purchased).toBe(0);
  const partial=rankCost(s.surface.total,0);
  s.credits=partial;
  expect(command(guest,'fit',1,value.order)).toBeFalse();
  expect(s.credits).toBe(partial);
  s.credits=initial;
  expect(s.buy(1,1)).toBe(1);
  expect(command(guest,'fit',1,value.order)).toBeFalse();
  expect(s.purchased).toBe(1);
  const later=quote(guest,2);
  s.surface.remaining-=12000;
  expect(command(guest,'fit',2,later.order)).toBeTrue();
  expect(s.ranks).toEqual(later.levels);
  expect(s.credits).toBe(initial-partial-later.cost);
  expect(s.available).toBeGreaterThan(0);
});

test('percentages and the last two goals never announce an unlock early',()=>{
  for(const total of [18368263,18312665,10000000]) {
    const gate=Math.ceil(97*total/100);
    const end=threshold(total,72);
    const s={grade:71,surface:{total,cleaned:gate-1}};
    expect(nextGoal(s)).toMatchObject({name:'Remote shipping',remaining:1});
    expect(pct(100*(gate-1)/total)).toBe('96.99%');
    expect(remote(total,gate-1)).toBeFalse();
    s.surface.cleaned=gate;
    expect(pct(100*gate/total)).toBe('97.00%');
    expect(remote(total,gate)).toBeTrue();
    expect(nextGoal(s)).toMatchObject({name:'Orbital array',remaining:end-gate,ratio:0});
    s.surface.cleaned=end-1;
    expect(nextGoal(s).remaining).toBe(1);
    expect(pct(100*(end-1)/total)).toBe('98.99%');
    expect(pct(100*(total-1)/total)).toBe('99.99%');
    expect(pct(100/total)).toBe('<0.01%');
  }
  expect(pct(0)).toBe('0%');
  expect(pct(100)).toBe('100%');
  expect(pct(96.98971)).toBe('96.98%');
});
