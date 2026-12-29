import * as T from 'three';
import { V, PI, R, ground, clamp } from './world.js';
import { model, tint } from './rig.js';

function band(scene,steps,color,opacity) {
  const attr=new T.BufferAttribute(new Float32Array((steps+1)*2*3),3).setUsage(T.DynamicDrawUsage);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',attr);
  const tri=[];
  for (let j=0;j<steps;j++) {
    const a=j*2;
    tri.push(a,a+1,a+2,a+1,a+3,a+2);
  }
  geo.setIndex(tri);
  const mat=new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
  const mesh=model(scene,geo,mat);
  mesh.frustumCulled=false;
  return (n,f,radius,width,alpha=opacity)=>{
    mesh.visible=alpha>0;
    if (!mesh.visible) return;
    mat.opacity=alpha;
    const u=f.clone().projectOnPlane(n).normalize(), v=n.clone().cross(u);
    for (let j=0;j<=steps;j++) {
      const a=2*PI*j/steps;
      const dir=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
      for (const i of [0,1]) {
        const theta=(radius+width*(i-.5))/R;
        const p=ground(n.clone().multiplyScalar(Math.cos(theta)).addScaledVector(dir,Math.sin(theta)),.042);
        attr.setXYZ(j*2+i,p.x,p.y,p.z);
      }
    }
    attr.needsUpdate=true;
  };
}

export class Effects {
  constructor(scene) {
    this.ring=band(scene,64,0x75ffde,.85);
    this.scan=band(scene,112,0x52ffd1,.76);
    const tube=new T.CylinderGeometry(1,1,1,10);
    const beam=tint(0x95ffe2,false);
    beam.transparent=true;
    beam.depthWrite=false;
    this.ray=model(scene,tube,beam);
    const gem=new T.OctahedronGeometry(1);
    const sparkle=this.sparkle=new T.InstancedMesh(gem,tint(0xffffff,false),96);
    sparkle.frustumCulled=false;
    for (let i=0;i<96;i++) sparkle.setColorAt(i,new T.Color([0xe4fff0,0x63ffda,0xffd87e,0xfff3a6][i%4]));
    scene.add(sparkle);
    this.last=0;
    this.hot=0;
    this.temp=new T.Object3D();
  }
  update(s,tip,dt,t) {
    const n=s.target;
    const clean=s.surface.remaining;
    this.hot=this.last>clean?1:Math.max(0,this.hot-dt*4.2);
    this.last=clean;
    this.ring(n,s.front,s.radius,s.working?.036:.021,s.done||s.full||s.flight?0:s.working?.93:.68);
    const age=s.scanTime>0?s.scanAge:3;
    this.scan(s.up,s.front,age*32,.16,clamp(1-age/1.7,0,.78));
    this.ray.visible=s.working && !s.vehicle && [2,3,5,7].includes(s.tool);
    const p=ground(n,.095);
    if (this.ray.visible) {
      const d=p.clone().sub(tip), width=s.tool===3||s.tool===7?.041:.013;
      this.ray.position.copy(tip).lerp(p,.5);
      this.ray.scale.set(width,d.length(),width);
      this.ray.quaternion.setFromUnitVectors(V(0,1),d.normalize());
      this.ray.material.opacity=s.tool===3?.85:.31;
      this.ray.material.color.set(s.tool===3?0xffcb4c:0x72ffe3);
    }
    const sparks=this.sparkle;
    sparks.visible=s.working;
    if (!s.working) return;
    const dest=s.vehicle?p.clone().addScaledVector(n,.8):tip;
    const right=s.right;
    const count=Math.floor((10+this.hot*35)*(s.vehicle?1.86:1));
    sparks.count=count;
    const o=this.temp;
    for (let i=0;i<count;i++) {
      const a=i*2.399963+t*1.67;
      const f=(t*(1.78+(i%9)*.105)+i*.38197)%1;
      const span=s.radius*(.42+.58*((i*.729)%1));
      o.position.copy(p).addScaledVector(right,Math.cos(a)*span).addScaledVector(s.front,Math.sin(a)*span);
      o.position.lerp(dest,f*f).addScaledVector(n,Math.sin(PI*f)*(.32+.35*(i%4)/3));
      const k=(.018+.011*(i%3))*Math.sin(PI*f)*(.6+.5*this.hot);
      o.scale.set(k,k,k*1.96);
      o.rotation.set(a,3*f,a*1.9);
      o.updateMatrix();
      sparks.setMatrixAt(i,o.matrix);
    }
    sparks.instanceMatrix.needsUpdate=true;
  }
}
