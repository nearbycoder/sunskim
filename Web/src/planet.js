// Globe coordinates: metres, Z up at Daybreak, -Y to the right.
// All sites, craters, obstacles and collectible locations are deterministic.
import {Vector3,Matrix4,Quaternion} from 'three';
import {RADIUS,SIDE} from '../../Campaign/rules.js';
export {regions as sectors} from '../../Campaign/catalog.js';
export {SIDE};
export const V=(x=0,y=0,z=0)=>new Vector3(x,y,z);
export const PI=Math.PI, R=RADIUS, AREA=SIDE*SIDE, CELLS=AREA*6;
export const axes=[V(0,0,1),V(1),V(0,-1),V(-1),V(0,1),V(0,0,-1)];
export const across=[V(1),V(0,-1),V(-1),V(0,1),V(1),V(1)];
export const vertical=across.map((v,i)=>v.clone().cross(axes[i]));
export const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export const ease=(k,t)=>1-Math.exp(-k*t);
export const distance=(a,b)=>Math.acos(clamp(a.dot(b),-1,1))*R;
export const landing=(x,y)=>V(x,-y,R).normalize();
export const offset=(up,f,m)=>up.clone().addScaledVector(f,m/R).normalize();
export const tangent=(v,n)=>v.clone().addScaledVector(n,-v.dot(n)).normalize();
export const forward=n=>tangent(Math.abs(n.x)>.94?axes[2]:axes[1],n);
export const home=landing(10.1,-4.8), pad=landing(11.3,1.42);
export const spawn=landing(0,0), dock=landing(5.2,-2.4);
export function basis(front,up) {
  const f=tangent(front,up);
  if(f.lengthSq()<.001) f.copy(forward(up));
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(f,up.clone().cross(f),up));
}
// A shortest-arc point. Unlike lerp + normalize, packets move at constant speed.
export function arc(a,b,u) {
  const angle=Math.acos(clamp(a.dot(b),-1,1));
  if(angle<1e-7) return a.clone();
  const dir=tangent(b,a);
  if (dir.lengthSq()<.5) dir.copy(forward(a));
  return a.clone().multiplyScalar(Math.cos(angle*u)).addScaledVector(dir,Math.sin(angle*u)).normalize();
}
export function faceAt(p) {
  const x=Math.abs(p.x),y=Math.abs(p.y),z=Math.abs(p.z);
  if(z>=x&&z>=y) return p.z>=0?0:5;
  if(x>=y) return p.x>0?1:3;
  return p.y<0?2:4;
}
export function direction(f,u,v) {
  return axes[f].clone().addScaledVector(across[f],Math.tan((u-.5)*PI/2))
    .addScaledVector(vertical[f],Math.tan((v-.5)*PI/2)).normalize();
}
export function cellAt(n) {
  const f=faceAt(n),d=n.dot(axes[f]);
  const at=a=>clamp(Math.floor(SIDE*(.5+Math.atan2(n.dot(a),d)*2/PI)),0,SIDE-1);
  return f*AREA+at(across[f])+SIDE*at(vertical[f]);
}
export function cellDir(i) {
  return direction(Math.floor(i/AREA),(i%SIDE+.5)/SIDE,(Math.floor(i/SIDE)%SIDE+.5)/SIDE);
}
export function plotAt(i) {
  return 12*Math.floor(i/AREA)+4*Math.floor((Math.floor(i/SIDE)%SIDE)*3/SIDE)+Math.floor((i%SIDE)*4/SIDE);
}
export function plotCenter(k) {
  return direction(Math.floor(k/12),((k%4)+.5)/4,(Math.floor(k%12/4)+.5)/3);
}
let seed=7719;
function rand() {seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}

// Sparse bins in world space also work at chart boundaries and both poles.
function index3d(metres) {
  const table=new Map(), scale=R/metres, none=[];
  const key=(x,y,z)=>x+y*128+z*16384;
  return {
    add(o,r) {
      const {x,y,z}=o.n;
      const dx=x*scale,dy=y*scale,dz=z*scale,w=r/metres;
      for(let k=Math.floor(dz-w);k<=dz+w;k++)
        for(let j=Math.floor(dy-w);j<=dy+w;j++)
          for(let i=Math.floor(dx-w);i<=dx+w;i++) {
            const addr=key(i,j,k);
            if(!table.has(addr)) table.set(addr,[]);
            table.get(addr).push(o);
          }
    },
    get(n) {return table.get(key(Math.floor(n.x*scale),Math.floor(n.y*scale),Math.floor(n.z*scale)))||none;}
  };
}
const basins=index3d(22);
function crater(n,span,depth) {
  basins.add({n,inv:R*R/(span*span),depth},span*1.7);
}
crater(landing(-22,17),12,2.6);
crater(landing(21,-34),17,3.6);
for(let i=0;i<72;i++) {
  const c=plotCenter(i), f=forward(c), r=f.clone().cross(c);
  for(let k=0;k<3;k++) {
    const off=offset(offset(c,f,rand()*76-38),r,rand()*80-40);
    const radius=k===0?16+rand()*19:4+rand()*10;
    if(off.z<.975 && Math.abs(off.dot(axes[Math.floor(i/12)]))<.99) crater(off,radius,(.12+rand()*.14)*radius);
  }
}
// Fine rolling slopes over broad volcanic forms. Fade at all six relay sites.
export function height(n) {
  const {x,y,z}=n;
  const delta=1-Math.max(Math.abs(x),Math.abs(y),Math.abs(z));
  const a=clamp((delta-.0009)*245,0,1);
  const micro=.043*Math.sin(113*x-39*y)*Math.cos(109*y+21*z);
  if(a===0) return micro;
  let h=4.5*Math.sin(11*x+2*y)*Math.cos(10*y+z)*Math.sin(7*z+4*x)
    +1.68*Math.cos(22*y+15*x)*Math.cos(17*z-4*y)
    +.47*Math.sin(47*x+18*z)*Math.sin(44*y-13*z)
    +.17*Math.sin(85*x-32*z)*Math.cos(64*y+29*z);
  const local=basins.get(n);
  for(let i=0;i<local.length;i++) {
    const b=local[i],t2=n.distanceToSquared(b.n)*b.inv;
    if(t2>2.56) continue;
    const t=Math.sqrt(t2),floor=clamp((1-t)*1.64,0,1);
    h+=b.depth*(.49*Math.exp(-((t-1)**2)/.055)-.76*floor*floor*(3-2*floor));
  }
  return micro+h*a*a*(3-2*a);
}
export function ground(n,h=0) {return n.clone().multiplyScalar(R+height(n)+h);}
export function slope(n,span=.32) {
  const f=forward(n),l=n.clone().cross(f);
  const along=a=>ground(offset(n,a,span)).sub(ground(offset(n,a,-span)));
  return along(f).cross(along(l)).normalize();
}

export const sites=[],blocks=[],cores=[],rocks=[],depots=[],pads=[];
const collision=index3d(12);
export const nearby=n=>collision.get(n);
export const clearPoint=(n,r=.47)=>nearby(n).every(b=>n.distanceToSquared(b.n)>((b.radius+r)/R)**2);
function block(n,radius,tall) {
  const item={n,radius,tall};
  blocks.push(item);
  collision.add(item,radius+7);
}
function site(mesh,n,f,r=0,h=0,scale=1,z=0) {
  let t=tangent(f,n);
  if(t.lengthSq()<.5) t=forward(n);
  sites.push({mesh,n,f:t,scale,z});
  if(r) block(n,r,h);
  if(mesh==='gate') {
    const cross=t.clone().cross(n);
    for(const s of [-1,1]) block(offset(n,cross,s*scale*6.1),1.14*scale,5.5*scale);
  }
}
function local(n,f,x,y) {return offset(offset(n,f,x),f.clone().cross(n).normalize(),y);}
for(let i=0;i<6;i++) {
  const n=axes[i],f=forward(n),at=(x,y)=>local(n,f,x,y);
  const relay=i?at(10.1,-4.8):home,launch=i?at(11.3,1.42):pad;
  depots.push(relay);
  pads.push(launch);
  site('hub',relay,n,3.13,9.5);
  site('pad',launch,n,1.75,3);
  for(let j=0;j<5;j++) {
    site('array',at(5+j*4.6,-12.5-j*.65),at(-12,27),.69,3,.91);
    for(const s of [-1,1]) site('light',at(2.6+j*1.51,-.15*j+s*2.6),n,.15,.75,.78);
  }
  site('gate',at(23.1,15.3),n,0,0,.96);
  site('tower',at(-18,-9),n,1.86,8.47);
}
for (let i=0;i<72;i++) {
  const n=plotCenter(i),f=forward(n).applyAxisAngle(n,rand()*PI*2),at=(x,y)=>local(n,f,x,y);
  // A different silhouette on each route. Tall structures form visible landmarks.
  const style=(i+Math.floor(i/12))%6;
  if (style===0||style===3) {
    site('tower',at(9,0),n,1.9,8.7,style===0?1.13:.84);
    for(let j=-1;j<=1;j++) site('array',at(17,4.45*j),n,.73,3);
  } else if (style===1||style===4) {
    site('gate',at(-12,0),f,0,0,style===1?1:.8);
    site('gate',at(12,0),f,0,0,style===1?.8:1);
    for(const s of [-1,1]) site('light',at(0,s*3.85),f,.17,.93);
  } else {
    for(let j=0;j<5;j++) site('array',at(4.76*(j-2),9+.25*j),at(0,-20),.74,3.42);
    site('beacon',at(-7,-8),n,.87,3);
  }
  cores.push(at(1+rand()*4,rand()*3-1.5));
}
// Basalt outcrops leave open corridors around the depots, routes and puzzle pieces.
for(let i=0;i<620;i++) {
  const c=V(rand()-.5,rand()-.5,rand()-.5).normalize();
  if(Math.max(Math.abs(c.x),Math.abs(c.y),Math.abs(c.z))>.997||
      !clearPoint(c,6.9)||cores.some(b=>b.distanceToSquared(c)<(9/R)**2)) continue;
  const f=forward(c), r=f.clone().cross(c);
  const sizeFactor=.58+rand()*1.35;
  for(let j=0;j<5;j++) {
    const n=offset(offset(c,f,rand()*4.8-2.4),r,rand()*4.8-2.4);
    const size=(.28+rand()*.95)*sizeFactor,tall=size*(.62+rand()*1.53);
    rocks.push({n,size,tall,yaw:rand()*6,color:rand()});
    block(n,size*.8,tall);
  }
}
