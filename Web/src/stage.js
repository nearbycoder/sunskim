import * as T from 'three';
import { V, R, ground, clamp, height, blocks, ease } from './world.js';
import { meshFactory, skyDome, Moon } from './art.js';
import { Outpost } from './base.js';
import { Rig } from './rig.js';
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
    const camera=this.camera=new T.PerspectiveCamera(58,1,.038,230);
    scene.add(camera);
    this.sky=skyDome(art.sky);
    this.sky.rotation.y=.188;
    scene.add(this.sky);
    const key=this.key=new T.DirectionalLight(0xffe4c5,2.3);
    key.castShadow=true;
    key.shadow.mapSize.setScalar(coarse?768:1536);
    Object.assign(key.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.5,far:67});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias=.028;
    key.shadow.bias=-.00024;
    const sky=this.ambient=new T.HemisphereLight(0xe6efff,0xc1aeca,1.74);
    const fill=this.fill=new T.DirectionalLight(0x99ceff,.8);
    scene.add(key,key.target,sky,fill,fill.target);
    const meshes=meshFactory(art);
    this.ground=new Moon(scene,art.grain);
    this.base=new Outpost(scene,meshes,art.track);
    this.rig=new Rig(scene,camera,meshes);
    this.effects=new Effects(scene);
    this.time=this.frames=this.sample=0;
    this.arm=4;
    this.resize();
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
    if (this.prefs.scale!=='auto' || dt>.18 || dt<=0) return;
    this.frames++;
    this.sample+=dt;
    if (this.sample<2.2) return;
    const fps=this.frames/this.sample;
    const limit=Math.min(devicePixelRatio,this.mobile?1.3:1.55);
    let next=this.auto;
    if (fps<44) next=Math.max(.61,this.auto-.14);
    else if (fps>57) next=Math.min(limit,this.auto+.07);
    if (Math.abs(next-this.auto)>.01) {
      this.auto=next;
      this.resize();
    }
    this.frames=this.sample=0;
  }
  view(s,dt) {
    const cam=this.camera, rig=s.vehicle;
    const first=!rig && s.view===1;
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
    const boost=motion*clamp((s.velocity.length()-5)/12,0,1);
    const fov=(first?62:57)+(first?14:17)*portrait+4*boost;
    if (Math.abs(cam.fov-fov)>.01) {
      cam.fov=reset?fov:T.MathUtils.lerp(cam.fov,fov,ease(7,dt));
      cam.updateProjectionMatrix();
    }
    let eye, aim;
    if (first) {
      const bob=motion*.024*Math.sin(s.travel*8.66)*Math.min(1,s.velocity.length()/4.8);
      eye=ground(n,1.37+s.lift+bob-kick*.08);
      aim=f.clone().multiplyScalar(Math.cos(s.pitch)).addScaledVector(n,Math.sin(s.pitch));
    } else {
      const reach=([4.22,6.65,8.02][rig]+(high?2:0))*(1+portrait*(rig?.50:.24));
      const target=ground(n,s.lift+[1.12,.99,1.28][rig]-.075*kick);
      const tilt=clamp((high?1.03:rig?.47:.336)-(s.pitch+.16)*.87,-.16,1.35);
      const shoulder=(!rig&&!high)?.392*(1-.54*portrait):0;
      const toCam=f.clone().multiplyScalar(-Math.cos(tilt)).addScaledVector(n,Math.sin(tilt)).addScaledVector(s.right,shoulder);
      let arm=reach;
      // Sweep the boom toward the focus, keeping the eye above the terrain
      // and in front of solid buildings when the pilot rounds a tight corner.
      const p=V(), dir=V();
      for (let j=1;j<=18;j++) {
        const d=reach*j/18;
        p.copy(target).addScaledVector(toCam,d);
        dir.copy(p).normalize();
        const alt=p.length()-R-height(dir);
        if (alt<.2 || blocks.some(b=>b.tall>1 && alt<b.tall+.12 &&
            dir.distanceToSquared(b.n)<((b.radius+.24)/R)**2)) {
          arm=Math.max(1.1,d-reach/16);
          break;
        }
      }
      this.arm=reset?arm:Math.min(arm,T.MathUtils.lerp(this.arm,arm,ease(10,dt)));
      eye=target.addScaledVector(toCam,this.arm);
      const u=eye.clone().normalize();
      eye.setLength(Math.max(eye.length(),R+height(u)+.22));
      aim=f.clone().multiplyScalar(Math.cos(tilt-.048)).addScaledVector(n,-Math.sin(tilt-.048)).addScaledVector(s.right,-shoulder*.58);
    }
    cam.position.copy(eye);
    cam.up.copy(n);
    cam.lookAt(eye.clone().add(aim));
    cam.updateMatrixWorld();
    this.sky.position.copy(eye);
    const center=ground(n).addScaledVector(f,4.2);
    this.ambient.position.copy(n);
    const light=V(-.23,.81,.65).normalize();
    const sun=light.clone().multiplyScalar(.72).addScaledVector(n,.96).normalize();
    this.key.position.copy(center).addScaledVector(sun,31);
    this.key.target.position.copy(center);
    this.key.color.set(0xc2ccff).lerp(new T.Color(0xffefd5),clamp(.62+n.dot(light),.1,1));
    this.fill.position.copy(center).addScaledVector(f,-8).addScaledVector(n,4).addScaledVector(s.right,6);
    this.fill.target.position.copy(center);
  }
  draw(s,dt=0) {
    this.time+=dt;
    this.view(s,dt);
    this.ground.update(s.surface);
    this.rig.update(s,dt,this.time,this.prefs.motion?1:0);
    this.base.update(s,this.time);
    this.effects.update(s,this.rig.tip,dt,this.time);
    this.renderer.render(this.scene,this.camera);
  }
  project(n,z=1) {
    const world=ground(n,z);
    const {w,h}=this.size;
    const point=world.clone().project(this.camera);
    return {x:(point.x+1)*.5*w,y:(1-point.y)*.5*h,visible:point.z<=1&&point.z>0 && Math.abs(point.x)<.96 && Math.abs(point.y)<.9};
  }
}
