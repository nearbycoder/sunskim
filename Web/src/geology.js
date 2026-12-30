import * as T from 'three';
import {V,R,rocks,forward,clamp} from './world.js';
import {socket} from './rig.js';

// Fracture a solid along oblique planes, then chip the exposed faces along
// two tilted bedding directions. The same direction gives the same vertex
// for adjacent triangles. Geometric creases stay sharp under grazing light.
function basalt(seed,coarse=false) {
  const mesh=new T.IcosahedronGeometry(1,coarse?2:6);
  const p=mesh.attributes.position,col=new Float32Array(p.count*3);
  const planes=[];
  for(let i=0;i<13;i++) {
    const a=i*2.4+seed*4.81;
    const z=Math.sin(81.15*(i+seed))*.84;
    const n=V(Math.cos(a),Math.sin(a),z).normalize();
    planes.push([n,.68+.29*Math.abs(Math.sin(i*24.378+seed))]);
  }
  const n=V();
  for(let i=0;i<p.count;i++) {
    n.fromBufferAttribute(p,i).normalize();
    let scale=1;
    for(const [normal,span] of planes) {
      const d=n.dot(normal);
      if(d>0) scale=Math.min(scale,span/d);
    }
    let {x,y,z}=n.multiplyScalar(scale);
    const layer=.22*x+(.16+seed*.09)*y+z+.035*Math.sin(9*x-2*y);
    const crack=(a,w)=>Math.max(0,1-Math.abs(Math.cos(a))*w)**2;
    const split=crack(10*layer+.42*Math.sin(3*y+x),3.4);
    const nick=crack(7*x-2*y-3*z+.4*Math.sin(5*y)+seed,4.7);
    const irregular=.033*Math.sin(28*x-3*y+49*z)*Math.cos(55*y+seed)+.023*Math.sin(12*x-5*z);
    const shear=1+irregular-.072*split-.12*nick;
    const top=.74-.19*y+.085*x+irregular*.56;
    z=Math.min(z*shear,top);
    p.setXYZ(i,x*shear+.11*z,y*shear,z*1.08);
    const polish=.59+.29*clamp(z+.28,0,1)+irregular*2.3-.22*split-.37*nick;
    const fleck=.09*Math.sin(17*layer+seed);
    col[i*3]=polish+fleck; col[i*3+1]=polish+.56*fleck; col[i*3+2]=polish+.23*fleck;
  }
  mesh.setAttribute('color',new T.BufferAttribute(col,3));
  mesh.computeVertexNormals();
  return mesh;
}

function mineral(grain) {
  const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:11,specular:0x2e2933,bumpMap:grain});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 stonePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      stonePoint=position;
    `);
    shader.fragmentShader='varying vec3 stonePoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=stonePoint;
      vec2 strata=vec2(p.x-.73*p.y,p.z+.21*p.x+.27*p.y);
      vec3 a=texture2D(bumpMap,strata*vec2(.52,1.21)).rgb;
      vec3 b=texture2D(bumpMap,vec2(p.y+.42*p.z,p.x-.34*p.z)*3.84).rgb;
      float vein=abs(sin(19.*strata.y+3.62*a.r+.54*b.r+1.21*sin(strata.x*6.4)));
      float split=1.-smoothstep(.02,.19,vein);
      float veinEdge=smoothstep(.14,.19,vein)*(1.-smoothstep(.19,.26,vein));
      float closeView=1.-smoothstep(10.,33.,length(vViewPosition));
      float fleck=smoothstep(.59,.77,b.b);
      diffuseColor.rgb*=.49+a.r*.74+b.g*.36;
      diffuseColor.rgb*=1.-.52*split*closeView;
      diffuseColor.rgb+=vec3(.19,.147,.104)*closeView*(.83*fleck+veinEdge*.42);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.41,.269,.274),.36*smoothstep(.41,.88,p.z));
    `).replace('#include <normal_fragment_maps>',`
      float relief=.067*a.g+.008*b.b-.019*split;
      vec2 dh=vec2(dFdx(relief),dFdy(relief))/max(vec2(.003),vec2(length(dFdx(stonePoint)),length(dFdy(stonePoint))));
      normal=perturbNormalArb(-vViewPosition,normal,clamp(dh,vec2(-.56),vec2(.56))*closeView,faceDirection);
    `);
  };
  return mat;
}
export class Outcrops {
  constructor(scene,grain,cover) {
    const mat=cover.material(mineral(grain)),temp=new T.Object3D();
    this.batches=Array.from({length:4},(_,i)=>{
      const rock=new T.InstancedMesh(basalt(i+1,i===3),mat,i===3?840:256);
      rock.frustumCulled=false;
      rock.receiveShadow=rock.castShadow=true;
      scene.add(rock);
      return rock;
    });
    this.stones=rocks.map(({n,size,tall,yaw,color},i)=>{
      socket(temp,n,forward(n),tall*.17);
      temp.rotateZ(yaw);
      temp.rotateY(.115*Math.sin(i*33));
      temp.scale.set(size,size*.89,tall*.96);
      temp.updateMatrix();
      const matrix=temp.matrix.clone();
      const hue=new T.Color(0x4d4958).lerp(new T.Color(0xb48870),color*.78);
      return {n,matrix,hue,size,yaw,variant:i%3};
    });
    this.temp=temp;
  }
  update(s) {
    if(this.local&&this.local.distanceToSquared(s.up)<(4/R)**2) return;
    this.local=s.up.clone();
    const batches=this.batches;
    for(const mesh of batches) mesh.count=0;
    const set=(m,transform,hue)=>{
      if(m.count>=m.instanceMatrix.count) return;
      m.setMatrixAt(m.count,transform);
      m.setColorAt(m.count++,hue);
    };
    for(const stone of this.stones) {
      const {n,variant,matrix,hue,yaw,size}=stone,d=n.distanceToSquared(s.up);
      if(d>(132/R)**2) continue;
      set(batches[d<(49/R)**2?variant:3],matrix,hue);
      if(d>(36/R)**2) continue;
      const temp=this.temp;
      // Low fragments lie below the boot sole clearance, outside the main
      // collision radius. The distant pass drops them entirely.
      for(let j=0;j<4;j++) {
        const a=yaw+2.4*j,r=size*(.92+.31*Math.abs(Math.cos(79*a)));
        const dir=forward(n).applyAxisAngle(n,a);
        const v=n.clone().addScaledVector(dir,r/R).normalize();
        socket(temp,v,dir,.016);
        const w=.065+.21*Math.abs(Math.sin(15*a));
        temp.scale.set(w,w*.68,w*.43);
        temp.rotateZ(yaw+2*a);
        temp.updateMatrix();
        set(batches[3],temp.matrix,hue);
      }
    }
    for(const mesh of batches) {
      mesh.visible=!!mesh.count;
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor) mesh.instanceColor.needsUpdate=true;
    }
  }
}
