import * as T from 'three';
import { SIDE, AREA, direction, cellAt, ground, slope } from './world.js';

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
    for (let i=0;i<nv;i++) {
      for (let k=0;k<3;k++) colors[i*3+k]=linear[rgba[4*i+k]];
      finish[i]=rgba[4*i+3];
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
    geometry.setIndex(new T.BufferAttribute(index,1));
    geometry.computeBoundingSphere();
    meshes.set(key,geometry);
  }
  if (at+800!==raw.byteLength) throw Error('Invalid courier timeline');
  const track=Array.from({length:100},(_,i)=>[data.getFloat32(at+i*8,true)*.01,data.getFloat32(at+i*8+4,true)]);
  return {meshes,track};
}

export function suitPaint() {
  const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:44,specular:0x363e45});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float finish; varying float vFinish;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vFinish=finish;');
    shader.fragmentShader='varying float vFinish;\n'+shader.fragmentShader.replace('#include <lights_phong_fragment>',`
      #include <lights_phong_fragment>
      float rough = vFinish>200.0 ? .35 : vFinish/200.0;
      material.specularStrength = mix(1.6,.24,rough);
      material.specularShininess = 9.+86.*(1.-rough)*(1.-rough);
      totalEmissiveRadiance += diffuseColor.rgb*max(0.,(vFinish-200.)/12.);
      float edge = 1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      totalEmissiveRadiance += vec3(.08,.16,.25)*pow(edge,3.)*(1.-rough);
    `);
  };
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
        gl_FragColor=vec4(texture2D(pano,uv).rgb,1.);
      }`
  });
  const sky=new T.Mesh(new T.SphereGeometry(165,44,26),material);
  sky.frustumCulled=false;
  sky.renderOrder=-100;
  return sky;
}

// Mask gutters sample the neighbouring face. Bilinear filtering remains
// continuous even when the brush crosses a chart edge at a shallow angle.
function chart(f) {
  const vertices=[],normals=[],uv=[],tri=[];
  const N=64;
  for (let j=0;j<=N;j++) for (let i=0;i<=N;i++) {
    const n=direction(f,i/N,j/N);
    vertices.push(...ground(n).toArray());
    normals.push(...slope(n,.3).toArray());
    uv.push(i/N,j/N);
    if (i<N && j<N) {
      const a=j*(N+1)+i, b=a+N+1;
      tri.push(a,b,a+1,a+1,b,b+1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(tri);
  return g;
}
function groundPaint(mask,grain) {
  const material=new T.MeshPhongMaterial({color:0xffffff,specular:0x8bd4d8,shininess:66});
  material.onBeforeCompile=shader=>{
    shader.uniforms.layer={value:mask};
    shader.uniforms.grain={value:grain};
    shader.vertexShader='varying vec2 chartUV; varying vec3 point;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      chartUV=uv; point=position;`);
    shader.fragmentShader='varying vec2 chartUV; varying vec3 point; uniform sampler2D layer, grain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      vec3 d=abs(normalize(point));
      vec3 w=pow(d,vec3(5.));
      w/=dot(w,vec3(1.));
      vec3 noise=texture2D(grain,point.yz*.135).rgb*w.x+texture2D(grain,point.zx*.135).rgb*w.y+texture2D(grain,point.xy*.135).rgb*w.z;
      float loess=texture2D(layer,(chartUV*${SIDE}.+1.)/${SIDE+2}.).r;
      float dusty=smoothstep(.36,.64,loess+(noise.r-.5)*.68+(noise.g-.5)*.27);
      vec2 panes=chartUV*12.;
      vec2 coord=abs(fract(panes+.5)-.5);
      vec2 pixel=max(fwidth(panes)*.65,vec2(.00015));
      vec2 paths=1.-smoothstep(vec2(.016)-pixel,vec2(.016)+pixel,coord);
      vec2 ribs=1.-smoothstep(vec2(.007)-pixel,vec2(.007)+pixel,coord);
      vec2 subcoord=abs(fract(panes*4.+.5)-.5);
      vec2 thread=(1.-smoothstep(vec2(.006)-pixel*3.,vec2(.006)+pixel*3.,subcoord))*max(vec2(0.),1.-pixel*21.);
      float variation=fract(dot(floor(4.*panes),vec2(.751,.342)));
      vec3 glass=mix(vec3(.008,.096,.165),vec3(.016,.23,.26),variation*.37+noise.b*.55);
      glass+=vec3(.035,.09,.12)*max(thread.x,thread.y);
      glass=mix(glass,vec3(.91,.77,.44),max(paths.x,paths.y)*.88);
      glass=mix(glass,vec3(.033,.14,.19),max(ribs.x,ribs.y));
      vec3 pink=mix(vec3(.405,.31,.438),vec3(.934,.682,.731),noise.r);
      pink*=.82+noise.g*.36;
      diffuseColor.rgb=mix(glass,pink,dusty);
      totalEmissiveRadiance+=glass*(1.-dusty)*.19;
    `).replace('#include <specularmap_fragment>',`
      float specularStrength=mix(.46,.004,dusty);
    `);
  };
  return material;
}
export class Moon {
  constructor(scene,grain) {
    this.charts=Array.from({length:6},(_,f)=>{
      const n=SIDE+2, data=new Uint8Array(n*n);
      const mask=new T.DataTexture(data,n,n,T.RedFormat);
      mask.magFilter=mask.minFilter=T.LinearFilter;
      const mesh=new T.Mesh(chart(f),groundPaint(mask,grain));
      mesh.receiveShadow=true;
      scene.add(mesh);
      const index=new Uint16Array(n*n);
      for (let j=-1;j<=SIDE;j++) for (let i=-1;i<=SIDE;i++) {
        index[(j+1)*n+i+1]=i<0||j<0||j===SIDE||i===SIDE
          ?cellAt(direction(f,(i+.5)/SIDE,(j+.5)/SIDE)):f*AREA+j*SIDE+i;
      }
      return {data,mask,index};
    });
  }
  update(s) {
    if (s.revision===this.revision) return;
    for (const {data,mask,index} of this.charts) {
      let changed=false;
      for (let i=0;i<index.length;i++) {
        const v=s.mask[index[i]];
        if (data[i]!==v) {data[i]=v;changed=true;}
      }
      if (changed || this.revision===undefined) mask.needsUpdate=true;
    }
    this.revision=s.revision;
  }
}

export function meshFactory(art) {
  const mat=suitPaint();
  return function mesh(key,parent,x=0,y=0,z=0) {
    const o=new T.Mesh(art.meshes.get(key),mat);
    o.position.set(x,-y,z);
    o.castShadow=o.receiveShadow=true;
    o.name=key;
    parent.add(o);
    return o;
  };
}
