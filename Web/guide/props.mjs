// Assemble the same procedural parts as the production WebGL renderer.
import {Group,Color} from 'three';
import {Yard,sunCore} from '../src/yard.js';

const drone=new Yard(new Group(),()=>null).drones[0].base;
const core=new Group();
sunCore(core);
function geometry(root) {
  const positions=[],normals=[],materials=[],color=new Color();
  root.updateWorldMatrix(true,true);
  root.traverse(part=>{
    if(!part.isMesh) return;
    const g=(part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone()).applyMatrix4(part.matrixWorld);
    const {position,normal,color:paint}=g.attributes;
    for(let i=0;i<position.count;i++) {
      positions.push([position.getX(i)*100,position.getY(i)*100,position.getZ(i)*100]);
      normals.push([normal.getX(i),normal.getY(i),normal.getZ(i)]);
      if(paint) color.fromBufferAttribute(paint,i);
      else color.copy(part.material.color);
      const rgb=color.getHex();
      materials.push([rgb>>16,rgb>>8&255,rgb&255,part.material.isMeshBasicMaterial||rgb===0x6bffdb?217:82]);
    }
    g.dispose();
  });
  return [positions,normals,materials];
}
process.stdout.write(JSON.stringify({drone:geometry(drone),core:geometry(core)}));
