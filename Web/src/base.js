import * as T from 'three';
import { PI, clamp, sites, pad, slope, axes, cores, rocks, forward } from './world.js';
import { group, model, socket, tint } from './rig.js';

function barrel(r1,r2,h,sides=24) {
  return new T.CylinderGeometry(r1,r2,h,sides).rotateX(PI/2);
}
const mint=tint(0x69ffdb,false), amber=tint(0xffba39,false);
const hull=tint(0xffefd4), copper=tint(0xfe5726), metal=tint(0x20334a), glass=tint(0x177787);
function tower(parent,index) {
  const diameter=1+.11*Math.sin(index);
  model(parent,barrel(1.23,1.86,1.4),metal,0,0,.04);
  model(parent,barrel(.58,1.12,3.1),hull,0,0,1.95);
  for (let j=0;j<3;j++) {
    const r=1.32-.295*j;
    model(parent,barrel(r,r,.14),j===1?copper:glass,0,0,.72+j*1.35);
  }
  model(parent,barrel(.4,.68,3.5),glass,0,0,4.65);
  model(parent,barrel(.8,.8,.37),copper,0,0,5.5);
  model(parent,barrel(.55,.55,.15),mint,0,0,5.95);
  const instrument=group(parent,0,0,6.95);
  for (let j=0;j<3;j++) {
    const ring=model(instrument,new T.TorusGeometry(diameter*(1.45+j*.27),j===1?.15:.071,9,44),[mint,hull,copper][j]);
    ring.rotation.x=.52+j*.54;
    ring.rotation.y=index*.51;
    const diode=model(ring,new T.SphereGeometry(.21,14,10),amber,diameter*(1.45+j*.27),0,0);
    diode.scale.setScalar(1.1);
  }
  model(instrument,new T.IcosahedronGeometry(.7,1),amber);
  return instrument;
}

export class Outpost {
  constructor(scene,mesh,track) {
    this.track=track;
    this.sites=sites.map(({mesh:key,n,f,scale,z},i)=>{
      const root=group(scene);
      socket(root,n,f,z,slope(n,.72));
      root.scale.setScalar(scale);
      let scope=null;
      if (key==='tower') scope=tower(root,i);
      else mesh(key,root);
      return {root,n,scope};
    });
    const stone=new T.DodecahedronGeometry(1,0);
    const mat=new T.MeshPhongMaterial({flatShading:true,shininess:4,specular:0x291f30});
    const rockMesh=new T.InstancedMesh(stone,mat,rocks.length);
    const temp=new T.Object3D();
    rocks.forEach(({n,size,tall,yaw,color},i)=>{
      socket(temp,n,forward(n),tall*.17);
      temp.rotateZ(yaw);
      temp.rotateY(.14*Math.sin(i*33));
      temp.scale.set(size,size*.85,tall*.92);
      temp.updateMatrix();
      rockMesh.setMatrixAt(i,temp.matrix);
      rockMesh.setColorAt(i,new T.Color(0x524064).lerp(new T.Color(0xba91aa),color));
    });
    rockMesh.receiveShadow=rockMesh.castShadow=true;
    scene.add(rockMesh);
    this.cores=cores.map(n=>{
      const root=group(scene);
      socket(root,n,forward(n));
      model(root,barrel(.33,.52,.36,8),metal,0,0,.08);
      model(root,barrel(.34,.34,.09,8),mint,0,0,.26);
      const shard=group(root,0,0,1);
      model(shard,new T.OctahedronGeometry(.51),amber).scale.set(1,1,1.5);
      const halo=model(shard,new T.TorusGeometry(.63,.038,6,30),hull);
      halo.rotation.y=.5;
      return {root,shard,n};
    });
    this.plinth=group(scene);
    socket(this.plinth,pad,axes[0],.21,slope(pad,.72));
    this.courier=mesh('Courier',this.plinth);
    this.flame=group(this.courier);
    model(this.flame,barrel(.32,.026,2.7,16),mint,0,0,-1.15);
    model(this.flame,barrel(.39,.1,1.5,16),tint(0xfff9ce,false),0,0,-.54);
    this.launchLight=new T.PointLight(0x75ffdc,0,7);
    this.courier.add(this.launchLight);
    this.launchLight.position.z=-.57;
  }
  update(s,t) {
    for (const {root,n,scope} of this.sites) {
      root.visible=n.dot(s.up)>.05;
      if (scope) scope.rotation.z=t*.46;
    }
    this.cores.forEach(({root,shard,n},i)=>{
      root.visible=!(s.found&(1<<i))&&n.dot(s.up)>.12;
      shard.position.z=1.14+.12*Math.sin(t*2.7+i);
      shard.rotation.z=t*1.9;
    });
    const elapsed=4.7-s.launch;
    const flight=elapsed<3.6;
    const frame=clamp(elapsed*93,0,99), i=Math.min(98,Math.floor(frame));
    const channel=a=>T.MathUtils.lerp(this.track[i][a],this.track[i+1][a],frame-i);
    const boost=Math.max(0,elapsed-.77);
    this.courier.position.z=flight?channel(0)*1.73+boost*boost*11.5:Math.min(1,s.launch)**2*5.48;
    this.courier.rotation.z=flight?-channel(1)-boost*boost*.29:0;
    this.flame.visible=flight&&elapsed>.075;
    this.flame.scale.z=Math.min(1,elapsed*3)*(.93+.11*Math.sin(t*69));
    this.launchLight.intensity=this.flame.visible?22:0;
  }
}
