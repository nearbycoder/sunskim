import * as T from 'three';
import {adaptiveScale} from './display.js';
import { V, R, ground, clamp, height, ease } from './world.js';
import { meshFactory, skyDome, Moon } from './art.js';
import { Outpost } from './base.js';
import { Rig, chassis } from './rig.js';
import { Arches } from './arches.js';
import { Effects } from './effects.js';

export class Stage {
  constructor(canvas,art,prefs) {
    this.canvas=canvas;
    this.prefs=prefs;
    const coarse=matchMedia('(pointer:coarse)').matches;
    this.mobile=coarse;
    this.auto=coarse?1:1.15;
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:!coarse,powerPreference:'high-performance'});
    if (!gl) throw Error('WebGL 2 is unavailable');
    const renderer=this.renderer=new T.WebGLRenderer({canvas,context:gl,antialias:!coarse,alpha:false});
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=coarse?T.PCFShadowMap:T.PCFSoftShadowMap;
    const scene=this.scene=new T.Scene();
    const camera=this.camera=new T.PerspectiveCamera(58,1,.035,630);
    scene.add(camera);
    this.sky=skyDome(art.sky);
    this.sky.rotation.y=.188;
    scene.add(this.sky);
    const key=this.key=new T.DirectionalLight(0xffe4c5,3.21);
    key.castShadow=true;
    key.shadow.mapSize.setScalar(coarse?768:1536);
    Object.assign(key.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.5,far:67});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias=.028;
    key.shadow.bias=-.00024;
    const sky=this.ambient=new T.HemisphereLight(0xc7ddff,0xae96c5,1.21);
    const fill=this.fill=new T.DirectionalLight(0x92bdff,.46);
    scene.add(key,key.target,sky,fill,fill.target);
    this.mesh=meshFactory(art);
    const meshes=this.mesh;
    this.crew=new Map();
    this.ground=new Moon(scene,art.grain,renderer,art.sky);
    this.base=new Outpost(scene,meshes,art.track,art.grain);
    this.rig=new Rig(scene,camera,meshes);
    this.effects=new Effects(scene);
    this.arches=new Arches(scene);
    this.time=this.frames=this.sample=0;
    this.rise=0;
    this.resize();
  }
  async prepareShaders(s) {
    // Include hidden towers, cores and sweep effects. The conveyor uses
    // instancing, and every earned paint finish uses the same shader.
    this.ground.stream(s.up,s.lift);
    const deck=this.base.yard.deck(1);
    const paint=new T.Mesh(this.rig.parts[0].geometry,this.mesh.finish(1));
    const samples=new T.Group().add(deck,paint);
    try {
      await Promise.all([
        this.renderer.compileAsync(this.scene,this.camera),
        this.renderer.compileAsync(samples,this.camera,this.scene)
      ]);
    } finally {
      deck.dispose();
    }
  }
  resize() {
    const w=Math.max(1,this.canvas.clientWidth),h=Math.max(1,this.canvas.clientHeight);
    const limit=this.prefs.scale==='high'?2.8e6:this.prefs.scale==='low'?550000:1.8e6;
    const ratio=Math.min(Math.sqrt(limit/(w*h)),this.prefs.scale==='high'?2:this.prefs.scale==='low'?.76:this.auto,devicePixelRatio);
    this.renderer.setSize(Math.max(1,Math.round(w*ratio)),Math.max(1,Math.round(h*ratio)),false);
    this.renderer.shadowMap.enabled=this.prefs.scale!=='low';
    this.camera.aspect=w/h;
    this.camera.updateProjectionMatrix();
    this.size={w,h,ratio};
  }
  benchmark(dt) {
    if (this.cap!==this.prefs.frameCap||this.scale!==this.prefs.scale) {
      this.frames=this.sample=0;
      this.cap=this.prefs.frameCap;
      this.scale=this.prefs.scale;
    }
    if (this.scale!=='auto'||dt<=0) return;
    this.frames++;
    this.sample+=dt;
    if (this.sample<2.2) return;
    const fps=this.frames/this.sample;
    const limit=Math.min(devicePixelRatio,this.mobile?1.3:1.55);
    const next=adaptiveScale(this.auto,limit,fps,this.cap);
    if (Math.abs(next-this.auto)>.01) {
      this.auto=next;
      this.resize();
    }
    this.frames=this.sample=0;
  }
  view(s,dt) {
    const cam=this.camera, rig=s.vehicle;
    const first=!rig && s.view===1 && !s.flight;
    const high=rig?s.altView:s.view===2;
    const n=s.up, f=s.front;
    const portrait=clamp((1.25-cam.aspect)*1.33,0,1);
    const moved=this.lastWarp!==s.id;
    const viewKey=rig+':'+first+':'+high;
    const reset=moved || this.mode!==viewKey;
    this.lastWarp=s.id;
    this.mode=viewKey;
    const motion=this.prefs.motion?1:0;
    const kick=s.kick*motion;
    const boost=motion*clamp((s.velocity.length()-6)/14,0,1);
    const fov=(first?60:rig?52:55)+(first?14:17)*portrait+4*boost;
    if (Math.abs(cam.fov-fov)>.01) {
      cam.fov=reset?fov:T.MathUtils.lerp(cam.fov,fov,ease(7,dt));
      cam.updateProjectionMatrix();
    }
    let eye, aim;
    if (first) {
      const bob=motion*.024*Math.sin(s.travel*6.58)*Math.min(1,s.velocity.length()/4.8);
      eye=ground(n,1.73+s.lift+bob-kick*.08);
      aim=f.clone().multiplyScalar(Math.cos(s.pitch)).addScaledVector(n,Math.sin(s.pitch));
    } else {
      const reach=(rig?chassis[rig].camera.boomCm[high?1:0]/100:high?6.9:4.57)*(1+portrait*(rig?.51:.19));
      const target=ground(n,s.lift+(rig?chassis[rig].sizeCm[2]*.0068:1.24)-.075*kick);
      const tilt=clamp((high?1.035:rig?.48:.326)-(s.pitch+.16)*.87,-.16,1.35);
      const shoulder=(!rig&&!high)?.392*(1-.54*portrait):0;
      const toCam=f.clone().multiplyScalar(-Math.cos(tilt)).addScaledVector(n,Math.sin(tilt)).addScaledVector(s.right,shoulder);
      // A ridge partway along the boom needs a larger correction at the
      // lens. Rise over it and settle gradually, keeping the full distance
      // behind the cab. Foreground structures use a separate cutaway.
      let lift=0;
      const p=V(),dir=V();
      for(let j=1;j<=18;j++) {
        const t=j/18;
        p.copy(target).addScaledVector(toCam,reach*t);
        dir.copy(p).normalize();
        lift=Math.max(lift,(R+height(dir)+.32-p.length())/t);
      }
      this.rise=reset?lift:Math.max(lift,T.MathUtils.lerp(this.rise,lift,ease(8,dt)));
      eye=target.addScaledVector(toCam,reach).addScaledVector(n,this.rise);
      const angle=Math.atan2(Math.sin(tilt)+this.rise/reach,Math.cos(tilt))-.048;
      aim=f.clone().multiplyScalar(Math.cos(angle)).addScaledVector(n,-Math.sin(angle)).addScaledVector(s.right,-shoulder*.58);
    }
    cam.position.copy(eye);
    cam.up.copy(n);
    cam.lookAt(eye.clone().add(aim));
    cam.updateMatrixWorld();
    this.sky.position.copy(eye);
    const center=ground(n).addScaledVector(f,4.2);
    this.ambient.position.copy(n);
    const light=V(-.34,.84,.27).normalize();
    const sun=light.clone().projectOnPlane(n).multiplyScalar(.88).addScaledVector(n,.78).normalize();
    this.key.position.copy(center).addScaledVector(sun,31);
    this.key.target.position.copy(center);
    this.key.color.set(0xc2ccff).lerp(new T.Color(0xffefd5),clamp(.62+n.dot(light),.1,1));
    this.fill.position.copy(center).addScaledVector(f,-8).addScaledVector(n,4).addScaledVector(s.right,6);
    this.fill.target.position.copy(center);
  }
  draw(s,dt=0) {
    this.time+=dt;
    this.view(s,dt);
    this.ground.update(s.surface,s.up,s.lift,s.vehicle?chassis[s.vehicle].sizeCm[0]*.0074:1.03);
    this.rig.update(s,dt,this.time,this.prefs.motion?1:0);
    this.base.update(s,this.time,dt,this.camera);
    this.effects.update(s,this.rig.tip,dt,this.time);
    this.arches.update(s,this.prefs.motion?this.time:0);
    for(const [id,p] of s.peers) {
      let root=this.crew.get(id);
      const visible=p.up.dot(s.up)>.958;
      if(!root&&visible) {
        root=new T.Group();
        root.rig=new Rig(root,null,this.mesh);
        this.scene.add(root);
        this.crew.set(id,root);
      }
      if(!root) continue;
      root.visible=visible;
      if(visible) root.rig.update(p,dt,this.time,1);
    }
    for(const [id,o] of this.crew) if(!s.peers.has(id)) {
      this.scene.remove(o);
      this.crew.delete(id);
    }
    this.renderer.render(this.scene,this.camera);
  }
  project(n,z=1) {
    const world=ground(n,z);
    const {w,h}=this.size;
    const point=world.clone().project(this.camera);
    return {x:(point.x+1)*.5*w,y:(1-point.y)*.5*h,visible:point.z<=1&&point.z>0 && Math.abs(point.x)<.96 && Math.abs(point.y)<.9};
  }
}
