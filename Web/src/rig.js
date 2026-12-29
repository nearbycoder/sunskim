import * as T from 'three';
import { V, PI, ground, basis, offset, clamp, ease } from './world.js';

const deg=PI/180;
export function group(parent,x=0,y=0,z=0) {
  const o=new T.Group();
  o.position.set(x,-y,z);
  parent.add(o);
  return o;
}
export function socket(o,n,f,z=0,normal=n) {
  o.position.copy(ground(n,z));
  o.quaternion.copy(basis(f,normal));
}
export function model(parent,geo,mat,x=0,y=0,z=0) {
  const o=new T.Mesh(geo,mat);
  o.position.set(x,-y,z);
  o.castShadow=o.receiveShadow=!mat.isMeshBasicMaterial;
  parent.add(o);
  return o;
}
export function tint(color,lit=true) {
  return lit?new T.MeshPhongMaterial({color,shininess:30}):new T.MeshBasicMaterial({color});
}
function joint(parent,mesh,key,x,y,z) {
  const pivot=group(parent,x,y,z);
  mesh(key,pivot,-x,-y,-z);
  pivot.rotation.order='ZYX';
  return pivot;
}

export class Vehicle {
  constructor(parent,mesh,id) {
    this.root=group(parent);
    this.chassis=group(this.root);
    this.discs=[];
    this.wheels=[];
    this.id=id;
    mesh(id===1?'buggy':'hover',this.chassis);
    for (const side of [-1,1]) {
      if (id===1) {
        for (const x of [.57,-.75]) {
          const wheel=mesh('wheel',this.chassis,x,side*.76,.34);
          wheel.rotation.order='ZYX';
          this.wheels.push({wheel,side,front:x>0});
        }
        this.discs.push(mesh('brush',this.chassis,1.4,.525*side,.1));
      } else this.discs.push(mesh('fan',this.chassis,-.04,1.46*side,.82));
    }
    this.normal=V();
    this.spin=0;
    this.rise=0;
  }
  update(s,dt,t) {
    const wing=this.id===2;
    const {up:n,front:f}=s;
    const r=s.right, x=wing?1.52:.74,y=wing?1.91:.77;
    const probes=[];
    for (const a of [1,-1]) for (const b of [-1,1]) {
      probes.push(ground(offset(offset(n,f,a*x),r,b*y)));
    }
    const [fl,fr,rl,rr]=probes;
    const along=fl.clone().add(fr).sub(rl).sub(rr);
    const left=fl.clone().add(rl).sub(fr).sub(rr);
    const normal=along.cross(left).normalize().lerp(n,clamp(s.lift/1.2+(wing?.32:0),0,1)).normalize();
    const reset=this.warp!==s.id || this.normal.dot(n)<.87;
    this.warp=s.id;
    this.normal.lerp(normal,reset?1:ease(18,dt)).normalize();
    const origin=ground(n);
    const delta=probes.map(p=>p.sub(origin).dot(this.normal));
    let rise=wing?Math.max(.12,Math.max(...delta)+.14):.14*delta.reduce((a,b)=>a+b)+.44*Math.max(...delta);
    rise+=(wing?.14:0)*clamp(s.lift,0,1);
    this.rise+=(rise-this.rise)*(reset?1:ease(18,dt));
    socket(this.root,n,f,this.rise+s.lift,this.normal);
    this.chassis.rotation.x=wing?s.lean*.12:0;
    this.chassis.position.z=wing?.065+.06*Math.sin(t*2.5):-s.kick*.04;
    this.spin+=s.velocity.dot(f)*dt/.34;
    for (const {wheel,side,front} of this.wheels) {
      wheel.rotation.z=(side<0?PI:0)-(front?s.lean*.255:0);
      wheel.rotation.y=this.spin*side;
    }
    this.discs.forEach((o,i)=>o.rotation.z+=(i===0?-1:1)*dt*(wing?21:s.working?19:2));
  }
}

export class Rig {
  constructor(scene,camera,mesh) {
    this.camera=camera;
    const root=this.pilot=group(scene);
    this.chest=joint(root,mesh,'body',0,0,.57);
    this.helmet=joint(root,mesh,'helmet',0,0,1.34);
    this.legL=joint(root,mesh,'legL',0,-.13,.57);
    this.legR=joint(root,mesh,'legR',0,.13,.57);
    this.armL=joint(root,mesh,'armL',0,-.28,.91);
    this.armR=joint(root,mesh,'armR',0,.28,.91);
    this.grip=group(this.armR,.36,.25,-.11);
    this.grip.rotation.y=11*deg;
    this.hand=group(camera);
    this.hand.quaternion.copy(basis(V(0,0,-1),V(0,1,0)));
    this.mount=group(this.hand);
    mesh('glove',this.mount);
    this.mount.traverse(o=>{o.castShadow=o.receiveShadow=false;});
    this.armament=[0,1,2,3].map(i=>{
      const tool=group(this.grip);
      mesh('tool'+i,tool);
      const spin=joint(tool,mesh,'tool'+i+'spin',[.54,.62,.22,.48][i],0,.07);
      const tip=group(tool,[.63,.77,.62,.73][i],0,.07);
      return {tool,spin,tip};
    });
    this.fleet=[null,new Vehicle(scene,mesh,1),new Vehicle(scene,mesh,2)];
    this.activity=this.rotation=0;
    this.tip=V();
  }
  update(s,dt,t,motion) {
    const first=!s.vehicle && s.view===1;
    this.activity+=((s.working?1:0)-this.activity)*ease(17,dt);
    this.rotation+=dt*(this.activity*28+1.6);
    this.pilot.visible=!first&&!s.vehicle;
    this.hand.visible=first;
    for (let i=1;i<=2;i++) {
      const v=this.fleet[i];
      v.root.visible=s.vehicle===i;
      if (v.root.visible) {
        v.update(s,dt,t);
        v.root.updateWorldMatrix(true,false);
        this.tip.set(i===1?1.55:2.1,0,.28).applyMatrix4(v.root.matrixWorld);
      }
    }
    if (s.vehicle) return;
    const run=Math.min(1.18,s.velocity.length()/4.8);
    const stride=s.travel*4.33, walk=Math.sin(stride)*run;
    const air=clamp(s.lift*5,0,1),rest=Math.sin(t*2.2)*.007*motion;
    const current=this.armament[s.tool];
    for (const kit of this.armament) kit.tool.visible=kit===current;
    const parent=first?this.mount:this.grip;
    if (current.tool.parent!==parent) {
      parent.add(current.tool);
      current.tool.traverse(o=>{o.castShadow=o.receiveShadow=!first;});
    }
    if (first) {
      const ratio=Math.tan(this.camera.fov*deg*.5);
      const safe=Math.min(.275,ratio*this.camera.aspect*.53);
      this.hand.position.set(safe-.028*this.activity+motion*.009*walk,-.44*ratio+rest+.012*Math.cos(2*stride)*motion*run,-.36-this.activity*.025);
      this.hand.scale.setScalar(clamp(this.camera.aspect*.93,.54,1));
      this.mount.rotation.set(-.08,.09+.069*this.activity,.14+.018*this.activity*Math.sin(17*t));
    } else {
      const bob=Math.abs(walk)*.05;
      socket(this.pilot,s.up,s.front,s.lift+rest+bob);
      this.chest.rotation.set(s.lean*.045,.063+.062*run,walk*.033);
      this.helmet.rotation.set(s.lean*.044,-s.pitch*.46+rest,.02*Math.sin(t));
      this.legL.rotation.set(.14*air,-.59*walk-.42*air,0);
      this.legR.rotation.set(-.14*air,.59*walk+.4*air,0);
      this.armL.rotation.set(.34*air,.44*walk-.43*air,-rest*2);
      this.armR.rotation.set(-.049,.108-s.pitch*.33-.06*walk-.053*this.activity*Math.sin(t*18),this.activity*.145);
    }
    if (s.tool===0) current.spin.rotation.y=this.rotation;
    else current.spin.rotation.x=this.rotation;
    current.tip.getWorldPosition(this.tip);
  }
}
