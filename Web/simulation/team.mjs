// A coordinated crew on one authoritative Shift. No renderer or
// packet delays. Only controls and ordinary player commands affect the game.
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {Shift} from '../src/shift.js';
import {command} from '../src/commands.js';
import {clamp,distance,cellAt,plotAt} from '../src/world.js';
import {route} from '../src/navigation.js';
import {encode,decode} from '../src/save.js';
import {capacity,SECONDS,GRADES,RANKS} from '../../Campaign/rules.js';

const size=Number(process.argv[2]),name=process.argv[3];
const realtime=process.argv.includes('--realtime');
assert(Number.isInteger(size)&&size>=2&&size<=16,'Use a crew of 2 to 16');
assert(/^[a-zA-Z0-9_-]+$/.test(name||''),'Use a new report name without an extension');
const folder=resolve(import.meta.dir,'../../BuildLogs');
mkdirSync(folder,{recursive:true});
const target=resolve(folder,name+'.json');
assert(!existsSync(target),'Report already exists');
const sources=['simulation/team.mjs','bun.lock','src/commands.js','src/tuning.js','src/shift.js','src/drive.js',
  'src/world.js','src/planet.js','src/navigation.js','src/freight.js','src/save.js','src/storage.js',
  '../Campaign/catalog.js','../Campaign/rules.js','../Campaign/plans.js'];
const inputHashes=Object.fromEntries(sources.map(path=>[path,createHash('sha256')
  .update(readFileSync(resolve(import.meta.dir,'..',path))).digest('hex')]));
const host=new Shift(),step=.1;
const pilots=Array.from({length:size},(_,i)=>{
  const p=i?host.join(i,()=>{}):host;
  // Use the travel map to spread over all six sectors before moving.
  assert(command(p,'travel',Math.floor(i*72/size)));
  return {p,i,goal:null,refresh:0,avoid:0,side:1,warp:-15,nextSite:-1,
    local:0,belts:0,remote:0,swept:0};
});
assert(command(host,'auto'));
let slot=0,firstRemote=0,priorRemote=0,reloads=0,maxBytes=0,blocked=0;

function handoff(pilot) {
  const {p}=pilot;
  if(p.remoteReady&&!p.near) {
    const {fees,load}=p;
    assert(command(p,'remote')&&p.load===0);
    assert.equal(p.fees-fees,load-Math.max(1,Math.floor(.8*load)));
    pilot.remote++;
  } else {
    if(!p.near&&p.inlet<0) {
      const plan=p.buildPlan;
      if(!plan.belt) assert(command(p,'place',0));
      else if(!plan.relay) assert(command(p,'place',1));
    }
    if(!p.near&&p.inlet<0) {
      assert(command(p,'home')&&p.flight);
      return;
    }
    const line=p.inlet>=0;
    assert(command(p,'interact'));
    if(line) pilot.belts++;else pilot.local++;
  }
  if(p.bookmark&&p.near&&!p.load&&pilot.nextSite<0) assert(command(p,'home'));
  pilot.goal=null;
}

function steer(pilot) {
  const {p,i}=pilot,now=p.elapsed;
  if(p.flight) return {};
  if(p.core>=0) assert(command(p,'interact'));
  const smaller=p.slot!==slot&&p.load>capacity(p.grade,p.ranks,Math.max(0,slot-7));
  if(p.load&&(p.full||smaller||p.bookmark&&p.near||pilot.nextSite>=0||p.remoteReady&&!pilot.remote)) {
    handoff(pilot);
    return {};
  }
  if(p.slot!==slot) assert(command(p,'gear',slot));
  if(pilot.nextSite>=0) {
    assert(command(p,'travel',pilot.nextSite));
    pilot.nextSite=-1;pilot.goal=null;pilot.warp=now;
  }
  const dry=now-p.lastGain;
  if(!pilot.goal||now>=pilot.refresh||!p.surface.tileLeft[pilot.goal.i]||distance(p.up,pilot.goal.n)<3) {
    pilot.goal=route(p,dry>2);
    assert(pilot.goal,'Missing coverage guidance');
    pilot.refresh=now+1.6+(i%5)*.2;
    if(dry>3.5&&now-pilot.warp>15&&distance(p.up,pilot.goal.n)>110) {
      pilot.nextSite=plotAt(cellAt(pilot.goal.n));
      return {};
    }
  }
  const goal=pilot.goal.n,yaw=Math.atan2(goal.dot(p.right),goal.dot(p.front));
  const stuck=dry>.8||p.velocity.length()<1.25&&dry>.4;
  if(stuck&&now>pilot.avoid+.8) {
    pilot.side=-pilot.side;
    pilot.avoid=now+1.2;
  }
  const turn=now<pilot.avoid?step*(now>pilot.avoid-.8?.4:2.8)*pilot.side:clamp(yaw,-.31,.31);
  return {y:Math.abs(yaw)>.9?.64:1,yaw:turn,fire:true,jump:stuck&&p.lift<.1,hold:stuck&&p.lift<3,run:dry>1.1};
}

function checkpoint() {
  // Guests' carried cargo must become recoverable in the host's solo save.
  const restored=new Shift(),serialized=encode(host);
  assert(decode(restored,serialized));
  for(const key of ['held','credits','grade','trips','sent','freight','fees','purchased','coreCount'])
    assert.equal(restored[key],host[key],key);
  assert.equal(restored.surface.cleaned,host.surface.cleaned);
  assert.equal(restored.locker,host.held-host.load);
  maxBytes=Math.max(maxBytes,serialized.length);
  reloads++;
}

const round=n=>Math.round(1000*n)/1000;
const records=[],started=new Date().toISOString(),begin=performance.now();
const wall=()=>(performance.now()-begin)/1000;
let last=0;
while(!host.done) {
  // A real loaded tank on the host tries the remote command once per grade.
  if(!host.remoteReady&&!host.flight&&host.load>0&&blocked===host.grade) {
    const {load,trips,credits}=host;
    assert.equal(command(host,'remote'),false);
    assert.deepEqual([host.load,host.trips,host.credits],[load,trips,credits]);
    blocked++;
  }
  const input=pilots.map(steer);
  for(const pilot of pilots) {
    pilot.before=pilot.p.load;
    if(pilot.i) pilot.p.input=input[pilot.i];
  }
  host.advance(input[0],step);
  for(const pilot of pilots) pilot.swept+=pilot.p.load-pilot.before;
  if(realtime) {
    const wait=(host.elapsed-wall())*1000;
    if(wait>0) await delay(Math.ceil(wait));
  }
  const {grade,elapsed,surface}=host;
  assert.equal(host.sent+host.held+host.freight,surface.cleaned);
  assert.equal(host.remoteReady,surface.cleaned*100>=97*surface.total);
  if(!host.remoteReady) priorRemote=surface.cleaned;
  if(host.remoteReady&&!firstRemote) firstRemote=surface.cleaned;
  assert(!host.fees||host.remoteReady);
  assert(elapsed+.05>=SECONDS*grade&&elapsed-last<1200,'Grade duration outside limits');
  if(grade===records.length) continue;
  assert.equal(grade,records.length+1);
  assert(elapsed-last>=SECONDS-step-.001,'Crew exceeded the shared filter');
  if(grade%6===0) checkpoint();
  const row={grade,slot,period:round(elapsed-last),elapsed:round(elapsed),wall:round(wall()),
    cleaned:surface.cleaned,shipped:host.sent,held:host.held,transit:host.freight,ranks:host.purchased,
    trips:host.trips,fees:host.fees,cores:host.coreCount,lines:host.lines.length,relays:host.depots.length-6};
  records.push(row);
  last=elapsed;slot=host.roster.at(-1);
  console.log('GRADE',JSON.stringify(row));
}

assert.equal(records.length,GRADES);
assert.equal(host.purchased,RANKS);
assert.equal(reloads,12);
assert(blocked>=GRADES-1);
assert.equal(host.surface.remaining,0);
assert(host.completedAt>=GRADES*SECONDS-.05);
if(realtime) assert(wall()+.01>=host.elapsed);
const crew=pilots.map(({i,swept,local,belts,remote})=>({pilot:i+1,swept,local,belts,remote}));
assert(crew.every(row=>row.swept>0));
assert.equal(crew.reduce((n,p)=>n+p.swept,0),host.end);
assert(host.fees>0&&firstRemote&&crew.some(row=>row.local>0));
const result={size,realtime,started,finished:new Date().toISOString(),wall:round(wall()),
  elapsed:round(host.elapsed),total:host.surface.total,priorRemote,firstRemote,blocked,
  polished:host.surface.total-host.end,credits:host.credits,reloads,maxBytes,inputHashes,crew,records};
writeFileSync(target,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log('PASS',size,'pilots',result.elapsed,'game seconds,',result.wall,'wall seconds');
