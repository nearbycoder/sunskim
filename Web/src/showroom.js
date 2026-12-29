// Loaded only on demand by the public garage. Use the in-game meshes, mounting
// points, enamel shader and paint catalog. This view never reads the game save.
import * as T from 'three';
import {readFleet,meshFactory} from './art.js';
import {Vehicle} from './rig.js';
import {finishes} from '../../Campaign/paint.js';

async function assets() {
  const [sky,response]=await Promise.all([
    new T.TextureLoader().loadAsync('./play/assets/sky.webp'),
    fetch('./play/assets/fleet.bin')
  ]);
  if(!response.ok) throw Error('Missing gallery models');
  const raw=await response.arrayBuffer();
  const bytes=new Uint8Array(raw)[0]===83?raw:
    await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  sky.wrapS=T.RepeatWrapping;
  return {sky,...readFleet(bytes)};
}

export async function showroom(dialog,items) {
  const query=s=>dialog.querySelector(s);
  const canvas=query('canvas'),palette=query('#palette'),status=query('#model-status');
  if(!window.WebGL2RenderingContext) throw Error('WebGL 2 unavailable');
  const mesh=meshFactory(await assets());
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  const camera=new T.PerspectiveCamera(31,1,.02,100);
  camera.up.set(0,0,1);
  const scene=new T.Scene(),body=new T.Group();
  scene.add(body);
  const light=(x,y,z,color,intensity)=>{
    const source=new T.DirectionalLight(color,intensity);
    source.position.set(x,y,z);
    scene.add(source);
    return source;
  };
  const key=light(4,-3,7,0xffe4bd,2.84);
  key.castShadow=true;
  key.shadow.mapSize.setScalar(1024);
  key.shadow.normalBias=.005;
  key.shadow.bias=-.00032;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  light(-3,5,2.5,0x89e9ff,2.65);
  light(-2,-4,2,0x96acff,.98);
  const ambient=new T.HemisphereLight(0xd2e7ff,0xa59ac1,1.05);
  ambient.position.set(0,0,1);
  scene.add(ambient);
  let current=0,coat=0,yaw=0,pitch=0,radius=1,frame=0,points=[];
  const start={};
  function paint(i) {
    coat=i;
    const finish=finishes[i];
    body.traverse(o=>{if(o.isMesh) o.material=mesh.finish(i);});
    query('#coat-name').textContent=finish.name;
    query('#coat-goal').textContent=finish.label;
    for(const [j,b] of Array.from(palette.children).entries()) {
      b.setAttribute('aria-pressed',String(j===i));
      b.tabIndex=j===i?0:-1;
    }
    request();
  }
  function select(index) {
    current=(index+items.length)%items.length;
    const item=items[current],tool=item.img.startsWith('tool');
    query('#model-name').textContent=item.name;
    query('#model-grade').textContent=(tool?'Hand tool':'Vehicle')+'   /   '+(item.grade?'Grade '+item.grade:'Starting equipment');
    canvas.setAttribute('aria-label','Rotate '+item.name);
    body.clear();
    body.position.set(0,0,0);
    if(tool) {
      mesh(item.img,body);
      mesh(item.img+'spin',body);
    } else {
      const vehicle=new Vehicle(body,mesh,item.model);
      for(const {wheel,side} of vehicle.wheels) if(side<0) wheel.rotation.z=Math.PI;
    }
    const box=new T.Box3().setFromObject(body,true);
    box.getCenter(body.position).negate();
    body.updateMatrixWorld(true);
    // Fit the actual silhouette to landscape and portrait canvases, including
    // long handles and thin wings that have very different aspect ratios.
    points=[];
    radius=0;
    const p=new T.Vector3();
    body.traverse(o=>{
      if(!o.isMesh) return;
      const position=o.geometry.attributes.position;
      for(let i=0;i<position.count;i+=3) {
        p.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld);
        points.push(p.x,p.y,p.z);
        radius=Math.max(radius,p.length());
      }
    });
    const ext=radius*1.08;
    Object.assign(key.shadow.camera,{left:-ext,right:ext,top:ext,bottom:-ext,near:.1,far:20});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias=.004*radius;
    paint(coat);
    reset();
  }
  function reset() {
    yaw=items[current].img.startsWith('tool')?-1.07:-.84;
    pitch=['glider','skimmer'].includes(items[current].img)?.62:.45;
    request();
  }
  function request() {
    if(!frame&&dialog.open) frame=requestAnimationFrame(draw);
  }
  function draw() {
    frame=0;
    if(!dialog.open||!points.length) return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h) return;
    const ratio=Math.min(devicePixelRatio,2,Math.sqrt(2.2e6/(w*h)));
    const px=Math.round(w*ratio),py=Math.round(h*ratio);
    if(canvas.width!==px||canvas.height!==py) renderer.setSize(px,py,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch);
    const fov=Math.tan(camera.fov*Math.PI/360);
    const fy=fov*.92;
    const side=Math.min(.29,((w<490?33:49)+7)/w);
    const fx=fov*camera.aspect*(1-2*side);
    // Fit a frustum to the silhouette. A normal bounding sphere leaves long
    // tools too small, and the centre of a box drifts under perspective.
    let l=Infinity,r=-Infinity,bottom=Infinity,top=-Infinity;
    for(let i=0;i<points.length;i+=3) {
      const x=points[i],y=points[i+1],z=points[i+2],forward=x*a+y*b;
      const depth=forward*c+z*d,across=-x*b+y*a,up=z*c-forward*d;
      l=Math.min(l,across-depth*fx);
      r=Math.max(r,across+depth*fx);
      bottom=Math.min(bottom,up-depth*fy);
      top=Math.max(top,up+depth*fy);
    }
    const distance=Math.max(radius*1.56,(r-l)/(2*fx),(top-bottom)/(2*fy));
    const center=new T.Vector3(-b,a,0).multiplyScalar((l+r)/2)
      .addScaledVector(new T.Vector3(-a*d,-b*d,c),(top+bottom)/2);
    camera.position.set(a*c,b*c,d).multiplyScalar(distance).add(center);
    camera.lookAt(center);
    renderer.render(scene,camera);
    status.hidden=true;
  }
  for(const [i,f] of finishes.entries()) {
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label',f.name);
    button.title=f.name;
    const [main,,trim]=f.panels;
    button.style.setProperty('--main','#'+main);
    button.style.setProperty('--trim','#'+trim);
    button.addEventListener('click',()=>paint(i));
    palette.append(button);
  }
  palette.addEventListener('keydown',e=>{
    const columns=getComputedStyle(palette).gridTemplateColumns.split(' ').length;
    let to=({ArrowRight:coat+1,ArrowLeft:coat-1,ArrowDown:coat+columns,ArrowUp:coat-columns,
      Home:0,End:finishes.length-1})[e.key];
    if(to===undefined) return;
    e.preventDefault();
    to=(to+finishes.length)%finishes.length;
    paint(to);palette.children[to].focus();
  });
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    Object.assign(start,{x:e.clientX,y:e.clientY,yaw,pitch});
  });
  canvas.addEventListener('pointermove',e=>{
    if(!canvas.hasPointerCapture(e.pointerId)||!e.isPrimary) return;
    yaw=start.yaw+(start.x-e.clientX)*5/canvas.clientWidth;
    pitch=T.MathUtils.clamp(start.pitch+(e.clientY-start.y)*3/canvas.clientHeight,-1.46,1.46);
    request();
  });
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Home') reset();
    else if(e.key==='ArrowLeft') yaw+=.18;
    else if(e.key==='ArrowRight') yaw-=.18;
    else if(e.key==='ArrowUp') pitch=Math.min(1.46,pitch+.14);
    else if(e.key==='ArrowDown') pitch=Math.max(-1.46,pitch-.14);
    else return;
    e.preventDefault();request();
  });
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    status.textContent='3D view paused. Waiting for graphics to recover.';
    status.hidden=false;
  });
  canvas.addEventListener('webglcontextrestored',request);
  query('#model-prev').addEventListener('click',()=>select(current-1));
  query('#model-next').addEventListener('click',()=>select(current+1));
  query('#model-reset').addEventListener('click',reset);
  query('.paint-row').hidden=false;
  new ResizeObserver(request).observe(canvas);
  return img=>select(Math.max(0,items.findIndex(k=>k.img===img)));
}
