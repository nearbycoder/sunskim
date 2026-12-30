// Rehearse the same turn rates, camera drags and jumps against both scanner
// versions. This is a simulation clock. The rendered pilots test the real UI.
import {Shift} from '../src/shift.js';
import {route,nextStrip} from '../src/navigation.js';
import {clamp,nearby,R} from '../src/world.js';
import {hull} from '../src/drive.js';
import {GRADES,RANKS,SECONDS} from '../../Campaign/rules.js';
import {strict as assert} from 'node:assert';
import {writeFileSync,readFileSync} from 'node:fs';
import {join} from 'node:path';

function baseline(s,last) {
  if(last&&s.elapsed-last.at<=1&&s.surface.tileLeft[last.i]) return last;
  return {...route(s),at:s.elapsed};
}

function play(scanner,style,seed) {
  let rng=seed;
  const random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
  const s=new Shift();
  let dest,grade=0,previous=0,hopAt=-100,lastGain=0,lastJump=-10,escape=0,side=1;
  let priorTurn=0,jumps=0,near=0;
  const intervals=[],pad=style==='pad',touch=style==='touch';
  function rest(t) {
    while(t>0) {s.advance({},Math.min(.1,t));t-=.1;}
  }
  function equip() {
    if(s.slot!==s.roster.at(-1)) s.choose(s.roster.at(-1));
  }
  function unload(hop) {
    rest(.3+random()*.1);
    const ride=!!s.load&&!s.remoteReady&&!s.near;
    if(ride) {
      assert(s.recall());
      while(s.flight) s.advance({},.1);
    }
    if(s.load) assert(s.ship(s.remoteReady));
    if(!s.autoFit) {s.toggleFit();hop=true;}
    if(hop) {
      let best=-1,score=-1;
      for(let k=0;k<72;k++) {
        const fraction=s.surface.plotLeft[k]/s.surface.plots[k];
        if(fraction>score) {best=k;score=fraction;}
      }
      assert(s.travelTo(best));
      hopAt=s.elapsed;
    } else if(ride) assert(s.recall());
    equip();
    rest(.28+random()*.11);
    lastGain=s.elapsed;
    dest=null;
  }
  while(!s.done) {
    // Count a stall as incomplete. Do not advance or recover the save by hand.
    if(s.elapsed-previous>1250) break;
    const dt=.099+random()*.009,t=s.elapsed,dry=t-lastGain,hop=dry>5.8&&t-hopAt>15;
    if(s.full||hop) {unload(hop);continue;}
    if(s.core>=0) s.interact();
    dest=scanner(s,dest);
    const angle=Math.atan2(dest.n.dot(s.right),dest.n.dot(s.front));
    if(nearby(s.up).some(b=>(!s.vehicle||b.tall>=1)&&
      b.n.distanceToSquared(s.up)<((b.radius+hull[s.vehicle]+.05)/R)**2)) near+=dt;
    let jump=false;
    if(dry>1.07&&t-lastJump>1.4) {
      lastJump=t;jump=true;jumps++;
      if(dry>2) {escape=t+.62;side=-side;}
    }
    const turn=pad?dt*3.46*clamp(angle*1.7,-1,1):t<escape?.31*side:clamp(angle*.68,-.34,.34);
    const x=pad&&dry>2?(Math.floor(t/1.35)%2?.774:-.774):0;
    const prev=s.load;
    s.advance({x,y:x?.63:1,fire:true,jump,hold:touch&&t-lastJump<.36,yaw:pad?priorTurn:turn},dt);
    priorTurn=turn;
    if(s.load>prev) lastGain=s.elapsed;
    if(s.grade>grade) {
      assert.equal(s.grade,++grade);
      intervals.push(s.elapsed-previous);
      previous=s.elapsed;
      assert.equal(s.held+s.sent+s.freight,s.surface.cleaned);
      assert(previous+.01>=SECONDS*grade);
      rest(.22);equip();
    }
  }
  if(s.done) {
    assert.equal(grade,GRADES);
    assert.equal(s.purchased,RANKS);
    assert.equal(s.surface.cleaned,s.surface.total);
    assert(s.elapsed>=8*3600);
  }
  const name=scanner===baseline?'2.1.1':'2.1.2';
  return [name,style,seed,grade,s.done?previous.toFixed(2):'',intervals.filter(t=>t>=300&&t<=600).length,
    Math.min(...intervals).toFixed(2),Math.max(...intervals).toFixed(2),jumps,near.toFixed(2),s.trips];
}

const out=join(import.meta.dir,'../../QA/Evidence/ScannerRoutes.csv');
const header='version,steering,seed,completedGrades,finishSeconds,withinTarget,minSeconds,maxSeconds,jumps,nearObstacleSeconds,trips';
const rows=[header];
for(const seed of [11,73,584]) for(const style of ['pad','keys','touch']) {
  for(const scanner of [baseline,nextStrip]) {
    const line=play(scanner,style,seed).join(',');
    rows.push(line);
    console.log(line);
  }
}
const csv=rows.join('\n')+'\n';
if(process.argv.includes('--write')) writeFileSync(out,csv);
if(process.argv.includes('--check')) assert.equal(readFileSync(out,'utf8').replaceAll('\r\n','\n'),csv);
