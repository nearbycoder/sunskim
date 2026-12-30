// One-time workshop priorities. Automatic tuning always uses equal weights.
// The guide and both games quote the same ranks from the same starting levels.
import {RANK_CAP,TRACKS,ranksFor,rankCost} from './rules.js';

export const plans=[
  ['Fit evenly','Spread ranks across your least upgraded systems.',[]],
  ['Wide passes','Widen the brush and improve filtration, cargo and steering.',[7,5,3,2]],
  ['Long hauls','Carry more dust and build longer, faster conveyor lines.',[1,1,5,2,1,1,1,1,4,4,3]],
  ['Scouting','Fly for longer and keep the scanner active.',[1,1,1,3,4,3,2,5]]
];
export const weights=plans.map(([, ,w])=>Array.from({length:TRACKS},(_,i)=>w[i]||1));

// Compare the levels *after* fitting one rank. The priorities make different
// choices even for the first purchase. Equal scores prefer the earlier track.
export function distribute(start,count,focus) {
  const levels=start.slice(),w=weights[focus];
  for(let n=0;n<count;n++) {
    let pick=-1;
    for(let i=0;i<levels.length;i++) {
      if(levels[i]>=RANK_CAP) continue;
      if(pick<0||(levels[i]+1)*w[pick]<(levels[pick]+1)*w[i]) pick=i;
    }
    if(pick<0) break;
    levels[pick]++;
  }
  return levels;
}

export function budget({ranks,total,cleaned,grade,credits}) {
  const paid=ranks.reduce((a,b)=>a+b,0),earned=ranksFor(total,cleaned,grade);
  let cost=0,canFit=0;
  while(paid+canFit<earned) {
    const price=rankCost(total,paid+canFit);
    if(cost+price>credits) break;
    cost+=price;
    canFit++;
  }
  return {paid,earned,canFit,cost,price:rankCost(total,paid)};
}
