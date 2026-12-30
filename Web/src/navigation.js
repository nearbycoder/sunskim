import {blocks,distance,TILE,ROW,TILES,SIDE,R,cellAt,direction,clamp} from './world.js';
import {hull} from './drive.js';
import {infrastructure} from './freight.js';

// Choose a useful next strip from the same coverage tiles shown on the map.
// Prefer fresh rows ahead. Short turns and a local search keep guidance stable.
const destinations=Array.from({length:TILES},(_,i)=>direction(Math.floor(i/(ROW*ROW)),
  (i%ROW+.5)/ROW,(Math.floor(i/ROW)%ROW+.5)/ROW));
// Distinguish a lone dusty corner from a long working strip. Sample the
// neighbouring tiles across chart seams too. At high filter rates this keeps
// the suggested route productive between scans without moving the pilot.
const around=new Int32Array(TILES*8);
for(let i=0;i<TILES;i++) {
  let j=i*8;
  const chart=Math.floor(i/(ROW*ROW)),x=i%ROW,y=Math.floor(i/ROW)%ROW;
  for(let v=y-1;v<=y+1;v++) for(let u=x-1;u<=x+1;u++) {
    if(u===x&&v===y) continue;
    if(u>=0&&v>=0&&u<ROW&&v<ROW) around[j++]=chart*ROW*ROW+v*ROW+u;
    else {
      const cell=cellAt(direction(chart,(u+.5)/ROW,(v+.5)/ROW));
      around[j++]=Math.floor(cell/(SIDE*TILE))*ROW+Math.floor((cell%SIDE)/TILE);
    }
  }
}

// Project nearby rocks, structures and player-built intakes onto the tangent
// plane. The scanner should suggest a strip the current chassis can reach.
const horizon=21; // metres, a little beyond the ideal 16 m strip
function obstacles(s) {
  const barriers=[],n=s.up,front=s.front,right=s.right,vehicle=s.vehicle;
  // Leave half a metre for the turn. Vehicles can roll over low stones.
  const radius=hull[vehicle]+.5;
  function add(b) {
    if(vehicle&&b.tall<1) return;
    const width=b.radius+radius;
    if(n.distanceToSquared(b.n)>((horizon+width)/R)**2) return;
    barriers.push({x:b.n.dot(right)*R,y:b.n.dot(front)*R,width});
  }
  for(const b of blocks) add(b);
  for(const b of infrastructure(s).obstacles) add(b);
  return {barriers,right};
}
function detour(path,p,f,d) {
  const a=p.dot(path.right),b=p.dot(f),len=Math.hypot(a,b);
  if(len<.00001) return 1;
  const dx=a/len,dy=b/len;
  let cost=1;
  for(const item of path.barriers) {
    const along=dx*item.x+dy*item.y;
    if(along<=0||along>Math.min(horizon,d+item.width)) continue;
    // Penalize the tightest clearance. A dense rock cluster should count
    // as one detour. A lone remaining strip must still be selectable.
    const gap=Math.abs(item.x*dy-item.y*dx)-item.width;
    if(gap<.65) cost=Math.max(cost,1+Math.min(7,(.65-gap)*4)*(1-.024*along));
  }
  return cost;
}

// Renew the ring before the player crosses it. A fast rig can travel more
// than a whole target distance during the usual one-second refresh window.
export function nextStrip(s,previous) {
  if(previous&&previous.id===s.id&&previous.vehicle===s.vehicle&&previous.network===s.networkVersion&&
     s.surface.tileLeft[previous.i]) {
    const age=s.elapsed-previous.at;
    if(age>=0&&age<=1&&(age<.25||distance(s.up,previous.n)>(s.vehicle?5.7:3.8))) return previous;
  }
  const best=route(s,false,obstacles(s));
  return best&&{...best,at:s.elapsed,id:s.id,vehicle:s.vehicle,network:s.networkVersion};
}

export function route(s,global=false,path=null) {
  const {tileLeft,capacity}=s.surface;
  const n=s.up,f=s.front,cell=cellAt(n),face=s.face;
  const x=Math.floor(cell%SIDE/TILE),y=Math.floor((Math.floor(cell/SIDE)%SIDE)/TILE);
  let best=Infinity,choice=-1;
  const check=i=>{
    const left=tileLeft[i];
    if(!left) return;
    const p=destinations[i];
    const d=Math.sqrt(n.distanceToSquared(p))*R;
    const toward=clamp(p.dot(f)*R/Math.max(.001,d),-1,1);
    const bias=1.0+(1-toward)*.59;
    let density=left/capacity[i];
    if(s.grade>=35) {
      let adjacent=0;
      for(let k=i*8;k<i*8+8;k++) adjacent+=tileLeft[around[k]];
      const fraction=adjacent/(TILE*TILE*8);
      density= Math.sqrt(density*(.08*density+.92*fraction));
    }
    const score=(Math.abs(d-16)+13)*bias/Math.pow(.009+density,s.grade>=35?.89:.65);
    if(score>=best) return;
    const adjusted=path?score*detour(path,p,f,d):score;
    if(adjusted<best) {best=adjusted;choice=i;}
  };
  if(!global) {
    const edge=5;
    for(let b=Math.max(0,y-edge);b<=Math.min(ROW-1,y+edge);b++)
      for(let a=Math.max(0,x-edge);a<=Math.min(ROW-1,x+edge);a++) check(face*ROW*ROW+b*ROW+a);
    if(choice>=0&&best<(s.grade>=35?115:155)) return {n:destinations[choice],i:choice};
  }
  for(let i=0;i<TILES;i++) check(i);
  return choice<0?null:{n:destinations[choice],i:choice};
}
