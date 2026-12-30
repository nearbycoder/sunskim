// Drive a real campaign using public game actions. This pilot chooses dusty
// tiles directly and steers around obstacles itself. The rendered pilots read
// the scanner ring. No changes to credits, equipment, position or mask.
import {Shift} from '../src/shift.js';
import {distance,clamp,plotAt,cellAt} from '../src/world.js';
import {route} from '../src/navigation.js';
import {encode,decode} from '../src/save.js';

export async function drive({until=72,seed=1,style='mixed',onStep,onResume,onGrade,traceGrade}={}) {
  let rng=seed,random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
  let s=new Shift(),longestDry=0,lastDry=0,longestLeg=0,belts=0,stations=0,totalBelts=0;
  let lastHop=-99,avoidance=0,side=1,prev=0,grade=0,target,routeTime=-1,idle=0,hops=0,loads=0,misses=0,ferry=0,saveCount=0;
  const interval=.1;
  const records=[];
  function advance(i={},t=interval) {s.advance(i,t);}
  function rest(seconds) {
    while(seconds>.0001) {const dt=Math.min(interval,seconds);advance({},dt);seconds-=dt;}
  }
  function unload() {
    rest(.2+random()*.45);
    if(style==='freight'&&!s.near&&!s.remoteReady) {
      const build=s.buildPlan;
      if(!build.belt&&s.kits.belt&&s.build('belt')) belts++;
      else if(!build.relay&&s.kits.relay&&s.build('relay')) stations++;
      if(s.inlet>=0&&s.core>=0) s.interact();
      if(s.inlet>=0&&s.interact()) totalBelts++;
      if(!s.load) {
        while(!s.credits&&!s.autoFit&&s.freight) advance();
        if(!s.autoFit) s.toggleFit();
        target=null;
        return;
      }
    }
    if(!s.near&&!s.remoteReady) {
      s.recall();
      let ride=0;
      while(s.flight) {advance();ferry+=interval;ride+=interval;}
      longestLeg=Math.max(longestLeg,ride);
      rest(.15+random()*.4);
    }
    if(!s.ship(!s.near&&s.remoteReady)) throw Error('Cargo did not settle');
    loads++;
    if(loads===1) s.toggleFit();
    if(!s.remoteReady&&s.bookmark) {
      rest(.25+random()*.35);
      s.recall();
    }
    target=null;
  }
  while(!s.done && s.grade<until && s.elapsed<24*3600) {
    if(onStep) await onStep(s);
    if(s.elapsed-prev>1160) {
      console.log('long grade',s.grade,Math.round(s.elapsed-prev),s.surface.cleaned,s.load,s.near,s.full,s.lift,s.travel,s.velocity.length(),hops,idle,target?distance(s.up,target.n):0,s.up.toArray(),s.front.toArray());
      break;
    }
    if(s.full) {unload();continue;}
    if(s.core>=0) s.interact();
    const last=s.surface.remaining;
    const now=s.elapsed;
    if(!target || now>routeTime || !s.surface.tileLeft[target.i] || distance(s.up,target.n)<3) {
      target=route(s,now-s.lastGain>2);
      if(!target) throw Error('No more goals, game unfinished');
      routeTime=now+1.4+random()*1.5;
      if(distance(s.up,target.n)>100&&now-s.lastGain>3.2&&now-lastHop>15) {
        const go=plotAt(cellAt(target.n));
        if(s.load) unload();
        lastHop=s.elapsed;
        if(!s.travelTo(go)) throw Error('Map refused a legal flight');
        idle=0;hops++;target=null;
        rest(.5+random()*.6);
        continue;
      }
    }
    if(traceGrade===String(s.grade+1)&&Math.floor((now-prev)*10)%80===0)
      console.log('steer',Math.floor(now-prev),s.plot,Math.round(s.velocity.length()),s.up.toArray().map(x=>Math.round(x*300)).join('/'),s.lift.toFixed(1),
        Math.round(distance(s.up,target.n)),s.surface.tileLeft[target.i],target.i,s.surface.cleaned,Math.round(misses));
    const yaw=Math.atan2(target.n.dot(s.right),target.n.dot(s.front));
    const jammed=idle>.8 || s.velocity.length()<1.5;
    if((s.velocity.length()<1.25&&idle>.4||idle>3.4)&&now>avoidance+.8) {
      side=random()<.5?1:-1;
      avoidance=now+1.2;
    }
    const turn=now<avoidance?interval*(now>avoidance-.78?.4:2.8)*side:clamp(yaw,-interval*3.1,interval*3.1);
    const throttle=Math.abs(yaw)>.9?.64:1;
    advance({fire:true,y:throttle,yaw:turn,jump:jammed&&s.lift<.1,hold:jammed&&s.lift<3.25,run:idle>1.1});
    if(last===s.surface.remaining) {
      idle+=interval;misses+=interval;lastDry=Math.max(lastDry,idle);longestDry=Math.max(longestDry,idle);
    }
    else idle=0;
    if(s.grade>grade) {
      grade=s.grade;
      const progress=s.surface.percent;
      const seconds=+(s.elapsed-prev).toFixed(2);
      const record={grade,minutes:+(seconds/60).toFixed(3),time:+s.elapsed.toFixed(2),clean:+progress.toFixed(3),
        kit:s.label,shipments:s.trips,ranks:s.purchased,core:s.coreCount,unproductive:+misses.toFixed(1),flight:+ferry.toFixed(1),hops,longestDry:+lastDry.toFixed(1),beltLoads:totalBelts};
      lastDry=0;
      records.push(record);
      onGrade?.(record,s);
      prev=s.elapsed;
      const slots=s.roster.filter(id=>style==='boots'?id<8:style==='wheels'?(id===8||id===10||id===11||id===12):true);
      const slot=slots.at(-1);
      if(slot!==undefined && slot!==s.slot && !s.choose(slot)) {unload();s.choose(slot);}
      if(grade%6===0) {
        const state=encode(s),newGame=new Shift();
        if(!decode(newGame,state)) throw Error('Invalid resumption on grade '+grade);
        if(onResume) await onResume(s,newGame);
        s=newGame;saveCount++;
      }
    }
    if(s.held+s.sent+s.freight!==s.surface.cleaned) throw Error('Lost cargo');
    if(s.grade*420>s.elapsed+.05) throw Error('Filter limit exceeded');
    if(s.fees&&s.surface.percent<97) throw Error('Early remote shipment');
  }
  if(s.done&&(s.elapsed<8*3600||s.purchased<2304||s.surface.remaining)) throw Error('Campaign incomplete');
  const data={scenario:style,seed,grade:s.grade,total:s.surface.total,cleared:s.surface.cleaned,elapsed:+s.elapsed.toFixed(2),
    longestDry:+longestDry.toFixed(2),longestRide:+longestLeg.toFixed(2),belts,stations,beltLoads:totalBelts,
    purchases:s.purchased,held:s.held,inTransit:s.freight,shipped:s.sent,remoteFees:s.fees,fastest:Math.min(...records.map(r=>r.minutes)),
    slowest:Math.max(...records.map(r=>r.minutes)),saveCount,records};
  return {data,shift:s};
}
