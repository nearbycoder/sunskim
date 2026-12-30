import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {V,R,basis,offset,forward,ground,slope,tangent,ease,clamp} from './world.js';
import {group,model,socket,tint} from './rig.js';
import {beltPath} from './freight.js';
import {droneRange} from '../../Campaign/rules.js';

const up=V(0,0,1),stainless=0xb9c9ca,carbon=0x192631,rust=0xfb5924,ceramic=0xf3ede0,led=0x6bffdb;
const finish=new T.MeshPhongMaterial({vertexColors:true,shininess:65,specular:0x525969});

// One draw per assembly. Static rails, fasteners, safety bands and optics
// share the same vertex paint, with separate transforms on moving parts.
function bake(build) {
  const parts=[];
  function add(geo,color,x,y,z,q) {
    const g=geo.index?geo.toNonIndexed():geo;
    if(q) g.applyQuaternion(q);
    g.translate(x,y,z);
    g.deleteAttribute('uv');
    const a=new Float32Array(g.attributes.position.count*3),rgb=new T.Color(color);
    for(let i=0;i<a.length;i+=3) rgb.toArray(a,i);
    g.setAttribute('color',new T.BufferAttribute(a,3));
    parts.push(g);
  }
  const disc=(c,x,y,z,r0,r1,h,k=20)=>add(new T.CylinderGeometry(r1,r0,h,k).rotateX(Math.PI/2),c,x,y,z);
  const box=(c,x,y,z,l,w,h,yaw=0)=>add(new T.BoxGeometry(l,w,h).rotateZ(yaw),c,x,y,z);
  const bar=(c,a,b,r)=>{
    const m=a.clone().lerp(b,.5),d=b.clone().sub(a);
    add(new T.CylinderGeometry(r,r,d.length(),7),c,m.x,m.y,m.z,new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
  };
  const hoop=(c,x,y,z,r,width,tilt=0)=>add(new T.TorusGeometry(r,width,6,38).rotateX(tilt),c,x,y,z);
  build({add,disc,box,bar,hoop});
  const g=mergeGeometries(parts);
  for(const p of parts) p.dispose();
  return g;
}
const scout=bake(({disc,box,bar,hoop})=>{
  disc(carbon,0,0,.01,.159,.204,.16,8);
  disc(ceramic,0,0,.111,.203,.146,.07,8);
  disc(rust,0,0,.151,.11,.106,.021);
  box(stainless,.113,0,-.06,.14,.26,.111);
  box(carbon,.193,0,-.066,.052,.224,.092);
  for(const a of [-1,1]) {
    box(led,.221,a*.054,-.066,.005,.061,.038);
    bar(carbon,V(0,a*.132,0),V(0,a*.4,.077),.052);
    hoop(ceramic,0,a*.366,.065,.169,.034);
    hoop(carbon,0,a*.366,.039,.17,.017);
    disc(stainless,0,a*.366,.046,.035,.051,.064);
    for(let j=0;j<5;j++) {
      const p=2*Math.PI*j/5;
      box(carbon,.081*Math.cos(p),a*.366+.081*Math.sin(p),.052,.123,.034,.019,p);
    }
    box(rust,-.153,a*.116,.023,.149,.055,.063);
    box(stainless,-.215,a*.116,.112,.031,.02,.15);
  }
  disc(carbon,0,0,-.125,.122,.092,.081);
  hoop(led,0,0,-.166,.095,.015);
});
const structure=bake(({disc,box,bar,hoop})=>{
  disc(carbon,0,0,-.45,1.72,1.72,1.34,28);
  disc(ceramic,0,0,.265,1.76,1.7,.18,28);
  disc(stainless,0,0,.51,1.49,1.39,.34);
  disc(carbon,0,0,.875,1.37,.94,.41);
  disc(ceramic,0,0,1.54,.88,.81,.94,14);
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/6,x=Math.cos(a),y=Math.sin(a);
    bar(stainless,V(1.43*x,1.43*y,.47),V(.89*x,.89*y,1.8),.077);
    box(i%3?carbon:rust,x*1.52,y*1.52,.49,.267,.165,.299,a);
    if(i%3===0) {
      bar(carbon,V(.77*x,.77*y,2.14),V(.315*x,.315*y,5.8),.086);
      bar(stainless,V(.65*x,.65*y,3.16),V(.35*y,-.35*x,5.03),.044);
    }
    box(carbon,x*.864,y*.864,1.54,.11,.245,.52,a);
  }
  for(const [z,r,h,c] of [[2.03,.974,.19,carbon],[2.21,.997,.13,rust],[2.39,.912,.18,ceramic],
    [2.64,.71,.38,stainless],[3.88,.27,2.45,carbon],[4.97,.39,.15,rust],[5.19,.38,.22,ceramic],
    [5.52,.32,.54,stainless],[5.93,.58,.32,carbon],[6.13,.56,.11,led],[6.24,.59,.11,ceramic]]) disc(c,0,0,z,r,r,h);
  hoop(stainless,0,0,2.64,1.01,.034);
  hoop(stainless,0,0,2.96,1.01,.034);
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4,x=Math.cos(a),y=Math.sin(a);
    bar(stainless,V(1.01*x,1.01*y,2.29),V(1.01*x,1.01*y,2.99),.025);
  }
});
const instrument=bake(({disc,box,bar,hoop})=>{
  disc(carbon,0,0,-.67,.34,.31,.96);
  disc(stainless,0,0,-.24,.33,.51,.29);
  disc(led,0,0,0,.39,.39,.28,12);
  for(let i=0;i<3;i++) {
    const tilt=.46+i*.75,r=1.12+.34*i;
    hoop([rust,stainless,ceramic][i],0,0,0,r,.055,tilt);
    hoop(carbon,0,0,.063,r,.025,tilt);
    for(let j=0;j<6;j++) {
      const a=j*Math.PI/3;
      const p=V(r*Math.cos(a),r*Math.sin(a)*Math.cos(tilt),r*Math.sin(a)*Math.sin(tilt));
      box(j%2?carbon:rust,p.x,p.y,p.z,.155,.155,.164,a);
      if(i===0) bar(stainless,V(0,0,0),p,.021);
    }
  }
});
export {finish as towerFinish};
export function tower(parent,index,material) {
  model(parent,structure,material);
  const unit=model(parent,instrument,material,0,0,7.33);
  unit.rotation.x=.14*Math.sin(index);
  return unit;
}
// The sun core is a hot ceramic stack held between two induction rings.
// Only the inner collector rotates. One fixed assembly and two moving meshes.
const coreFrame=bake(({disc,box,bar,hoop})=>{
  for(const [z,r,h,c] of [[-.14,.57,.42,carbon],[.09,.59,.12,ceramic],[.19,.51,.1,rust],
    [.28,.44,.11,carbon],[.36,.40,.045,stainless],[.41,.34,.05,led],[.47,.36,.07,carbon],
    [1.22,.345,.07,carbon],[1.28,.41,.08,ceramic],[1.35,.35,.06,rust],[1.40,.27,.06,carbon]]) {
    disc(c,0,0,z,r,r,h,20);
  }
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/6,x=Math.cos(a),y=Math.sin(a);
    box(i%3?stainless:rust,.53*x,.53*y,.168,.099,.127,.104,a);
    disc(carbon,.55*x,.55*y,.234,.022,.022,.033,6);
    if(i%3) continue;
    bar(stainless,V(.50*x,.50*y,.22),V(.39*x,.39*y,.57),.046);
    bar(carbon,V(.39*x,.39*y,.56),V(.39*x,.39*y,1.19),.049);
    box(stainless,.427*x,.427*y,.85,.041,.048,.48,a);
    box(rust,.397*x,.397*y,1.15,.116,.129,.11,a);
    bar(stainless,V(.39*x,.39*y,1.17),V(.32*x,.32*y,1.32),.036);
  }
  hoop(carbon,0,0,.55,.394,.025);
  hoop(stainless,0,0,1.118,.394,.024);
});
const collector=bake(({disc,box,bar,hoop})=>{
  disc(carbon,0,0,.036,.308,.275,.068);
  disc(carbon,0,0,.66,.252,.305,.072);
  for(let i=0;i<6;i++) {
    const a=i*Math.PI/3;
    const x=Math.cos(a),y=Math.sin(a);
    bar(rust,V(.29*x,.29*y,.035),V(.24*x,.24*y,.19),.027);
    bar(rust,V(.24*x,.24*y,.52),V(.29*x,.29*y,.673),.027);
    box(carbon,.22*x,.22*y,.356,.068,.047,.47,a);
    box(stainless,.26*x,.26*y,.356,.022,.023,.28,a);
    hoop(i===0||i===5?stainless:carbon,0,0,.13+i*.089,.246,.012);
  }
});
const hot=new T.MeshBasicMaterial({color:0xffcb49});
const filament=new T.CylinderGeometry(.197,.198,.61,18).rotateX(Math.PI/2);
const signal=new T.CylinderGeometry(.146,.209,.109,18).rotateX(Math.PI/2);
export function sunCore(root) {
  model(root,coreFrame,finish);
  const drum=model(root,collector,finish,0,0,.504);
  model(drum,filament,hot,0,0,.35);
  model(root,signal,hot,0,0,1.48);
  return drum;
}

const frame=V(),v0=V();
function axisAlong(a,b) {
  const d=b.clone().sub(a).normalize();
  const n=a.clone().add(b).projectOnPlane(d).normalize();
  return basis(d,n);
}
function matrix(a,b) {
  const q=axisAlong(a,b);
  const pos=a.clone().lerp(b,.5).addScaledVector(up.clone().applyQuaternion(q),-.8);
  return new T.Matrix4().compose(pos,q,V(a.distanceTo(b)/4,1,1));
}
function near(n,s,r) {return n.distanceToSquared(s.up)<(r/R)**2;}
export class Yard {
  constructor(scene,mesh) {
    this.scene=scene;
    this.mesh=mesh;
    this.template=mesh('belt',new T.Group());
    this.payload=[];
    this.drones=[];
    for(let i=0;i<3;i++) {
      const base=model(scene,scout,finish);
      const lens=model(base,new T.CylinderGeometry(.027,.027,.014,10).rotateZ(Math.PI/2),tint(0x88ffef,false),.222,0,-.064);
      this.drones.push({base,lens});
    }
    this.lines=[];
    this.depots=[];
    this.temp=new T.Object3D();
  }
  deck(count) {
    const deck=new T.InstancedMesh(this.template.geometry,this.template.material,count);
    deck.castShadow=deck.receiveShadow=true;
    return deck;
  }
  add(s,link) {
    const {knots,count,dir}=beltPath(s,link);
    const points=knots.map(k=>ground(k.n,k.h));
    const deck=this.deck(count);
    const joins=[];
    for(let k=0;k<count;k++) {
      deck.setMatrixAt(k,matrix(points[k],points[k+1]));
      joins.push(axisAlong(points[k],points[k+1]));
    }
    this.scene.add(deck);
    const inlet=this.mesh('hopper',this.scene);
    socket(inlet,link.n,dir.clone().negate(),0,slope(link.n,.83));
    const c=knots[Math.floor(count/2)].n;
    return {deck,inlet,points,joins,n:link.n,c,r:link.len*.55+86};
  }
  rebuild(s) {
    for(const o of this.lines) {this.scene.remove(o.inlet,o.deck);o.deck.dispose();}
    for(const d of this.depots) this.scene.remove(d.root);
    this.lines=s.lines.map(l=>this.add(s,l));
    this.depots=s.depots.slice(6).map(n=>{
      const root=this.mesh('beacon',this.scene);
      socket(root,n,forward(n),0,slope(n,.72));
      return {root,n};
    });
    this.version=s.networkVersion;
    this.source=s;
  }
  update(s,t,dt) {
    if(this.version!==s.networkVersion||this.source!==s) this.rebuild(s);
    for(const r of this.depots) r.root.visible=near(r.n,s,104);
    for(const l of this.lines) {
      l.deck.visible=near(l.c,s,l.r);
      l.inlet.visible=near(l.n,s,86);
    }
    let used=0;
    for(const p of s.packets) {
      const l=this.lines[p.at];
      if(!l||!l.deck.visible) continue;
      const link=s.lines[p.at],parts=l.joins.length;
      const train=Math.min(7,1+Math.floor(Math.log10(p.amount)));
      for(let i=0;i<train&&used<90;i++) {
        const progress=(p.meters-.83*i)/link.len*parts;
        if(progress<0) continue;
        const k=clamp(Math.floor(progress),0,parts-1);
        const o=this.payload[used]??=this.mesh('ore',this.scene);
        used++;
        o.visible=true;
        o.quaternion.copy(l.joins[k]);
        o.position.copy(l.points[k]).lerp(l.points[k+1],progress-k);
        o.position.addScaledVector(v0.copy(up).applyQuaternion(o.quaternion),.007);
      }
    }
    for(let i=used;i<this.payload.length;i++) this.payload[i].visible=false;
    this.drones.forEach(({base},i)=>{
      const show=i<s.assistants&&!s.done&&!s.flight;
      if(!show) {base.visible=false;return;}
      const side=i===2?0:i?1:-1;
      const guide=offset(offset(s.up,s.right,side*(s.vehicle?3.15:1.79)),s.front,i===2?-2.6:1.06);
      const target=s.helpers[i];
      const n=s.working&&target&&target.dot(s.up)>=Math.cos(droneRange(s.grade,s.ranks)/R)?target:guide;
      const pos=ground(n,(s.vehicle?1.84:1.32)+s.lift*.35+.105*Math.sin(t*3.05+i*2.7));
      const reset=!base.visible||this.id!==s.id||pos.distanceToSquared(base.position)>95**2;
      base.visible=true;
      base.position.lerp(pos,reset?1:ease(8.25,dt));
      const a=frame.copy(base.position).normalize();
      const f=tangent(s.front,a);
      base.quaternion.copy(basis(f,a));
      base.rotateY(s.working?.21:.08);
    });
    this.id=s.id;
  }
}
