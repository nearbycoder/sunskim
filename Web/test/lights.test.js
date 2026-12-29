import {expect,test} from 'bun:test';
import {Group,Scene,Texture,Vector3} from 'three';
import {Outpost} from '../src/base.js';
import {readFleet,meshFactory} from '../src/art.js';
import {Shift} from '../src/shift.js';
import {pads,forward} from '../src/world.js';

test('crossing the launch pad horizon keeps the active shader light list stable',async()=>{
  const scene=new Scene(),s=new Shift();
  const bytes=await Bun.file(new URL('../../docs/play/assets/fleet.bin',import.meta.url)).bytes();
  const fleet=readFleet(Bun.gunzipSync(bytes).slice().buffer);
  const outpost=new Outpost(scene,meshFactory({...fleet,sky:new Texture()}),fleet.track,new Texture());
  const socket=new Group();
  socket.position.z=-.57;
  outpost.courier.add(socket);
  const far=new Vector3(1,1,1).normalize();
  function update(up,seconds,id,visible,lit) {
    s.warp(up,forward(up));
    s.launch=seconds;
    s.launchId=id;
    outpost.update(s,1,1/60);
    scene.updateMatrixWorld(true);
    const visibleLights=[];
    scene.traverseVisible(object=>{if(object.isLight) visibleLights.push(object);});
    expect(visibleLights.length).toBe(1);
    expect(visibleLights[0]).toBe(outpost.launchLight);
    expect(outpost.plinth.visible).toBe(visible);
    expect(outpost.launchLight.intensity).toBe(lit?22:0);
    if(lit) {
      const a=socket.getWorldPosition(new Vector3()),b=outpost.launchLight.getWorldPosition(new Vector3());
      expect(a.distanceTo(b)).toBeLessThan(1e-7);
    }
  }
  update(pads[0],0,0,true,false);
  update(far,0,0,false,false);
  for(let id=0;id<6;id++) {
    update(pads[id],4.7,id,true,false);
    update(pads[id],4.2,id,true,true);
    update(pads[id],3.2,id,true,true);
    update(far,3.1,id,false,false);
  }
  s.depots.push(far);
  update(far,4.1,6,true,true);
  update(far,1,6,true,false);
  update(far,0,6,false,false);
});
