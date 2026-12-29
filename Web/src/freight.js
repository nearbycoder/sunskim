import {R,offset,arc,forward,tangent,distance,clearPoint,depots,nearby} from './world.js';
import {beltKits,beltLength,beltSpeed,hopper,relayKits} from '../../Campaign/rules.js';

// Node ids >= 0 refer to fixed or player-built depots. Negative ids are
// conveyor intakes. Links may only target earlier nodes, excluding cycles.
export function node(s,id) {return id>=0?s.depots[id]:s.lines[~id]?.n;}
export function nearestNode(s,n,belts=false) {
  let id=0,dot=-2;
  for(let i=0;i<s.depots.length;i++) {
    const d=s.depots[i].dot(n);
    if(d>dot) {id=i;dot=d;}
  }
  if(belts) for(let i=0;i<s.lines.length;i++) {
    const d=s.lines[i].n.dot(n);
    if(d>dot) {id=~i;dot=d;}
  }
  const p=node(s,id);
  return {id,n:p,distance:distance(n,p)};
}
export const kits=s=>({belt:beltKits(s.grade)-s.lines.length,
  relay:relayKits(s.grade)-(s.depots.length-depots.length)});
export function proposal(s) {
  const spot=offset(s.up,s.front,s.vehicle?4.4:2.95);
  const dest=nearestNode(s,spot,true),max=beltLength(s.grade,s.ranks);
  const count=kits(s);
  const err=s.flight||s.lift>.7?'Land before building.':!clearPoint(spot,1.64)?'Aim at clear ground.':
    dest.distance<10?'Leave 10 m between stations.':
    deckHeight(s,spot,1)>.001?'Leave space beside existing conveyors.':'';
  const point=dest.id<0?'Line '+(-dest.id):'Relay '+(dest.id+1);
  return {spot,dest,target:point,max,count,
    belt:err||(!count.belt?'No belt kits available.':dest.distance>max?'Move '+Math.ceil(dest.distance-max)+' m closer to a station.':''),
    relay:err||(!count.relay?s.grade<3?'Reach grade 3 for a field relay.':'No relay kits available.':'')};
}
export function construct(s,type) {
  if(type!=='belt'&&type!=='relay') return false;
  const p=proposal(s);
  if(p[type]) {s.notice('error',p[type]);return false;}
  if(type==='belt') {
    s.lines.push({n:p.spot,to:p.dest.id,len:p.dest.distance});
    s.notice('build','Line '+s.lines.length+' connected to '+p.target);
  } else {
    s.depots.push(p.spot);
    s.notice('build','Field relay '+s.depots.length+' online');
  }
  s.networkVersion++;
  return true;
}
export const inTransit=s=>s.packets.reduce((sum,p)=>sum+p.amount,0);
export const queued=(s,at)=>s.packets.reduce((sum,p)=>sum+(p.at===at?p.amount:0),0);
export function dispatch(s,index) {
  const free=hopper(s.grade,s.ranks)-queued(s,index);
  if(free<=0||s.packets.length>=192) {s.notice('error','Hopper full. Try the next station.');return false;}
  const amount=Math.min(free,s.load);
  if(!amount) return false;
  s.packets.push({at:index,amount,meters:0});
  s.load-=amount;
  s.notice('belt',amount.toLocaleString('en-US')+' dust on line '+(index+1)+'  ·  Paid on arrival');
  return true;
}
export function moveBelts(s,dt) {
  if(!s.packets.length) return;
  const stride=beltSpeed(s.grade,s.ranks)*dt,cap=hopper(s.grade,s.ranks);
  for(let j=s.packets.length-1;j>=0;j--) {
    const p=s.packets[j],link=s.lines[p.at];
    p.meters+=stride;
    if(p.meters<link.len) continue;
    if(link.to<0) {
      const i=~link.to;
      if(queued(s,i)+p.amount>cap) {p.meters=link.len;continue;}
      p.at=i;
      p.meters-=link.len;
    } else {
      s.packets.splice(j,1);
      s.payout(p.amount,'belt',link.to);
    }
  }
}
// Progress on a surface arc. Raise trestles over rocks, buildings and other
// fixed obstacles. Both the moving payload and the deck share this profile.
export function beltPath(s,link) {
  const target=node(s,link.to);
  const a=link.n,b=target,span=link.len;
  const end=link.to<0?1.1:link.to<6?3.6:1.4;
  const length=span-end-1.0,count=Math.max(1,Math.round(length/4));
  const knots=[];
  for(let i=0;i<=count;i++) {
    const n=arc(a,b,(.65+i*length/count)/span);
    let h=.81;
    if(i>0 && i<count) for(const o of nearby(n)) {
      if(o.n.distanceToSquared(n)<((o.radius+1.7)/R)**2 && o.n.distanceToSquared(b)>.001**2)
        h=Math.max(h,o.tall+1.16);
    }
    knots.push({n,h});
  }
  for(let i=count-2;i>0;i--) knots[i].h=Math.max(knots[i].h,knots[i+1].h-1.47);
  for(let i=2;i<count;i++) knots[i].h=Math.max(knots[i].h,knots[i-1].h-1.47);
  return {knots,count,dir:tangent(b,a),exit:tangent(a,b).negate(),end};
}
export function landingAt(n,from,rig,desired=4.9) {
  let f=tangent(from,n);
  if(f.lengthSq()<.5) f=forward(n);
  for(let j=0;j<24;j++) {
    const a=j===0?0:(j%2?1:-1)*Math.ceil(j/2)*Math.PI/12;
    const p=offset(n,f.clone().applyAxisAngle(n,a),desired);
    if(clearPoint(p,rig?1.85:.42)) return p;
  }
  return offset(n,f,desired);
}

// Only permanent fixtures need a collision proxy. The rows are indexed by
// network revision so imports, restarts and received blueprints rebuild once.
const geometry=new WeakMap();
export function infrastructure(s) {
  const owner=s.host||s;
  let map=geometry.get(owner);
  if(map&&map.revision===s.networkVersion) return map;
  const obstacles=s.depots.slice(depots.length).map(n=>({n,radius:.87,tall:3.05}));
  const sections=s.lines.map(link=>{
    const target=node(s,link.to),path=beltPath(s,link);
    obstacles.push({n:link.n,radius:1.05,tall:1.49});
    return {from:link.n,inward:path.dir,back:path.exit.clone().negate(),
      axis:link.n.clone().cross(target).normalize(),span:link.len,path};
  });
  map={revision:s.networkVersion,obstacles,sections};
  geometry.set(owner,map);
  return map;
}
const none=[];
export function installationNear(s,n) {
  if(!s.lines.length&&s.depots.length===depots.length) return none;
  const map=infrastructure(s);
  if(!s.localWorks||s.localWorks.map!==map||s.localWorks.n.distanceToSquared(n)>(5/R)**2) {
    const obstacles=map.obstacles.filter(b=>n.distanceToSquared(b.n)<((b.radius+24)/R)**2);
    s.localWorks={map,n:n.clone(),obstacles};
  }
  return s.localWorks.obstacles;
}
export function deckHeight(s,n,vehicle=s.vehicle) {
  if(!s.lines.length) return 0;
  const shoulder=vehicle?1.39:.69,ramp=vehicle?1.53:.8;
  let result=0;
  for(const {from,inward,back,axis,span,path} of infrastructure(s).sections) {
    const side=Math.abs(n.dot(axis))*R;
    if(side>=shoulder+ramp||n.dot(inward)<0||n.dot(back)<0) continue;
    const x=R*Math.atan2(n.dot(inward),n.dot(from));
    if(x<0||x>span) continue;
    const t=Math.min(path.count,Math.max(0,(x-.65)/(span-path.end-1)*path.count));
    const k=Math.min(path.count-1,Math.floor(t));
    const elevation=path.knots[k].h*(1-(t-k))+path.knots[k+1].h*(t-k);
    if(elevation>2.12) continue; // Trestles over tall structures have a clear underpass.
    const rail=vehicle?.135:.135*Math.max(0,Math.min(1,(side-.23)/.21));
    const u=Math.min(1,(shoulder+ramp-side)/ramp);
    result=Math.max(result,(elevation+rail)*u*u*(3-2*u));
  }
  return result;
}
