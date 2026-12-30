import {plans,distribute,budget} from '../../Campaign/plans.js';
export {plans,distribute,budget};
import {tools,vehicles,toolGrade,vehicleGrade,milestones,tracks,landmarks,regions} from '../../Campaign/catalog.js';
import {nextGoal} from '../src/progress.js';
import {GRADES,PER_GRADE,capacity,width,reach,efficiency,speed,jetTime,jetRegen,handling,
  scanTime,beltLength,beltSpeed,hopper,droneRange,threshold,remote,rate,ranksFor} from '../../Campaign/rules.js';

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
    direct:remote(s.total,s.cleaned),needed:Math.max(0,Math.ceil(97*s.total/100)-s.cleaned)};
}

// Each choice is independent. Never pay for a parcel before the belt arrives,
// or count a departed guest's cargo in the pilot's remote shipment.
export function balances(s) {
  const rows=[{name:'Current',state:s}];
  const relay=s.load+s.locker;
  if(relay) rows.push({name:'After relay',state:{...s,credits:s.credits+relay,load:0,locker:0}});
  if(s.load&&remote(s.total,s.cleaned)) {
    const value=Math.max(1,Math.floor(s.load*4/5));
    rows.push({name:'After remote',state:{...s,credits:s.credits+value,load:0}});
  }
  return rows;
}

// A solo comparison at a fixed tuning. Unloading the final tank is optional
// because the milestone is earned on collection. Earlier stops cost time.
export function nextPass(s,levels,kit) {
  const {grade:g,total,cleaned,load}=s;
  if(g===GRADES) return null;
  const goal=nextGoal({surface:s,grade:g,done:false});
  const cap=capacity(g,levels,kit.vehicle);
  const perSecond=rate(total,g)*efficiency(g,levels,kit.tool,kit.vehicle);
  const start=threshold(total,g),end=threshold(total,g+1);
  const earned=ranksFor(total,cleaned,g);
  const nextRank=start+Math.ceil((earned-g*PER_GRADE+1)*(end-start)/PER_GRADE);
  return {name:goal.name||blueprints[g+1].name,remaining:goal.remaining,
    seconds:Math.ceil(goal.remaining/perSecond),unload:load>cap,
    stops:load>cap?1+Math.floor((goal.remaining-1)/cap):Math.floor((load+goal.remaining-1)/cap),
    rank:earned+1,untilRank:nextRank-cleaned};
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
