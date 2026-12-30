import {GRADES,threshold,ranksFor} from '../../Campaign/rules.js';

// Scale just the unfinished part of a grade. The sweep that triggers the
// finale ends at the 99% threshold. The rest is automatic in both editions.
function atDust(times,total,grade,cleaned) {
  const a=threshold(total,grade),b=threshold(total,grade+1);
  return times[grade]+(times[grade+1]-times[grade])*(cleaned-a)/(b-a);
}
function typical(values) {
  const ordered=values.sort((a,b)=>a-b);
  const mid=ordered.length>>1;
  return (ordered.length%2?ordered[mid]:(ordered[mid-1]+ordered[mid])/2)/100;
}

export function schedule({total,grade,cleaned},minutes,routes) {
  if(grade===GRADES) return [];
  const starts=routes.map(row=>atDust(row,total,grade,cleaned));
  const earned=ranksFor(total,cleaned,grade);
  const remoteAt=Math.ceil(total*97/100);
  const results=[];
  function add(blueprint,target) {
    const seconds=typical(routes.map((row,i)=>
      (blueprint===null?atDust(row,total,GRADES-1,target):row[blueprint])-starts[i]));
    if(!Number.isFinite(seconds)||seconds<=0) throw Error('Unexpected route interval');
    if(seconds>minutes*60) return false;
    results.push({grade:blueprint,seconds,dust:target-cleaned,ranks:ranksFor(total,target)-earned});
    return true;
  }
  for(let g=grade+1;g<=GRADES;g++) {
    if(g===GRADES&&cleaned<remoteAt&&!add(null,remoteAt)) break;
    if(!add(g,threshold(total,g))) break;
  }
  return results;
}
