import {PI,R,SIDE,AREA,CELLS,axes,across,vertical,direction,cellDir,plotAt,blocks,clamp} from './planet.js';
export * from './planet.js';

// Keep one byte per sample for rendering. The polar grid and all six face
// rotations share a single 1-D projection table. No per-sample vectors.
export const TILE=32,ROW=SIDE/TILE,TILES=6*ROW*ROW,BYTES=TILE*TILE/8;
const scale=2*SIDE/PI;
const coords=Float64Array.from({length:SIDE},(_,i)=>Math.tan((i+.5-SIDE/2)/scale));
const tiles=Array.from({length:TILES},(_,t)=>{
  const f=Math.floor(t/(ROW*ROW)),x=t%ROW*TILE,y=Math.floor(t/ROW)%ROW*TILE;
  const c=direction(f,(x+TILE/2)/SIDE,(y+TILE/2)/SIDE);
  return {f,x,y,c};
});
const margin=1.05*TILE/scale;
const groups=Array.from({length:6*11*11},(_,i)=>{
  const f=Math.floor(i/121),x=i%11,y=Math.floor(i/11)%11;
  return {c:direction(f,(x+.5)/11,(y+.5)/11),t:f*ROW*ROW+(y*ROW+x)*5};
});
const cellTile=i=>Math.floor(i/(SIDE*TILE))*ROW+Math.floor((i%SIDE)/TILE);
const tileAddr=(i,t)=>t*BYTES+((Math.floor(i/SIDE)%TILE)*TILE+i%TILE>>3);

// The cone projects to a short interval on each chart axis. Test all charts
// whose square can touch the cone, including both neighbours at a corner.
function visit(n,radius,mask,hit) {
  const half=radius/R,cut=Math.cos(half),sn=Math.sin(half);
  for(let f=0;f<6;f++) {
    const d=n.dot(axes[f]);
    if(d<.577350269-2*half) continue;
    const a=n.dot(across[f]),b=n.dot(vertical[f]);
    if (Math.max(Math.abs(a),Math.abs(b))>d+1.42*half) continue;
    const xc=SIDE/2+Math.atan2(a,d)*scale, yc=SIDE/2+Math.atan2(b,d)*scale;
    const xr=scale*Math.asin(Math.min(1,sn/Math.sqrt(d*d+a*a)));
    const yr=scale*Math.asin(Math.min(1,sn/Math.sqrt(d*d+b*b)));
    const x0=Math.max(0,Math.floor(xc-xr)),x1=Math.min(SIDE-1,Math.floor(xc+xr));
    const y0=Math.max(0,Math.floor(yc-yr)),y1=Math.min(SIDE-1,Math.floor(yc+yr));
    for(let y=y0;y<=y1;y++) {
      const v=coords[y],row=f*AREA+y*SIDE,ay=d+v*b,by=1+v*v;
      for(let x=x0;x<=x1;x++) {
        if(!mask[row+x]) continue;
        const h=coords[x],p=ay+a*h;
        if(p*p<cut*cut*(by+h*h)) continue;
        hit(row+x,p/Math.sqrt(by+h*h));
      }
    }
  }
}
let blocked;
function blockSeed(mask) {
  if(blocked) {
    for(let k=0;k<blocked.length;k++) mask[blocked[k]]=0;
    return;
  }
  const indices=[];
  const add=i=>{indices.push(i);mask[i]=0;};
  for(const b of blocks) visit(b.n,b.radius+.45,mask,add);
  blocked=Uint32Array.from(indices);
}

export class Surface {
  constructor() {
    this.mask=new Uint8Array(CELLS);
    this.bits=new Uint8Array(TILES*BYTES);
    this.ids=new Int32Array(256);
    this.values=new Float64Array(256);
    this.dirty=new Set();
    this.rects=[];
    this.revision=0;
    this.initial=0;
    this.reset();
  }
  reset() {
    this.mask.fill(255);
    blockSeed(this.mask);
    this.total=this.remaining=CELLS-blocked.length;
    if(!this.initial) {
      this.counts=new Uint32Array(6).fill(AREA);
      this.capacity=new Uint16Array(TILES).fill(TILE*TILE);
      this.plots=new Uint32Array(72);
      for(let y=0;y<SIDE;y++) for(let f=0;f<6;f++)
        for(let x=0;x<4;x++) this.plots[12*f+4*Math.floor(y*3/SIDE)+x]+=SIDE/4;
      for(let k=0;k<blocked.length;k++) {
        const i=blocked[k];
        this.counts[Math.floor(i/AREA)]--;
        this.plots[plotAt(i)]--;
        this.capacity[cellTile(i)]--;
      }
    }
    this.left=this.counts.slice();
    this.plotLeft=this.plots.slice();
    this.tileLeft=this.capacity.slice();
    this.bits.fill(0);
    this.dirty.clear();
    this.revision++;
    this.initial++;
    this.rects=axes.map(()=>({x:0,y:0,x1:SIDE,y1:SIDE}));
  }
  get cleaned() {return this.total-this.remaining;}
  get percent() {return 100*this.cleaned/this.total;}
  take(i) {
    if(!this.mask[i]) return false;
    const x=i%SIDE,y=Math.floor(i/SIDE)%SIDE,f=Math.floor(i/AREA),t=cellTile(i);
    this.mask[i]=0;
    this.bits[tileAddr(i,t)]|=1<<(x&7);
    this.tileLeft[t]--;
    this.plotLeft[plotAt(i)]--;
    this.left[f]--;
    this.remaining--;
    this.dirty.add(t);
    this.revision++;
    const b=this.rects[f];
    if(!b) this.rects[f]={x,y,x1:x+1,y1:y+1};
    else {
      if(x<b.x) b.x=x;if(x>=b.x1) b.x1=x+1;
      if(y<b.y) b.y=y;if(y>=b.y1) b.y1=y+1;
    }
    this.onTake?.(i);
    return true;
  }
  // Keep the nearest K points using a min heap on the cosine of the angle.
  // This clears coherent strips in any direction without chart order bias.
  select(n,radius,k) {
    if(!this.remaining||k<=0) return 0;
    if(this.ids.length<k) {
      this.ids=new Int32Array(k);
      this.values=new Float64Array(k);
    }
    const ids=this.ids,values=this.values;
    let count=0;
    const hit=(i,v)=>{
      let j;
      if(count<k) {
        j=count++;
        while(j>0) {
          const p=(j-1)>>1;
          if(values[p]<=v) break;
          ids[j]=ids[p];values[j]=values[p];j=p;
        }
      } else {
        if(v<=values[0]) return;
        j=0;
        for(;;) {
          let child=2*j+1;
          if(child>=count) break;
          if(child+1<count && values[child+1]<values[child]) child++;
          if(values[child]>=v) break;
          ids[j]=ids[child];values[j]=values[child];j=child;
        }
      }
      ids[j]=i;values[j]=v;
    };
    // Nearly full footprints only need a small, centred query. Retry the
    // full footprint on previously swept glass or a sparse final pass.
    const span=.47+.23*Math.sqrt(k);
    if(radius>span*1.5) {
      visit(n,span,this.mask,hit);
      if(count===k) return count;
      count=0;
    }
    visit(n,radius,this.mask,hit);
    return count;
  }
  brush(n,radius,budget) {
    const count=this.select(n,radius,budget);
    for(let j=0;j<count;j++) this.take(this.ids[j]);
    return count;
  }
  // Drone sensors only need a nearby patch, not a fully sorted scan. Find
  // the closest nonempty 8 m tile using a sparse two-level coverage map.
  findPatch(n,range) {
    let best=(range/R+margin)**2,lead=-1;
    for(let k=0;k<groups.length;k++) {
      const g=groups[k];
      if(g.c.distanceToSquared(n)>(Math.sqrt(best)+margin*5)**2) continue;
      for(let j=0;j<5;j++) for(let t=g.t+j*ROW;t<g.t+j*ROW+5;t++) {
        if(!this.tileLeft[t]) continue;
        const d=tiles[t].c.distanceToSquared(n);
        if(d<best) {best=d;lead=t;}
      }
    }
    if(lead<0) return null;
    const {x,y,f}=tiles[lead],d=n.dot(axes[f]),a=n.dot(across[f]),b=n.dot(vertical[f]);
    let score=Math.cos(range/R),pos=-1;
    for(let j=y;j<y+TILE;j++) {
      const v=coords[j],row=f*AREA+j*SIDE;
      for(let k=x;k<x+TILE;k++) {
        if(!this.mask[row+k]) continue;
        const u=coords[k],z=(d+a*u+b*v)/Math.sqrt(1+u*u+v*v);
        if(z>score) {score=z;pos=row+k;}
      }
    }
    return pos===-1?null:cellDir(pos);
  }
  nearest(n,face=-1,plot=-1) {
    if(!this.remaining || face>=0&&!this.left[face] || plot>=0&&!this.plotLeft[plot]) return null;
    if(face===-1 && plot===-1 && this.select(n,2,1)) return cellDir(this.ids[0]);
    const start=face<0?0:face*ROW*ROW,end=face<0?TILES:start+ROW*ROW;
    let best=-2,index=-1;
    const x0=plot<0?0:(plot%4)*SIDE/4,x1=plot<0?SIDE:x0+SIDE/4;
    const y0=plot<0?0:Math.ceil(Math.floor(plot%12/4)*SIDE/3);
    const y1=plot<0?SIDE:Math.ceil((Math.floor(plot%12/4)+1)*SIDE/3);
    const inspect=t=>{
      const {x,y,f}=tiles[t];
      const d=n.dot(axes[f]),a=n.dot(across[f]),b=n.dot(vertical[f]);
      for(let j=Math.max(y0,y);j<Math.min(y1,y+TILE);j++) {
        const v=coords[j],row=f*AREA+j*SIDE;
        for(let k=Math.max(x0,x);k<Math.min(x1,x+TILE);k++) {
          const i=row+k;
          if(!this.mask[i]) continue;
          const u=coords[k],s=(d+a*u+b*v)/Math.sqrt(1+u*u+v*v);
          if(s>best) {best=s;index=i;}
        }
      }
    };
    let lead=-1,top=-2;
    for(let t=start;t<end;t++) if(this.tileLeft[t]) {
      const tile=tiles[t];
      if(tile.x>=x1||tile.y>=y1||tile.x+TILE<=x0||tile.y+TILE<=y0) continue;
      const dot=n.dot(tile.c);
      if(dot>top) {lead=t;top=dot;}
    }
    if(lead<0) return null;
    inspect(lead);
    let limit=(Math.sqrt(Math.max(0,2-2*best))+margin)**2;
    for(let t=start;t<end;t++) {
      if(t===lead||!this.tileLeft[t]) continue;
      const tile=tiles[t];
      if(n.distanceToSquared(tile.c)>limit||tile.x>=x1||tile.y>=y1||tile.x+TILE<=x0||tile.y+TILE<=y0) continue;
      const prev=best;
      inspect(t);
      if(best>prev) limit=(Math.sqrt(Math.max(0,2-2*best))+margin)**2;
    }
    return index<0?null:cellDir(index);
  }
  // Bit-packed save pages describe cleaned cells only. Validate forbidden
  // cells before changing a live moon, then apply complete pages in bulk.
  validateBits(bytes) {
    if(!(bytes instanceof Uint8Array)||bytes.length!==this.bits.length) return false;
    for(let k=0;k<blocked.length;k++) {
      const i=blocked[k];
      if(bytes[tileAddr(i,cellTile(i))]&(1<<(i&7))) return false;
    }
    return true;
  }
  restore(bytes) {
    if(!this.validateBits(bytes)) return false;
    this.reset();
    this.bits.set(bytes);
    for(let t=0;t<TILES;t++) {
      const {x,y,f}=tiles[t];
      let count=0;
      for(let j=0;j<BYTES;j++) {
        let b=bytes[t*BYTES+j];
        if(!b) continue;
        const k=f*AREA+(y+(j>>2))*SIDE+x+((j&3)<<3);
        while(b) {
          const pos=31-Math.clz32(b&-b),i=k+pos;
          this.mask[i]=0;
          this.plotLeft[plotAt(i)]--;
          count++;b&=b-1;
        }
      }
      this.left[f]-=count;
      this.remaining-=count;
      this.tileLeft[t]-=count;
    }
    return true;
  }
  finish() {
    const count=this.remaining;
    this.mask.fill(0);
    this.bits.fill(255);
    for(let k=0;k<blocked.length;k++) {
      const i=blocked[k];
      this.bits[tileAddr(i,cellTile(i))]&=~(1<<(i&7));
    }
    this.tileLeft.fill(0);this.plotLeft.fill(0);this.left.fill(0);
    this.remaining=0;
    this.initial++;
    this.revision++;
    this.dirty.clear();
    this.rects=axes.map(()=>({x:0,y:0,x1:SIDE,y1:SIDE}));
    return count;
  }
}
