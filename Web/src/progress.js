import {PER_GRADE,threshold,GRADES} from '../../Campaign/rules.js';

// Never round into an unlock that the player has yet to earn. A tiny first
// pass still gets a visible response before one hundredth of a percent has been cleared.
export function pct(value) {
  if (value>=100) return '100%';
  if (value<=0) return '0%';
  if (value<.01) return '<0.01%';
  return (Math.min(9999,Math.floor(value*100+1e-9))/100).toFixed(2)+'%';
}

export function nextGoal(s) {
  const {total,cleaned}=s.surface;
  if(s.done) return {name:'Restored',remaining:0,ratio:1};
  const start=threshold(total,s.grade),end=threshold(total,s.grade+1);
  if(s.grade!==GRADES-1)
    return {name:'',remaining:end-cleaned,ratio:(cleaned-start)/(end-start)};
  const gate=Math.ceil(97*total/100);
  if(cleaned<gate)
    return {name:'Remote shipping',remaining:gate-cleaned,ratio:(cleaned-start)/(gate-start)};
  return {name:'Orbital array',remaining:end-cleaned,ratio:(cleaned-gate)/(end-gate)};
}

export function firstRank(s) {
  return Math.max(0,Math.ceil(threshold(s.surface.total,1)/PER_GRADE)-s.surface.cleaned);
}
