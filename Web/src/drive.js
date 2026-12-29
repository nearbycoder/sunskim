import {Quaternion} from 'three';
import {deckHeight,installationNear} from './freight.js';
import {V,PI,R,arc,distance,clamp,ease,offset,nearby,tangent,forward,height} from './world.js';
import {reach,speed,boost,handling,jetTime,jetRegen} from '../../Campaign/rules.js';

export const wing=v=>v===2||v===6;
export const hull=[.34,1.03,1.52,.86,1.16,1.63,1.78];
const turnSpeed=[0,1.91,0,2.44,1.54,1.49,0];
const q=new Quaternion();
export function aim(s) {
  const range=reach(s.grade,s.tool,s.vehicle);
  const m=s.vehicle?range*(s.velocity.dot(s.front)<-.2?-.64:1):
    clamp((1.73+s.lift)/Math.tan(clamp(-s.pitch,.01,1.48)),.37,range);
  s.target=offset(s.up,s.front,m);
}
export function beginFlight(s,to,look,label) {
  const length=distance(s.up,to);
  s.flight={a:s.up.clone(),to,look,label,progress:0,duration:1.1+length/(32+.43*s.grade),
    start:s.lift,end:Math.min(46,7.6+length*.102),front:s.front.clone()};
  s.velocity.setScalar(0);
  s.working=s.flying=false;
  s.scanTime=0;
  s.buffer=0;
}
function followFlight(s,t) {
  const j=s.flight;
  j.progress=Math.min(1,j.progress+t/j.duration);
  if(j.progress>=1) {
    s.warp(j.to,j.look);
    s.notice('travel',j.label);
    return;
  }
  const u=j.progress*j.progress*(3-2*j.progress);
  s.up=arc(j.a,j.to,u);
  s.lift=j.start*(1-u)+Math.sin(Math.PI*j.progress)*j.end;
  const d=tangent(j.to,s.up);
  if (d.lengthSq()<.2) d.copy(forward(s.up));
  const projected=tangent(s.front,s.up);
  const angle=Math.atan2(projected.clone().cross(d).dot(s.up),projected.dot(d));
  s.front.copy(projected).applyAxisAngle(s.up,angle*ease(5,t));
  s.pitch+=(-.52-s.pitch)*ease(5,t);
  s.climb=0;
  aim(s);
}
export function move(s,i,t,turn) {
  if (s.flight) {followFlight(s,t);return;}
  const up=s.up,f=s.front,v=s.velocity,rig=s.vehicle;
  const hover=wing(rig),wheels=rig&&!hover;
  const grounded=s.lift<=(s.floor||0)+.001&&s.climb<=0;
  const x=i.x||0,y=i.y||0,control=handling(s.grade,s.ranks);
  const steer=wheels?x*turnSpeed[rig]*(1+.48*(control-1))*t:0;
  f.applyAxisAngle(up,-turn-steer);
  const intent=f.clone().multiplyScalar(y).addScaledVector(s.right,wheels?0:x).clampLength(0,1);
  const response=wheels?6.75:hover?7.8:grounded?20.5:8;
  const brake=rig?8.9:grounded?23:3.7;
  const limit=speed(s.grade,s.ranks,rig)*(i.run?boost(s.grade,s.ranks,rig):1);
  const factor=ease((intent.lengthSq()>.00001?response:brake)*control,t);
  v.lerp(intent.multiplyScalar(limit),factor);
  if(v.lengthSq()<1e-5) v.setScalar(0);
  const next=offset(up,v,t);
  const works=installationNear(s,next);
  for(const b of works.length?nearby(next).concat(works):nearby(next)) {
    if(s.lift>b.tall+.15||(rig&&b.tall<1)) continue;
    const angle=(b.radius+hull[rig])/R;
    if(b.n.distanceToSquared(next)>=angle*angle) continue;
    let normal=tangent(next,b.n);
    if(normal.lengthSq()<.5) normal=forward(b.n);
    next.copy(b.n).multiplyScalar(Math.cos(angle)).addScaledVector(normal,Math.sin(angle)).normalize();
    v.addScaledVector(normal,-Math.min(normal.dot(v),0));
  }
  // Parallel transport orientation across seams and the antipode.
  q.setFromUnitVectors(up,next);
  f.applyQuaternion(q).projectOnPlane(next).normalize();
  v.applyQuaternion(q).projectOnPlane(next);
  s.travel+=v.length()*t;
  s.lean+=(x-s.lean)*ease(9*control,t);
  s.kick*=Math.exp(-13*t);
  if(grounded) {
    s.grace=.105;
    s.jet=Math.min(1,s.jet+t*jetRegen(s.grade,s.ranks));
  } else s.grace-=t;
  if(s.buffer>0&&s.grace>0) {
    s.climb=rig?5.66:4.68;
    s.grace=s.buffer=0;
    s.cooldown=.18;
    s.notice('jump');
  }
  s.buffer-=t;s.cooldown-=t;
  s.flying=!!(i.hold&&(hover||(!rig&&s.grade>=2))&&s.jet>0&&s.cooldown<=0&&s.lift<65);
  if(s.flying) {
    s.climb=Math.min(7.1,s.climb+9.4*t);
    s.jet=Math.max(0,s.jet-t/jetTime(s.grade,s.ranks,rig));
  } else s.climb-=t*(rig?7.7:6.1);
  s.floor=deckHeight(s,next);
  if(grounded&&s.climb<=0) s.lift=s.floor;
  else if(!grounded) s.lift+=clamp(height(up)-height(next),-.32,.32);
  s.lift+=s.climb*t;
  if(s.lift<=s.floor) {
    if(s.climb<-1.85) s.kick=clamp(-s.climb/5.2,0,1.4);
    s.lift=s.floor;s.climb=0;
  }
  s.up=next;
  aim(s);
}
