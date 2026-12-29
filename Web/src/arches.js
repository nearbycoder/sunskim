import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {V,PI,tangent,slope,axes} from './planet.js';
import {socket} from './rig.js';

// Two shared meshes per gate. No lights, physics or dynamic shadows.
function arch(frame) {
  const pieces=[];
  function tube(a,b,r) {
    const delta=b.clone().sub(a);
    const geo=new T.CylinderGeometry(r,r,delta.length(),7,1,false);
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()));
    const m=a.clone().lerp(b,.5);
    geo.translate(m.x,m.y,m.z);
    pieces.push(geo);
  }
  const at=a=>V(0,6.4*Math.cos(a),1+6.4*Math.sin(a));
  for(let i=0;i<36;i++) {
    const gap=frame?.007:.003;
    if(!frame&&i%6===0) continue;
    tube(at(PI*i/36+gap),at(PI*(i+1)/36-gap),frame?.124:.078);
  }
  for(const side of [-1,1]) {
    const p=V(0,side*6.4,1);
    tube(p,V(0,p.y,-2.6),frame?.155:.105);
    if(frame) continue;
    for(let j=0;j<3;j++) {
      const z=1.5+j*.54;
      const tip=V(0,side*5.12,z);
      for(const k of [-1,1]) tube(tip,V(0,side*5.57,z+k*.26),.055);
    }
  }
  if(!frame) {
    // Short floating ticks trace the accepted radius, even side-on or from above.
    for(let i=0;i<24;i++) {
      const a=i*PI/12;
      const foot=b=>V(6.4*Math.sin(b),6.4*Math.cos(b),.29);
      tube(foot(a-.053),foot(a+.053),.041);
    }
  }
  const result=mergeGeometries(pieces);
  for(const p of pieces) p.dispose();
  return result;
}
export class Arches {
  constructor(scene) {
    const rail=arch(true),neon=arch(false);
    this.entries=[0,1].map(i=>{
      const group=new T.Group();
      const material=new T.MeshBasicMaterial({transparent:true,opacity:i?.32:1,depthWrite:false});
      const backing=new T.MeshBasicMaterial({color:0x073147,transparent:true,opacity:i?.18:.48,depthWrite:false});
      const edge=new T.Mesh(rail,backing),strip=new T.Mesh(neon,material);
      edge.renderOrder=3;strip.renderOrder=4;
      group.add(edge,strip);
      group.visible=false;
      scene.add(group);
      return {group,material};
    });
  }
  update(s,t) {
    const c=s.circuit;
    this.entries.forEach(({group,material},i)=>{
      const p=c?.route?.points[(c.next+i)%12];
      group.visible=!!p&&!s.flight&&(!i||c.next<12)&&s.up.dot(p)>.85;
      if(!group.visible) return;
      if(group.point!==p||group.next!==c.next) {
        group.next=c.next;
        group.point=p;
        const next=c.route.points[(c.next+i+1)%12];
        const prev=c.route.points[(c.next+i+11)%12];
        const heading=tangent(next,p);
        if(c.next+i===0) heading.copy(tangent(axes[c.route.sector],p)).negate();
        else if(c.next+i===12) heading.copy(tangent(prev,p)).negate();
        else heading.sub(tangent(prev,p)).normalize();
        socket(group,p,heading,0,slope(p,3.6));
      }
      material.color.setHex((c.next+i)%12?0x6bffdf:0xffd178);
      if(!i) material.opacity=.93+.07*Math.cos(t*2);
    });
  }
}
