import { Vector3 } from 'three';
import { ground } from './world.js';
import { chassis } from './rig.js';

// Keep the camera outside the suit and cockpit. Fade only surfaces between
// the lens and subject. The shadow pass and movement collision stay intact.
export class CameraCover {
  constructor(solid) {
    this.feet={value:new Vector3()};
    this.head={value:new Vector3()};
    this.radius={value:0};
    this.reach={value:0};
    this.paint=this.material(solid);
  }
  material(solid) {
    const {feet,head,radius,reach}=this;
    const paint=solid.clone();
    paint.transparent=true;
    paint.customProgramCacheKey=()=>solid.customProgramCacheKey()+'-cover';
    paint.onBeforeCompile=shader=>{
      solid.onBeforeCompile(shader);
      Object.assign(shader.uniforms,{pilotFoot:feet,pilotHead:head,pilotWidth:radius,pilotReach:reach});
      shader.fragmentShader='uniform vec3 pilotFoot, pilotHead; uniform float pilotWidth, pilotReach;\n'+
        shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        float cut=smoothstep(.29,.56,vViewPosition.z);
        if(pilotWidth>0. && vViewPosition.z<max(pilotHead.z,pilotFoot.z)+pilotReach+.25) {
          // Find the closest point on the projected pilot. Interpolating
          // reciprocal depth keeps obstacles beyond the suit visible.
          vec2 foot=pilotFoot.xy/pilotFoot.z;
          vec2 span=pilotHead.xy/pilotHead.z-foot;
          vec2 p=vViewPosition.xy/vViewPosition.z-foot;
          float t=clamp(dot(p,span)/max(.00001,dot(span,span)),0.,1.);
          float depth=1./mix(1./pilotFoot.z,1./pilotHead.z,t);
          float separation=length(p-span*t)*vViewPosition.z;
          float edge=smoothstep(pilotWidth,pilotWidth+.52,separation);
          edge*=smoothstep(.13,.43,vViewPosition.z/depth);
          float behind=smoothstep(.025,.25,vViewPosition.z-depth-pilotReach);
          cut=min(cut,max(edge,behind));
        }
        diffuseColor.a*=cut;
        if(diffuseColor.a<.005) discard;
        `);
    };
    return paint;
  }
  update(s,camera) {
    const size=chassis[s.vehicle]?.sizeCm;
    const foot=this.feet.value.copy(ground(s.up,s.lift+.2));
    const head=this.head.value.copy(foot).addScaledVector(s.up,size?size[2]/100-.3:1.6);
    if(size) {
      // The diagonal reaches 80% of the wheelbase. Leave depth for the
      // nose and brush heads as the view approaches vertical.
      foot.addScaledVector(s.front,size[0]*.004);
      head.addScaledVector(s.front,-size[0]*.004);
    }
    for(const v of [foot,head]) v.applyMatrix4(camera.matrixWorldInverse).negate();
    this.reach.value=size?size[0]*.00135:0;
    const first=!s.vehicle&&s.view===1&&!s.flight;
    this.radius.value=first||Math.min(foot.z,head.z)<.1?0:size?size[1]/200+.16:.57;
  }
}
