import {test,expect} from 'bun:test';
import { PerspectiveCamera, Object3D, DirectionalLight, HemisphereLight } from 'three';
import { Shift } from '../src/shift.js';
import { Stage } from '../src/stage.js';
import { chassis } from '../src/rig.js';
import { ground, R, V, height, forward, offset, plotCenter } from '../src/world.js';

function terrainView(count) {
  const s=new Shift(),cam=new PerspectiveCamera(58,1,.035,630);
  const stage={camera:cam,prefs:{motion:true},key:new DirectionalLight(),fill:new DirectionalLight(),
    ambient:new HemisphereLight(),sky:new Object3D()};
  const t=V(),n=V(),stats={count,below:0,offscreen:0,close:0,minEye:99,minClear:99,peakRise:0};
  let seed=11221;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;}
  s.grade=72;s.syncLevel();
  for(let i=0;i<count;i++) {
    const region=plotCenter(i%72);
    const up=offset(region,forward(region).applyAxisAngle(region,random()*2*Math.PI),random()*84);
    s.warp(up,forward(up).applyAxisAngle(up,random()*2*Math.PI));
    const rig=i%7;
    s.equip(rig,0);
    cam.aspect=[16/9,1,390/844,21/9][i%4];
    cam.updateProjectionMatrix();
    s.pitch=i%5===0?.88:random()*2.15-1.27;
    s.view=i%3===0?2:0;s.altView=s.view===2;
    Stage.prototype.view.call(stage,s,.016);
    const focus=ground(s.up,rig?chassis[rig].sizeCm[2]*.0068:1.24);
    let clear=10;
    for(let j=1;j<=72;j++) {
      t.lerpVectors(focus,cam.position,j/72);
      n.copy(t).normalize();
      clear=Math.min(clear,t.length()-R-height(n));
    }
    stats.minEye=Math.min(stats.minEye,t.length()-R-height(n));
    stats.minClear=Math.min(stats.minClear,clear);
    stats.peakRise=Math.max(stats.peakRise,stage.rise||0);
    if(clear<.05)stats.below++;
    if(cam.position.distanceTo(focus)<(rig?chassis[rig].sizeCm[0]/100:2.5))stats.close++;
    t.copy(focus).project(cam);
    if(Math.max(Math.abs(t.x),Math.abs(t.y),Math.abs(t.z))>1)stats.offscreen++;
  }
  return stats;
}
test('Third-person view keeps the pilot in frame above the terrain on every region and chassis',()=>{
  const stats=terrainView(10080);
  expect(stats.offscreen).toBe(0);
  expect(stats.close).toBe(0);
  expect(stats.below).toBe(0);
  expect(stats.minEye).toBeGreaterThan(.25);
  expect(stats.minClear).toBeGreaterThan(.2);
  expect(stats.peakRise).toBeGreaterThan(4);
});