// Draw the actual fleet positions and cover shader to an offscreen target.
// Magenta labels pilot pixels. Compare identical camera poses without cover,
// with opaque hardware and with the cutaway. No fixture ships with the game.
import * as T from 'three';
import { Shift } from '../src/shift.js';
import { Stage } from '../src/stage.js';
import { meshFactory, readFleet } from '../src/art.js';
import { Outpost } from '../src/base.js';
import { Rig } from '../src/rig.js';
import { V, sites, offset } from '../src/world.js';

const check=(value,why)=>{if(!value) throw Error(why);};

async function measure() {
  const bytes=Uint8Array.from(atob(window.packedFleet),c=>c.charCodeAt(0));
  const fleet=readFleet(await new Response(new Blob([bytes]).stream()
    .pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const pixel=new T.DataTexture(new Uint8Array([60,70,80,255]),1,1);
  pixel.needsUpdate=true;
  const factory=meshFactory({...fleet,sky:pixel});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.035,630);
  const stage={camera,prefs:{motion:true},sky:new T.Object3D(),key:new T.DirectionalLight(),
    fill:new T.DirectionalLight(),ambient:new T.HemisphereLight()};
  scene.add(camera,stage.ambient);
  const base=new Outpost(new T.Scene(),factory,fleet.track,pixel),cover=new T.Group();
  scene.add(cover);
  const obstacles=[];
  for(const site of base.sites) {
    const item=site.root.children[0];
    if(['array','gate','hub','light'].includes(item?.name)) {
      obstacles.push({mesh:item,paint:item.material,name:item.name});
      cover.add(site.root);
    }
  }
  for(const kind of ['array','gate','hub','light']) check(obstacles.filter(o=>o.name===kind).length===
    sites.filter(o=>o.mesh===kind).length,'Missing '+kind);
  const rig=new Rig(scene,camera,factory);
  const tag=new T.MeshBasicMaterial({color:0xff00ff});
  for(const part of rig.parts) part.material=tag;
  const renderer=new T.WebGLRenderer({antialias:false});
  const s=new Shift();
  s.grade=72;s.syncLevel();
  const gate=sites.find(o=>o.mesh==='gate');
  // Stationary pose from the Android export, with the camera grazing a panel.
  const pos=V(.0460842652621988,-.9981914335461392,.0386018456857594);
  const front=V(-.9536361140758428,-.055466620096680776,-.29580672065620234);
  const stats={};
  for(const [w,h] of [[256,155],[117,253]]) {
    const target=new T.WebGLRenderTarget(w,h),data=new Uint8Array(4*w*h);
    renderer.setRenderTarget(target);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    function count(mat) {
      cover.visible=!!mat;
      if(mat) for(const o of obstacles) o.mesh.material=mat===true?o.paint:mat;
      renderer.render(scene,camera);
      renderer.readRenderTargetPixels(target,0,0,w,h,data);
      let pixels=0;
      for(let i=0;i<data.length;i+=4) if(data[i]===255&&data[i+1]===0&&data[i+2]===255) pixels++;
      return pixels;
    }
    function probe(label,v,view,pitch=-.16) {
      check(s.equip(v,0),'Equipment');
      s.view=view;s.altView=view===2;s.pitch=pitch;
      Stage.prototype.view.call(stage,s,1/60);
      rig.update(s,.016,0,1);
      rig.armament[0].tool.visible=false;
      base.update(s,0,.016,camera);
      const clean=count(null),opaque=count(factory.finish(0)),open=count(true);
      check(clean>25&&opaque<=open&&open<=clean,'Invalid pixel counts '+[label,clean,opaque,open]);
      const row=stats[label]??={poses:0,obstructed:0,pixels:0,opaqueLoss:0,cutawayLoss:0,worstPercent:0};
      row.poses++;row.obstructed+=opaque<clean;row.pixels+=clean;
      row.opaqueLoss+=clean-opaque;row.cutawayLoss+=clean-open;
      row.worstPercent=Math.max(row.worstPercent,+(100*(clean-open)/clean).toFixed(3));
      check(open>=clean*.98&&(v||open===clean),'Subject obscured '+[w,label,v,view,clean,open]);
    }
    const solar=sites.find(o=>o.mesh==='array'),hub=sites.find(o=>o.mesh==='hub');
    for(const view of [0,2]) {
      for(let j=0;j<24;j++) {
        s.warp(pos,front.clone().applyAxisAngle(pos,j*Math.PI/12));
        probe(j===0&&view===0?'return':'array',0,view);
      }
      for(let v=1;v<=6;v++) for(let j=0;j<8;j++) {
        const axis=solar.f.clone().applyAxisAngle(solar.n,j*Math.PI/4);
        s.warp(offset(solar.n,axis,3.4),axis);
        probe('fleet',v,view);
      }
      for(let v=0;v<=6;v++) for(const yaw of [-.72,0,.72]) {
        s.warp(offset(hub.n,hub.f,v?5.1:3.51),hub.f);
        s.front.applyAxisAngle(s.up,yaw);
        probe('relay',v,view);
      }
      for(let v=0;v<=6;v++) for(const meters of [1.5,3.25,5]) {
        s.warp(offset(gate.n,gate.f,meters),gate.f);
        probe(v?'vehicles':'gate',v,view,-.46);
      }
    }
    s.warp(pos,front);s.equip(0);s.view=1;
    Stage.prototype.view.call(stage,s,1/60);
    base.cover.update(s,camera);
    check(base.cover.radius.value===0,'Unexpected first-person cutaway');
    target.dispose();
  }
  check(renderer.getContext().getError()===0,'WebGL error');
  for(const [label,row] of Object.entries(stats)) {
    check(row.obstructed>0&&row.opaqueLoss>row.cutawayLoss,label+' lacks a positive control');
    check(row.cutawayLoss<=row.opaqueLoss*.01,label+' obstruction');
  }
  console.log('SUNTEST PASS camera '+JSON.stringify(stats));
}
measure().catch(e=>console.log('SUNTEST FAIL '+e.message+' '+e.stack));
