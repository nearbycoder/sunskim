import {distance,TILE,ROW,TILES,SIDE,R,cellAt,direction,clamp} from './world.js';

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
export function route(s,global=false) {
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
    if(score<best) {best=score;choice=i;}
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
