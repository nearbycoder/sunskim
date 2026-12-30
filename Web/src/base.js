import * as T from 'three';
import { PI, clamp, sites, pads, slope, axes, cores, forward } from './world.js';
import { group, model, socket, tint } from './rig.js';
import { tower,towerFinish,Yard,sunCore } from './yard.js';
import { CameraCover } from './cover.js';
import { Outcrops } from './geology.js';

function barrel(r1,r2,h,sides=24) {
  return new T.CylinderGeometry(r1,r2,h,sides).rotateX(PI/2);
}
const mint=tint(0x69ffdb,false);
// The five outer relay observatories use the same rotating assemblies and
// charge law as Unreal. Scale each crown to fit its existing tower clearance.
const speeds=[0,.23,1.18,.35,.185,.135];
export function observatory(n) {return axes.findIndex(a=>n.dot(a)>.995);}
export function gardenSpeed(s,sector) {
  let recovered=0;
  for(let j=sector*12;j<sector*12+12;j++) recovered+=s.found[j];
  const charge=1-s.surface.left[sector]/s.surface.counts[sector];
  return speeds[sector]*(.29+.038*recovered+charge);
}
const heights=[0,9.82,11.36,10.80,11.22,10.66];
export class Outpost {
  constructor(scene,mesh,track,grain) {
    this.track=track;
    this.cover=new CameraCover(mesh.finish(0));
    const paint=this.cover.paint;
    const building=(...args)=>{
      const part=mesh(...args);
      part.material=paint;
      return part;
    };
    const towerPaint=this.cover.material(towerFinish);
    this.hubPaint=this.cover.material(mesh.finish(0));
    this.sites=sites.map(({mesh:key,n,f,scale,z},i)=>{
      const root=group(scene);
      socket(root,n,f,z,slope(n,.72));
      root.scale.setScalar(scale);
      let scope=null;
      const sector=key==='tower'?observatory(n):-1;
      if(sector>0) {
        const zScale=8.4/heights[sector];
        const pedestal=building('Garden'+sector+'Base',root);
        pedestal.scale.set(1.1,1.1,zScale);
        scope=building('Garden'+sector+'Head',root);
        scope.scale.setScalar(zScale);
      } else if(key==='tower') scope=tower(root,i,towerPaint);
      else if(key==='hub') mesh(key,root).material=this.hubPaint;
      else building(key,root);
      return {root,n,scope,sector,hub:key==='hub',angle:0};
    });
    this.yard=new Yard(scene,building);
    this.geology=new Outcrops(scene,grain,this.cover);
    this.cores=cores.map(n=>{
      const root=group(scene);
      socket(root,n,forward(n),0,slope(n,.43));
      const drum=sunCore(root);
      return {root,drum,n};
    });
    this.plinth=group(scene);
    socket(this.plinth,pads[0],axes[0],.21,slope(pads[0],.72));
    this.courier=building('Courier',this.plinth);
    this.flame=group(this.courier);
    model(this.flame,barrel(.32,.026,2.7,16),mint,0,0,-1.15);
    model(this.flame,barrel(.39,.1,1.5,16),tint(0xfff9ce,false),0,0,-.54);
    this.launchLight=new T.PointLight(0x75ffdc,0,7);
    // Keep the light count stable as depots cross the horizon. Changing
    // Three's light list recompiles the visible surface and fleet shaders.
    scene.add(this.launchLight);
  }
  update(s,t,dt,camera) {
    if(camera) this.cover.update(s,camera);
    this.hubPaint.opacity=1;
    this.yard.update(s,t,dt);
    this.geology.update(s);
    for(const site of this.sites) {
      const {root,n,scope,sector}=site;
      root.visible=n.dot(s.up)>.94;
      // Only one of the six relay buildings is ever in range. Hide its
      // interior walls when the third-person lens passes inside.
      if(camera&&site.hub&&root.visible&&this.cover.radius.value) {
        const delta=camera.position.clone().sub(root.position),alt=delta.dot(n);
        const outside=Math.max(delta.addScaledVector(n,-alt).length()-3.2,alt-9.5);
        this.hubPaint.opacity=Math.min(this.hubPaint.opacity,T.MathUtils.smoothstep(outside,.05,1.4));
      }
      if(sector>0) {
        site.angle=(site.angle+dt*gardenSpeed(s,sector))%(2*PI);
        scope.rotation.z=sector===4?-.805*Math.sin(site.angle):-site.angle;
      } else if(scope) scope.rotation.z=t*.46;
    }
    this.cores.forEach(({root,drum,n},i)=>{
      root.visible=!s.found[i]&&n.dot(s.up)>.955;
      if(root.visible) drum.rotation.z=t*1.07+i*2.4;
    });
    let nearest=0;
    for(let i=1;i<pads.length;i++) if(s.up.dot(pads[i])>s.up.dot(pads[nearest])) nearest=i;
    const where=s.depots[s.launchId];
    const local=s.launch>0&&where&&s.up.dot(where)>.917;
    const start=local?(pads[s.launchId]||where):pads[nearest];
    this.plinth.visible=s.up.dot(start)>.91;
    socket(this.plinth,start,forward(start),local&&s.launchId>=6?3.44:.21,slope(start,.72));
    const elapsed=local?4.7-s.launch:4.7;
    const flight=elapsed<3.6;
    const frame=clamp(elapsed*60,0,99), i=Math.min(98,Math.floor(frame));
    const channel=a=>T.MathUtils.lerp(this.track[i][a],this.track[i+1][a],frame-i);
    const boost=Math.max(0,elapsed-.77);
    this.courier.position.z=flight?channel(0)+boost*boost*10.1:local?Math.min(1,s.launch)**2*5.48:0;
    this.courier.rotation.z=flight?-channel(1)-boost*boost*.29:0;
    this.flame.visible=flight&&elapsed>.075;
    this.flame.scale.z=Math.min(1,elapsed*3)*(.93+.11*Math.sin(t*69));
    const lit=this.plinth.visible&&this.flame.visible;
    this.launchLight.intensity=lit?22:0;
    if(lit) this.courier.localToWorld(this.launchLight.position.set(0,0,-.57));
  }
}
