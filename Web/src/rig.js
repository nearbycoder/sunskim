import * as T from 'three';
import fleet from '../../Art/Fleet/RigV2.json';
import explorer from '../../Art/Explorer/RigV2.json';
export const chassis=[null,...fleet.vehicles];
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
    const spec=this.spec=chassis[id];
    mesh(spec.key,this.chassis);
    const wheels=spec.wheels;
    if(wheels) for(const [x,y,z] of wheels.mounts) {
      const wheel=mesh(wheels.key,this.chassis,x/100,y/100,z/100);
      wheel.scale.setScalar(wheels.scale);
      wheel.rotation.order='ZYX';
      this.wheels.push({wheel,side:y<0?-1:1,front:x>0});
    }
    const spinning=spec.discs||spec.rotors;
    spinning.mounts.forEach(([x,y,z],i)=>{
      const o=mesh(spinning.key,this.chassis,x/100,y/100,z/100);
      o.scale.setScalar(spinning.scale);
      this.discs.push({o,sign:-spinning.spinSign[i]});
    });
    this.normal=V();
    this.spin=0;
    this.rise=0;
  }
  update(s,dt,t) {
    const wing=this.spec.mode==='hover';
    const {up:n,front:f}=s;
    const r=s.right,x=this.spec.probeXYCm[0]/100,y=this.spec.probeXYCm[1]/100;
    const probes=[];
    for (const a of [1,-1]) for (const b of [-1,1]) {
      probes.push(ground(offset(offset(n,f,a*x),r,b*y)));
    }
    const [fl,fr,rl,rr]=probes;
    const along=fl.clone().add(fr).sub(rl).sub(rr);
    const left=fl.clone().add(rl).sub(fr).sub(rr);
    const normal=along.cross(left).normalize().lerp(n,clamp((s.lift-s.floor)/1.2+(wing?.32:0),0,1)).normalize();
    const reset=this.warp!==s.id || this.normal.dot(n)<.87;
    this.warp=s.id;
    this.normal.lerp(normal,reset?1:ease(18,dt)).normalize();
    const origin=ground(n);
    const delta=probes.map(p=>p.sub(origin).dot(this.normal));
    let rise=wing?Math.max(.12,Math.max(...delta)+.14):.14*delta.reduce((a,b)=>a+b)+.44*Math.max(...delta);
    rise+=(wing?.14:0)*clamp(s.lift,0,1);
    this.rise+=(rise-this.rise)*(reset?1:ease(18,dt));
    socket(this.root,n,f,this.rise+s.lift,this.normal);
    this.chassis.rotation.x=s.lean*this.spec.bankRad;
    this.chassis.position.z=wing?.065+.06*Math.sin(t*2.5):-s.kick*.04;
    this.spin+=s.velocity.dot(f)*dt/(this.spec.wheels?.spinRadiusCm/100||1);
    for (const {wheel,side,front} of this.wheels) {
      wheel.rotation.z=(side<0?PI:0)-(front?s.lean*this.spec.steerRad:0);
      wheel.rotation.y=this.spin*side;
    }
    const rpm=wing?s.velocity.lengthSq()>.01||s.working?21:3:s.working?19:1.4;
    for(const {o,sign} of this.discs) o.rotation.z+=sign*dt*rpm;
  }
}

export class Rig {
  constructor(scene,camera,make) {
    this.camera=camera;
    this.palette=make.finish;
    this.parts=[];
    this.paint=0;
    const mesh=(...args)=>{
      const item=make(...args);
      this.parts.push(item);
      return item;
    };
    const root=this.pilot=group(scene);
    const {pivots,gripRelativeToArmRPivot:grip}=explorer.character;
    for(const [key,p] of Object.entries(pivots)) this[key==='body'?'chest':key]=joint(root,mesh,key,...p.map(x=>x/100));
    this.grip=group(this.armR,...grip.map(x=>x/100));
    this.grip.rotation.set(-deg,11*deg,0,'ZYX');
    this.hand=group(camera||new T.Group());
    this.hand.quaternion.copy(basis(V(0,0,-1),V(0,1,0)));
    this.mount=group(this.hand);
    if(camera) mesh('glove',this.mount);
    this.mount.traverse(o=>{o.castShadow=o.receiveShadow=false;});
    this.armament=explorer.tools.map(({index:i,pivot,axis,tip})=>{
      const tool=group(this.grip);
      mesh('tool'+i,tool);
      const spin=joint(tool,mesh,'tool'+i+'spin',...pivot.map(x=>x/100));
      return {tool,spin,tip:group(tool,...tip.map(x=>x/100)),axis:axis==='+Y'?'y':'x'};
    });
    this.fleet=chassis.map((spec,i)=>i?new Vehicle(scene,mesh,i):null);
    this.activity=this.rotation=0;
    this.tip=V();
  }
  update(s,dt,t,motion) {
    const paint=s.paint||0;
    if(paint!==this.paint) {
      const material=this.palette(paint);
      for(const part of this.parts) part.material=material;
      this.paint=paint;
    }
    const first=!!this.camera&&!s.vehicle&&s.view===1&&!s.flight;
    this.activity+=((s.working?1:0)-this.activity)*ease(17,dt);
    this.rotation+=dt*(this.activity*28+1.6);
    this.pilot.visible=!first&&!s.vehicle;
    this.hand.visible=first;
    for (let i=1;i<this.fleet.length;i++) {
      const v=this.fleet[i];
      v.root.visible=s.vehicle===i;
      if (v.root.visible) {
        v.update(s,dt,t);
        v.root.updateWorldMatrix(true,false);
        this.tip.set(v.spec.contactCm[0]/100,0,.28).applyMatrix4(v.root.matrixWorld);
      }
    }
    if (s.vehicle) return;
    const run=Math.min(1.18,s.velocity.length()/4.8);
    const stride=s.travel*3.29, walk=Math.sin(stride)*run;
    const air=clamp((s.lift-s.floor)*5,0,1),rest=Math.sin(t*2.2)*.007*motion;
    const current=this.armament[s.tool];
    for (const kit of this.armament) kit.tool.visible=kit===current;
    const parent=first?this.mount:this.grip;
    if (current.tool.parent!==parent) {
      parent.add(current.tool);
      current.tool.traverse(o=>{o.castShadow=o.receiveShadow=!first;});
    }
    if (first) {
      const ratio=Math.tan(this.camera.fov*deg*.5);
      const safe=Math.min(.207,ratio*this.camera.aspect*.465);
      this.hand.position.set(safe-.014*this.activity+motion*.006*walk,-.325*ratio+rest+.007*Math.cos(2*stride)*motion*run,-.37-this.activity*.017);
      this.hand.scale.setScalar(clamp(this.camera.aspect*.95,.48,1));
      this.mount.rotation.set(-5*deg,7*deg+.051*this.activity,7.6*deg+.012*this.activity*Math.sin(16*t),'ZYX');
    } else {
      const bob=(Math.abs(walk)*.022+rest)*motion;
      socket(this.pilot,s.up,s.front,s.lift+bob);
      this.chest.rotation.set(s.lean*.035,.019+.043*run,walk*.039);
      this.helmet.rotation.set(s.lean*.029,-s.pitch*.53+rest,.014*Math.sin(t));
      this.legL.rotation.set(.08*air,-.36*walk-.44*air,0);
      this.legR.rotation.set(-.08*air,.36*walk+.33*air,0);
      const swing=Math.cos(stride)*run*(1-air);
      this.legL.position.z=.94-bob+.048*Math.max(0,swing);
      this.legR.position.z=.94-bob+.048*Math.max(0,-swing);
      this.armL.rotation.set(.21*air,.3*walk-.36*air,-rest*2);
      this.armR.rotation.set(.0349,Math.min(28*deg,.047-s.pitch*.25-.035*walk-.043*this.activity*Math.sin(t*14)),this.activity*.112*Math.sin(t*7));
    }
    current.spin.rotation[current.axis]=this.rotation*(current.axis==='y'?1:-1);
    current.tip.getWorldPosition(this.tip);
  }
}
