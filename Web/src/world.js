// World coordinates use metres, Z up at the landing site and -Y to the right.
import { Vector3, Matrix4, Quaternion } from 'three';

export const V = (x=0,y=0,z=0) => new Vector3(x,y,z);
export const PI = Math.PI, R = 26, SIDE = 96, AREA = SIDE*SIDE, CELLS = AREA*6;
export const sectors = ['Daybreak','Ember Shelf','Ribbon Sea','Blue Hour','Petal Crater','Night Garden'];
export const axes = [V(0,0,1), V(1), V(0,-1), V(-1), V(0,1), V(0,0,-1)];
const across = [V(1), V(0,-1), V(-1), V(0,1), V(1), V(1)];
const vertical = across.map((v,i) => v.clone().cross(axes[i]));
export const clamp = (x,lo,hi) => Math.max(lo,Math.min(hi,x));
export const ease = (k,t) => 1 - Math.exp(-k*t);
export const distance = (x,y) => Math.acos(clamp(x.dot(y),-1,1))*R;
export const landing = (x,y) => V(x,-y,R).normalize();
export const offset = (up,front,meters) => up.clone().addScaledVector(front,meters/R).normalize();
export const tangent = (v,up) => v.clone().addScaledVector(up,-v.dot(up)).normalize();
export const forward = up => tangent(Math.abs(up.x) > .94 ? axes[2] : axes[1],up);
export const home = landing(11.4,-1.95), pad = landing(10.9,2.78);
export const spawn = landing(0,0), dock = landing(5.5,-.8);
export function basis(front,up) {
  const f = tangent(front,up);
  if (f.lengthSq() < .001) f.copy(forward(up));
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(f,up.clone().cross(f),up));
}
export function faceAt(p) {
  const x = Math.abs(p.x), y = Math.abs(p.y), z = Math.abs(p.z);
  if (z >= x && z >= y) return p.z >= 0 ? 0 : 5;
  if (x >= y) return p.x > 0 ? 1 : 3;
  return p.y < 0 ? 2 : 4;
}
export function direction(f,u,v) {
  return axes[f].clone().addScaledVector(across[f],Math.tan((u-.5)*PI/2))
    .addScaledVector(vertical[f],Math.tan((v-.5)*PI/2)).normalize();
}
export function cellAt(n) {
  const face = faceAt(n), d = n.dot(axes[face]);
  const at = a => clamp(Math.floor(SIDE*(.5+Math.atan2(n.dot(a),d)*2/PI)),0,SIDE-1);
  return face*AREA+at(across[face])+SIDE*at(vertical[face]);
}

const basins = [
  [landing(-15,7),5.5,1.25],[landing(1,-20),5.2,1.4],[V(.91,-.24,.21).normalize(),6,1.8],
  [V(-.63,-.76,.11).normalize(),7.2,2.2],[V(.44,-.23,-.91).normalize(),6.1,1.75],
  [V(.15,.77,-.64).normalize(),7.3,1.9],[V(-.89,.25,-.27).normalize(),6,1.55]
];
export function height(n) {
  const {x,y,z} = n;
  const fade = clamp((.916-z)*5.5,0,1);
  let h = .026*Math.sin(28*x-7*y)*Math.cos(21*y+4*z);
  if (fade <= 0) return h;
  let b = .65*Math.sin(7*x+2*y)*Math.cos(8*y+z)*Math.sin(5*z+3*x)
      + .22*Math.cos(15*y+12*x)*Math.cos(13*z-4*y)
      + .073*Math.sin(26*x+9*z)*Math.sin(23*y-12*z);
  for (const [center,r,d] of basins) {
    const t2 = n.distanceToSquared(center)*R*R/(r*r);
    if (t2 > 2.56) continue;
    const t = Math.sqrt(t2), floor = clamp((1-t)*1.64,0,1);
    b += d*(.49*Math.exp(-((t-1)**2)/.055)-.76*floor*floor*(3-2*floor));
  }
  return h+b*fade*fade*(3-2*fade);
}
export function ground(n,h=0) {
  return n.clone().multiplyScalar(R+height(n)+h);
}
export function slope(n,span=.32) {
  const f = forward(n), l = n.clone().cross(f);
  const along = a => ground(offset(n,a,span)).sub(ground(offset(n,a,-span)));
  return along(f).cross(along(l)).normalize();
}

export const sites = [], blocks = [], cores = [], rocks = [];
function block(n,radius,tall) { blocks.push({n,radius,tall}); }
function site(mesh,n,f,r=0,h=0,scale=1,z=0) {
  const t = tangent(f,n);
  sites.push({mesh,n,f:t,scale,z});
  if (r) block(n,r,h);
  if (mesh==='gate') {
    const cross = t.clone().cross(n);
    for (const s of [-1,1]) block(offset(n,cross,s*scale*6.1),1.14*scale,4.2*scale);
  }
}
site('hub',home,spawn,3.14,9.5);
site('pad',pad,spawn,1.65,3);
for (let i=0;i<4;i++) {
  site('array',landing(7+i*4,-10-i*.55),V(-.25,-1,.35),.68,3,.83);
  for (const s of [-1,1]) site('light',landing(3.3+i*1.48,-.15*i+s*2.4),spawn,.15,.75,.75);
}
site('gate',landing(20.8,15),spawn,0,0,.85);
for (let i=0;i<6;i++) {
  const n=axes[i], f=forward(n), r=f.clone().cross(n);
  if (i) {
    const n1=offset(n,f,6.8);
    site('tower',n1,n,1.37,7.65,.9);
    site('gate',offset(n,f,-9.9),f,0,0,.78);
    for (const j of [-1,0,1]) {
      site('array',offset(offset(n,r,9),f,j*4),r.clone().negate(),.62,2.9,.78);
    }
    for (const j of [-1,1]) site('light',offset(offset(n,r,3.5*j),f,-5),f,.19,.8,.84);
  }
  cores.push(direction(i,.26+(i%3)*.025,.69+(i%2)*.055));
}
// The same terrain and collision mask are reconstructed for every saved shift.
let seed=7719;
function rand() { seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296; }
for (let i=0;i<39;i++) {
  const c=V(rand()-.5,rand()-.5,rand()-.5).normalize();
  if (c.z>.81 || blocks.some(b=>distance(b.n,c)<b.radius+5) ||
      cores.some(b=>distance(b,c)<4) || axes.some(a=>a.dot(c)>.965)) continue;
  const f=forward(c), r=f.clone().cross(c);
  for (let j=0;j<4;j++) {
    const n=offset(offset(c,f,rand()*2.6-1.3),r,rand()*2.8-1.4);
    const size=.42+rand()*.86, tall=size*(1+rand()*1.6);
    rocks.push({n,size,tall,yaw:rand()*6,color:rand()});
    block(n,size*.8,tall);
  }
}

// The tangent brush may straddle any number of charts. A spatial index over the
// unit sphere keeps that query independent of frame rate and the current face.
const BIN=8;
export class Surface {
  constructor() {
    this.reset();
  }
  reset() {
    if (!this.xyz) this.bake();
    this.mask=this.seed.slice();
    this.remaining=this.total;
    this.left=this.counts.slice();
    this.revision=(this.revision||0)+1;
    for (const b of this.bins) b.left=b.initial;
  }
  bake() {
    this.total=0;
    this.counts=new Uint32Array(6);
    this.xyz=new Float32Array(CELLS*3);
    this.seed=new Uint8Array(CELLS);
    this.bins=[];
    for (let face=0;face<6;face++) {
      const near=blocks.filter(b=>b.n.dot(axes[face])>.30);
      for (let y=0;y<SIDE;y+=BIN) for (let x=0;x<SIDE;x+=BIN) {
        const center=direction(face,(x+BIN/2)/SIDE,(y+BIN/2)/SIDE);
        const bin={center,initial:0,reach:0,indices:[]};
        for (let j=y;j<y+BIN;j++) for (let i=x;i<x+BIN;i++) {
          const index=face*AREA+j*SIDE+i, n=direction(face,(i+.5)/SIDE,(j+.5)/SIDE);
          n.toArray(this.xyz,index*3);
          if (near.some(b=>n.distanceToSquared(b.n)<((b.radius+.47)/R)**2)) continue;
          this.seed[index]=255;
          bin.indices.push(index);
          bin.reach=Math.max(bin.reach,center.distanceTo(n));
          bin.initial++;
          this.total++;
          this.counts[face]++;
        }
        this.bins.push(bin);
      }
    }
  }
  restore(data) {
    if (!(data instanceof Uint8Array) || data.length!==CELLS) return false;
    for (let i=0;i<CELLS;i++) if (data[i]!==0 && data[i]!==this.seed[i]) return false;
    this.reset();
    for (const b of this.bins) for (const i of b.indices) if (data[i]===0) this.take(i,b);
    return true;
  }
  take(i,b) {
    this.mask[i]=0;
    this.left[(i/AREA)|0]--;
    this.remaining--;
    b.left--;
    this.revision++;
  }
  nearest(n,face=-1) {
    let best=5, found=-1;
    const v=V();
    for (const b of this.bins) {
      if (!b.left || (face>=0 && (b.indices[0]/AREA|0)!==face)) continue;
      if (b.center.distanceToSquared(n)>(Math.sqrt(best)+b.reach)**2) continue;
      for (const i of b.indices) {
        if (!this.mask[i]) continue;
        const d=v.fromArray(this.xyz,i*3).distanceToSquared(n);
        if (d<best) { best=d; found=i; }
      }
    }
    return found===-1?null:V().fromArray(this.xyz,found*3);
  }
  brush(n,radius,budget) {
    if (!budget || !this.remaining) return 0;
    const span=radius/R, v=V();
    let count=0;
    for (const b of this.bins) {
      if (!b.left || n.distanceToSquared(b.center)>(span+b.reach)**2) continue;
      for (const i of b.indices) {
        if (!this.mask[i] || v.fromArray(this.xyz,i*3).distanceToSquared(n)>span*span) continue;
        this.take(i,b);
        if (++count>=budget) return count;
      }
    }
    return count;
  }
  finish() {
    const count=this.remaining;
    this.remaining=0;
    this.mask.fill(0);
    this.left.fill(0);
    this.revision++;
    for (const b of this.bins) b.left=0;
    return count;
  }
  get percent() { return 100*(1-this.remaining/this.total); }
}
