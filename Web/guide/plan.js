import {tools,vehicles,toolGrade,vehicleGrade,milestones,tracks,landmarks,regions} from '../../Campaign/catalog.js';
import {GRADES,RANK_CAP,PER_GRADE,capacity,width,reach,efficiency,speed,jetTime,jetRegen,handling,
  scanTime,beltLength,beltSpeed,hopper,droneRange,rankCost,ranksFor,threshold,remote} from '../../Campaign/rules.js';

export const totalOf=values=>values.reduce((a,b)=>a+b,0);
export const digits=n=>n.toLocaleString('en-US');
export const pad=n=>String(n).padStart(2,'0');
export const art=['tool0','tool1','tool2','tool3','tool4','tool5','tool6','tool7',
  'rover','glider','scout','hauler','combine','skimmer'];
export const garage=[...tools,...vehicles.slice(1)].map((name,slot)=>({
  name,slot,img:art[slot],tool:slot<8?slot:0,vehicle:slot<8?0:slot-7,
  grade:slot<8?toolGrade[slot]:vehicleGrade[slot-7]
})).sort((a,b)=>a.grade-b.grade);
export const kitsAt=g=>garage.filter(k=>k.grade<=g);
export const plans=[
  ['Fit evenly','Matches the workshop’s automatic tuning.',[]],
  ['Wide passes','Put the first credits into a wider brush, a faster filter and more space for dust.',[5,4,3,2]],
  ['Long hauls','Carry more dust and move it through longer, faster conveyor lines.',[1,1,5,2,1,1,1,1,4,4,3]],
  ['Scouting','Spend more time in the air and keep sun cores marked for longer.',[1,1,1,3,4,3,2,5]]
];

// Starting allocations are never removed. A priority fills its most
// underrepresented tracks first, then redistributes when they reach 192.
export function distribute(start,count,focus) {
  const levels=start.slice(),weights=plans[focus][2];
  for(let n=0;n<count;n++) {
    let best=Infinity,pick=-1;
    for(let i=0;i<levels.length;i++) {
      if(levels[i]>=RANK_CAP) continue;
      const score=levels[i]/(weights[i]||1);
      if(score<best) {pick=i;best=score;}
    }
    if(pick<0) break;
    levels[pick]++;
  }
  return levels;
}

export function budget(saved) {
  const paid=totalOf(saved.ranks),earned=ranksFor(saved.total,saved.cleaned,saved.grade);
  let cost=0,canFit=0;
  while(paid+canFit<earned) {
    const price=rankCost(saved.total,paid+canFit);
    if(cost+price>saved.credits) break;
    cost+=price;
    canFit++;
  }
  return {paid,earned,canFit,cost,price:rankCost(saved.total,paid)};
}
export function tuning(g,focus,save=null) {
  const live=save?.grade===g,initial=live?save.ranks:tracks.map(()=>0);
  const allowance=live?budget(save):{canFit:g*PER_GRADE};
  const levels=distribute(initial,allowance.canFit,focus);
  return {live,initial,levels,...allowance};
}

export function value(i,g,r,{vehicle:v,tool:t}) {
  switch(i) {
    case 0:return (2*width(g,r,t,v)).toFixed(3)+' m';
    case 1:return (100*efficiency(g,r,t,v)).toFixed(3)+'%';
    case 2:return digits(capacity(g,r,v));
    case 3:return speed(g,r,v).toFixed(3)+' m/s';
    case 4:return jetTime(g,r,v).toFixed(3)+' s';
    case 5:return (jetRegen(g,r)*100).toFixed(2)+'%/s';
    case 6:return (handling(g,r)*100).toFixed(2)+'%';
    case 7:return scanTime(g,r).toFixed(1)+' s';
    case 8:return beltLength(g,r).toFixed(2)+' m';
    case 9:return beltSpeed(g,r).toFixed(3)+' m/s';
    case 10:return digits(hopper(g,r));
    case 11:return droneRange(g,r).toFixed(3)+' m';
  }
}

export const benefit=(g,r,kit)=>[
  ['Brush span',(2*width(g,r,kit.tool,kit.vehicle)).toFixed(2)+' m'],
  kit.vehicle?['Drive speed',speed(g,r,kit.vehicle).toFixed(2)+' m/s']:
              ['Reach',reach(g,kit.tool,0).toFixed(2)+' m'],
  ['Tank',digits(capacity(g,r,kit.vehicle))]
];

const types={
  rig:['Vehicle'],tool:['Hand tool'],relay:['Freight','beacon'],belts:['Freight','belt'],hopper:['Freight','hopper'],
  length:['Freight','belt'],rollers:['Freight','belt'],jet:['Flight','boots'],regen:['Flight','pack'],
  width:['Sweeping','tool4'],reach:['Sweeping','tool3'],cargo:['Storage','pack'],steer:['Handling','rover'],
  boost:['Handling','scout'],scan:['Survey','hub'],drones:['Survey','drone'],droneRange:['Survey','drone']
};
export const blueprints=milestones.map(([name,copy,kind,id],grade)=>{
  const [type,icon]=types[kind]||[grade?'Finale':'First shift',grade?'array':'tool0'];
  const img=kind==='rig'?art[id+7]:kind==='tool'?art[id]:icon;
  return {name,copy,grade,type,img,kind};
});
const searchWords={
  belts:'conveyor belt lines',length:'conveyor belt distance',rollers:'conveyor belt speed',hopper:'conveyor belt bins capacity',
  tool:'brooms brushes vacuum',rig:'cars vehicles fleet rover',relay:'station depot shipping',
  jet:'boots flight hover',regen:'recharge flight',drones:'drones helpers',droneRange:'drones range',
  cargo:'storage tank capacity',boost:'speed sprint',width:'width brush span',steer:'handling brakes steering'
};
export function findBlueprints(query) {
  const q=query.trim().toLowerCase().replace(/^grade\s*/, '');
  return blueprints.filter(b=>/^\d+$/.test(q)?b.grade===Number(q):
    [b.name,b.copy,b.type,b.kind||'',searchWords[b.kind]||''].some(s=>s.toLowerCase().includes(q)));
}
export function goals(s) {
  const next=s.grade<GRADES?s.grade+1:null;
  return {next,remaining:next===null?0:threshold(s.total,next)-s.cleaned,
    direct:remote(s.total,s.cleaned),needed:Math.max(0,Math.ceil(.97*s.total)-s.cleaned)};
}

export function worksites(s,sector) {
  return landmarks[sector].map((name,j)=>{
    const i=sector*12+j;
    return {sector,index:i,name,found:!!s?.found[i],left:s?.left[i],initial:s?.initial[i]};
  });
}
export function route(s) {
  const sites=regions.flatMap((_,j)=>worksites(s,j));
  const dust=sites.filter(k=>k.left>0);
  const unclaimed=sites.filter(k=>!k.found);
  const fresh=(a,b)=>b.left-a.left;
  // Choose the most unswept site that also has a core whenever possible.
  return unclaimed.filter(k=>k.left>0).sort(fresh)[0]||dust.sort(fresh)[0]||unclaimed[0]||null;
}
