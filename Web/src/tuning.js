import {budget,distribute,plans} from '../../Campaign/plans.js';
import {RANKS} from '../../Campaign/rules.js';

// A crew can earn or spend ranks while the menu is open. Attach the quoted
// starting rank and quantity to the order. Only the host can charge it.
export function quote(s,focus) {
  const {paid,canFit,cost}=budget({ranks:s.ranks,grade:s.grade,credits:s.credits,
    total:s.surface.total,cleaned:s.surface.cleaned});
  return {paid,canFit,cost,order:paid*(RANKS+1)+canFit,levels:distribute(s.ranks,canFit,focus)};
}

export function fit(s,focus,order) {
  if(!Number.isInteger(focus)||focus<0||focus>=plans.length||!Number.isSafeInteger(order)||order<=0) return false;
  const paid=Math.floor(order/(RANKS+1)),count=order%(RANKS+1);
  if(!count||paid!==s.purchased||count>s.available||count>quote(s,focus).canFit) return false;
  const levels=distribute(s.ranks,count,focus);
  for(let i=0;i<levels.length;i++) {
    const add=levels[i]-s.ranks[i];
    if(add) s.buy(i,add,true);
  }
  s.notice('buy',plans[focus][0]+'  ·  +'+count+(count===1?' rank':' ranks'));
  return true;
}
