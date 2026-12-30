import * as T from 'three';
import {enamel,finishes} from '../../Campaign/paint.js';
import { SIDE, AREA, R, direction, ground, V } from './world.js';

export async function loadArt() {
  const loader=new T.TextureLoader();
  const [sky,grain,binary]=await Promise.all([
    loader.loadAsync('./assets/sky.webp'),loader.loadAsync('./assets/grain.webp'),
    fetch('./assets/fleet.bin').then(async response=>{
      if (!response.ok) throw new Error('Missing fleet data');
      const raw=await response.arrayBuffer();
      if (new Uint8Array(raw)[0]===83) return raw; // A server may already decode gzip.
      return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    })
  ]);
  sky.wrapS=grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.anisotropy=2;
  const {meshes,track}=readFleet(binary);
  return {meshes,track,sky,grain};
}

export function readFleet(raw) {
  const data=new DataView(raw), decoder=new TextDecoder();
  let at=0;
  const name=n=>{
    const text=decoder.decode(new Uint8Array(raw,at,n)).replace(/\x00+$/,'');
    at+=n;
    return text;
  };
  const uint=()=>{at+=4;return data.getUint32(at-4,true);};
  if (name(4)!=='SKW1') throw Error('Invalid model header');
  const count=uint(),meshes=new Map();
  const linear=Array.from({length:256},(_,i)=>T.ColorManagement.colorSpaceToWorking(new T.Color(i/255,0,0),T.SRGBColorSpace).r);
  for (let m=0;m<count;m++) {
    const key=name(16), nv=uint(), ni=uint();
    const pos=new Int16Array(raw,at,3*nv);
    const positions=Float32Array.from(pos,x=>x/1600);
    at+=nv*6;
    const normals=new Int8Array(raw,at,3*nv);
    at+=nv*3;
    const rgba=new Uint8Array(raw,at,nv*4), colors=new Float32Array(nv*3), finish=new Uint8Array(nv);
    const zones=new Uint8Array(nv);
    for (let i=0;i<nv;i++) {
      for (let k=0;k<3;k++) colors[i*3+k]=linear[rgba[4*i+k]];
      finish[i]=rgba[4*i+3];
      zones[i]=enamel.get((rgba[4*i]<<16)|(rgba[4*i+1]<<8)|rgba[4*i+2])||0;
    }
    at+=nv*4;
    at+=at%2;
    const index=new Uint16Array(raw,at,ni);
    at+=ni*2;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(positions,3));
    geometry.setAttribute('normal',new T.BufferAttribute(normals,3,true));
    geometry.setAttribute('color',new T.BufferAttribute(colors,3));
    geometry.setAttribute('finish',new T.BufferAttribute(finish,1));
    geometry.setAttribute('enamelZone',new T.BufferAttribute(zones,1));
    geometry.setIndex(new T.BufferAttribute(index,1));
    geometry.computeBoundingSphere();
    meshes.set(key,geometry);
  }
  if (at+800!==raw.byteLength) throw Error('Invalid courier timeline');
  const track=Array.from({length:100},(_,i)=>[data.getFloat32(at+i*8,true)*.01,data.getFloat32(at+i*8+4,true)]);
  return {meshes,track};
}

export function suitPaint(sky,id=0) {
  const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:44,specular:0x363e45});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.firmament={value:sky};
    if(id) {
      shader.uniforms.enamelSwatches={value:finishes[id].panels.map(c=>new T.Color(parseInt(c,16)))};
      shader.vertexShader='attribute float enamelZone; uniform vec3 enamelSwatches[4];\n'+
        shader.vertexShader.replace('#include <color_vertex>',
          '#include <color_vertex>\n if(enamelZone>.5) vColor.rgb=enamelSwatches[int(enamelZone)-1];');
    }
    shader.vertexShader='attribute float finish; varying float vFinish;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vFinish=finish;');
    shader.fragmentShader='varying float vFinish; uniform sampler2D firmament;\n'+shader.fragmentShader.replace('#include <lights_phong_fragment>',`
      #include <lights_phong_fragment>
      float rough = vFinish>200.0 ? .35 : vFinish/200.0;
      material.specularStrength = mix(1.6,.24,rough);
      material.specularShininess = 9.+86.*(1.-rough)*(1.-rough);
      totalEmissiveRadiance += diffuseColor.rgb*max(0.,(vFinish-200.)/12.);
      float edge = 1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      totalEmissiveRadiance += vec3(.095,.17,.27)*pow(edge,3.)*(1.-rough);
      vec3 glance=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec3 reflectedSky=texture2D(firmament,vec2(.5+atan(-glance.y,glance.x)/6.2831853,.5+asin(clamp(glance.z,-1.,1.))/3.14159265)).rgb;
      float gloss=pow(1.-rough,3.);
      totalEmissiveRadiance += reflectedSky*reflectedSky*(.32+.52*edge)*gloss;
    `);
  };
  mat.customProgramCacheKey=()=>id?'enamel-v2':'flight-white-v2';
  return mat;
}

export function skyDome(texture) {
  const material=new T.ShaderMaterial({
    uniforms:{pano:{value:texture}}, side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform sampler2D pano; varying vec3 ray;
      void main(){
        vec3 n=normalize(ray);
        vec2 uv=vec2(.5+atan(-n.y,n.x)/6.2831853,.5+asin(clamp(n.z,-1.,1.))/3.14159265);
        // Longitude wraps from 1 to 0. Use the shortest UV differences so
        // the seam samples the same mip level as the surrounding stars.
        vec2 dx=dFdx(uv),dy=dFdy(uv);
        dx.x-=floor(dx.x+.5);
        dy.x-=floor(dy.x+.5);
        gl_FragColor=vec4(textureGrad(pano,uv,dx,dy).rgb,1.);
      }`
  });
  const sky=new T.Mesh(new T.SphereGeometry(485,52,32),material);
  sky.frustumCulled=false;
  sky.renderOrder=-100;
  return sky;
}

// Stream the tiles around the camera. The extra row surrounding every
// patch supplies consistent central-difference normals at shared edges.
const DIV=16,SEG=26;
function patchGeometry(face,x,y) {
  const samples=[],vertices=[],normals=[],uv=[],tri=[];
  const sample=(i,j)=>samples[(j+1)*(SEG+3)+i+1];
  for(let j=-1;j<=SEG+1;j++) for(let i=-1;i<=SEG+1;i++)
    samples.push(ground(direction(face,(x+i/SEG)/DIV,(y+j/SEG)/DIV)));
  const a=V(),b=V();
  for(let j=0;j<=SEG;j++) for(let i=0;i<=SEG;i++) {
    const v=sample(i,j);
    vertices.push(v.x,v.y,v.z);
    a.subVectors(sample(i,j+1),sample(i,j-1));
    b.subVectors(sample(i+1,j),sample(i-1,j));
    a.cross(b).normalize();
    normals.push(a.x,a.y,a.z);
    uv.push((x+i/SEG)/DIV,(y+j/SEG)/DIV);
    if(i<SEG&&j<SEG) {
      const k=j*(SEG+1)+i,h=k+SEG+1;
      tri.push(k,h,k+1,k+1,h,h+1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(tri);
  g.computeBoundingSphere();
  return g;
}
function groundPaint(mask,grain,sky,ambient) {
  const material=new T.MeshPhongMaterial({color:0xffffff,specular:0x82c9db,shininess:96,bumpMap:grain});
  material.onBeforeCompile=shader=>{
    shader.uniforms.layer={value:mask};
    shader.uniforms.grain={value:grain};
    shader.uniforms.firmament={value:sky};
    shader.uniforms.shade=ambient;
    shader.vertexShader='varying vec2 chartUV; varying vec3 point;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      chartUV=uv; point=position;`);
    shader.fragmentShader='varying vec2 chartUV; varying vec3 point; uniform sampler2D layer, grain, firmament; uniform vec4 shade;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      vec3 d=abs(normalize(point));
      vec3 w=pow(d,vec3(5.));
      w/=dot(w,vec3(1.));
      vec3 noise=texture2D(grain,point.yz*.114).rgb*w.x+texture2D(grain,point.zx*.114).rgb*w.y+texture2D(grain,point.xy*.114).rgb*w.z;
      float loess=texture2D(layer,chartUV).r;
      float dusty=smoothstep(.412,.588,loess+(noise.r-.5)*.73+(noise.g-.5)*.43);
      float viewDistance=length(vViewPosition);
      float nearField=1.-smoothstep(15.,48.,viewDistance);
      vec2 panes=chartUV*152.;
      vec2 coord=abs(fract(panes+.5)-.5);
      vec2 pixel=max(fwidth(panes)*.65,vec2(.00015));
      vec2 paths=1.-smoothstep(vec2(.016)-pixel,vec2(.016)+pixel,coord);
      vec2 ribs=1.-smoothstep(vec2(.007)-pixel,vec2(.007)+pixel,coord);
      vec2 subcoord=abs(fract(panes*4.+.5)-.5);
      vec2 thread=(1.-smoothstep(vec2(.006)-pixel*3.,vec2(.006)+pixel*3.,subcoord))*max(vec2(0.),1.-pixel*21.);
      float variation=fract(dot(floor(4.*panes),vec2(.751,.342)));
      vec3 glass=mix(vec3(.002,.035,.085),vec3(.013,.135,.195),variation*.64+noise.b*.29);
      vec2 wires=abs(fract(panes*vec2(12.,27.)+.5)-.5);
      vec2 fiber=(1.-smoothstep(vec2(.032)-pixel*16.,vec2(.032)+pixel*16.,wires))*max(vec2(0.),1.-pixel*28.);
      glass+=vec3(.011,.046,.046)*max(fiber.x*.58,fiber.y*.46);
      glass+=vec3(.048,.11,.14)*step(.472,subcoord.x)*step(.412,subcoord.y)*nearField;
      glass+=vec3(.035,.09,.12)*max(thread.x,thread.y);
      glass=mix(glass,vec3(.91,.77,.44),max(paths.x,paths.y)*.88);
      glass=mix(glass,vec3(.033,.14,.19),max(ribs.x,ribs.y));
      vec3 dir=normalize(point);
      float high=texture2D(grain,vec2(point.x-point.y*.47,point.z+point.y*.52)*.031).g;
      float pores=texture2D(grain,vec2(point.x-point.y*.34,point.z+point.y*.53)*1.17).b;
      vec3 ash=vec3(.21,.124,.212);
      vec3 powder=vec3(.916,.524,.48);
      vec3 tint=mix(vec3(.84,.72,.96),vec3(1.,.966,.995),smoothstep(-.8,.76,dir.z));
      tint=mix(tint,vec3(1.075,.82,.666),smoothstep(.45,.93,dir.x));
      tint=mix(tint,vec3(.64,.85,1.12),smoothstep(.4,.96,-dir.x));
      tint=mix(tint,vec3(.83,1.,.92),smoothstep(.48,.88,-dir.y));
      vec3 pink=mix(ash,powder,clamp(noise.r*1.14+high*.51-.315,.015,.99));
      pink*=tint*(.67+noise.b*.35+pores*.19);
      pink*=.93+.105*smoothstep(.13,.78,high+sin(7.*high+noise.r*2.)*.07);
      vec3 edge=vec3(.13,.88,.77)*smoothstep(.27,.49,loess)*(1.-smoothstep(.49,.56,loess));
      diffuseColor.rgb=mix(glass,pink,dusty)+edge*.22;
      totalEmissiveRadiance+=glass*(1.-dusty)*.21;
    `).replace('#include <specularmap_fragment>',`
      float specularStrength=mix(.42,.011,dusty);
    `).replace('#include <normal_fragment_maps>',`
      // The grain texture stores physical elevation separately from color.
      float grainHeight=.047*noise.g+.007*pores;
      vec2 gradient=vec2(dFdx(grainHeight),dFdy(grainHeight))/max(vec2(.006),vec2(length(dFdx(point)),length(dFdy(point))));
      normal=perturbNormalArb(-vViewPosition,normal,clamp(gradient,vec2(-.54),vec2(.54))*dusty*nearField,faceDirection);
    `).replace('#include <envmap_fragment>',`
      vec3 glance=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec3 stars=texture2D(firmament,vec2(.5+atan(-glance.y,glance.x)/6.2831853,.5+asin(clamp(glance.z,-1.,1.))/3.14159265)).rgb;
      float edgeFactor=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      float facing=clamp(dot(glance,dir)*4.,0.,1.);
      outgoingLight+=((.07+.49*edgeFactor)*stars*stars+vec3(.018,.071,.115)*edgeFactor)*facing*(1.-dusty);
      float contact=clamp(1.-length(point-shade.xyz)/max(shade.w,.01),0.,1.);
      outgoingLight*=1.-.63*contact*contact;
      float haze=smoothstep(21.,140.,viewDistance);
      outgoingLight=mix(outgoingLight,vec3(.182,.122,.197),.39*haze);
    `);
  };
  return material;
}
export class Moon {
  constructor(scene,grain,renderer,sky) {
    this.scene=scene;
    this.renderer=renderer;
    this.charts=[];
    this.ambient={value:new T.Vector4()};
    this.patches=[];
    this.box=new T.Box2();
    this.tick=0;
    for(let f=0;f<6;f++) {
      const mask=new T.DataTexture(null,SIDE,SIDE,T.RedFormat);
      mask.magFilter=mask.minFilter=T.LinearFilter;
      const source=new T.DataTexture(null,SIDE,SIDE,T.RedFormat);
      const mat=groundPaint(mask,grain,sky,this.ambient);
      this.charts.push({mask,mat,source});
      for(let y=0;y<DIV;y++) for(let x=0;x<DIV;x++) {
        this.patches.push({x,y,f,n:direction(f,(x+.5)/DIV,(y+.5)/DIV),mat});
      }
    }
  }
  stream(up,lift) {
    // Include the horizon even when the pilot is on a shuttle.
    const span=Math.min(254,Math.sqrt(2*R*(12+lift))+52);
    if(this.last&&Math.abs(span-this.span)<5&&this.last.distanceToSquared(up)<(6/R)**2) return;
    this.last=up.clone();this.span=span;
    this.tick++;
    for(const p of this.patches) {
      const visible=up.distanceToSquared(p.n)<(span/R)**2;
      if(visible&&!p.mesh) {
        p.mesh=new T.Mesh(patchGeometry(p.f,p.x,p.y),p.mat);
        p.mesh.receiveShadow=true;
        this.scene.add(p.mesh);
      }
      if(!p.mesh) continue;
      p.mesh.visible=visible;
      if(visible) p.seen=this.tick;
      // Evict distant geometry. Textures are permanent, preserving progress.
      else if(this.tick-p.seen>9) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh=null;
      }
    }
  }
  update(s,up,lift,span) {
    this.stream(up,lift);
    const p=ground(up,lift);
    this.ambient.value.set(p.x,p.y,p.z,span);
    if(s.revision===this.revision&&s===this.surface) return;
    const rebind=s!==this.surface||this.initial!==s.initial;
    for(let f=0;f<this.charts.length;f++) {
      const {mask,source}=this.charts[f],b=s.rects[f];
      if(rebind) {
        source.image.data=mask.image.data=s.mask.subarray(f*AREA,(f+1)*AREA);
        mask.needsUpdate=true;
      } else if(b) {
        // Three r180's updateRanges only supports RGBA. CPU-to-texture
        // region copies handle R8 without allocating an RGBA staging copy.
        this.box.min.set(b.x,b.y);this.box.max.set(b.x1,b.y1);
        this.renderer.copyTextureToTexture(source,mask,this.box,this.box.min);
      }
      s.rects[f]=null;
    }
    this.revision=s.revision;
    this.initial=s.initial;
    this.surface=s;
  }
}

export function meshFactory(art) {
  const mat=suitPaint(art.sky),palette=[mat];
  function mesh(key,parent,x=0,y=0,z=0) {
    if(!art.meshes.has(key)) throw Error('Missing geometry: '+key);
    const o=new T.Mesh(art.meshes.get(key),mat);
    o.position.set(x,-y,z);
    o.castShadow=o.receiveShadow=true;
    o.name=key;
    parent.add(o);
    return o;
  }
  mesh.finish=id=>palette[id]??=suitPaint(art.sky,id);
  return mesh;
}
