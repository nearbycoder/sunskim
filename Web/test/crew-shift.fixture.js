// A fresh host and two local guests, each controlling its own copy of the
// game. The test observes host state for accounting, never to move a guest.
import {player,pair,assert,delay,waitUntil} from './peers.js';
import {Shift} from '../src/shift.js';
import {encode,decode} from '../src/save.js';
import {nextStrip} from '../src/navigation.js';
import {clamp} from '../src/world.js';
import {GRADES,SECONDS,RANKS,capacity} from '../../Campaign/rules.js';

const scenario=new URLSearchParams(location.search).get('case');
const full=scenario==='campaign',short=scenario==='first'||scenario==='late';
const report=(key,data)=>console.log('SUNLIVE '+key+' '+encodeURIComponent(JSON.stringify(data)));
const round=n=>Math.round(1000*n)/1000;

function pilot(i) {
  const p=player();
  return {...p,i,site:i*24,goal:null,retry:0,side:1,heading:0,stopped:0,
    sweeps:0,orders:0,misses:0,remote:0,local:0,belts:0,done:false,kits:new Set()};
}
function result(p,ok) {
  const {action,load,inlet,at}=p.pending;
  p.pending=null;
  if(!ok) {
    p.misses++;
    p.retry=p.s.elapsed+.25;
    return;
  }
  if(action==='travel') {p.site=null;p.goal=null;p.stopped=0;}
  if(action==='remote') p.remote++;
  if(action==='interact'&&load&&p.s.load<load) {
    if(inlet>=0) p.belts++;else p.local++;
  }
  if(action==='home'||action==='interact'||action==='remote') p.goal=null;
  if(short&&(p.belts||p.local)) p.done=true;
  assert(at<=p.s.elapsed+.01,'Order clock reversed');
}
function command(p,action,n=0) {
  const s=p.s;
  p.pending={action,load:s.load,inlet:s.inlet,at:s.elapsed};
  p.orders++;
  const ok=p.crew.request(action,n,1);
  if(!p.crew.guest) result(p,ok);
  return {};
}
function process(p) {
  for(const [name,ok] of p.commands.splice(0)) {
    assert(p.pending?.action===name,'Unexpected reply '+name);
    result(p,ok);
  }
  if(p.events.some(([name])=>name==='win')) p.won=true;
  p.events.length=0;
  if(p.pending) assert(p.s.elapsed-p.pending.at<5,'Missed command response');
}
function controls(p,dt) {
  const s=p.s;
  if(p.done||s.done||s.flight||p.pending||s.elapsed<p.retry) return {};
  if(s.core>=0) return command(p,'interact');
  const slot=s.roster.at(-1);
  const smaller=s.slot!==slot&&s.load>capacity(s.grade,s.ranks,Math.max(0,slot-7));
  if(s.load&&s.remoteReady&&(s.full||!p.remote||smaller)) return command(p,'remote');
  if(s.load&&(s.full||smaller||p.site!==null||s.near&&s.bookmark||
      short&&s.load>=(scenario==='first'?460:5000))) {
    if(s.inlet>=0||s.near) return command(p,'interact');
    const plan=s.buildPlan;
    if(!plan.belt) return command(p,'place',0);
    if(!plan.relay) return command(p,'place',1);
    return command(p,'home');
  }
  if(p.site!==null) return command(p,'travel',p.site);
  if(s.slot!==slot) return command(p,'gear',slot);
  if(s.bookmark&&s.near&&!s.load) return command(p,'home');
  // Follow the same suggested arc as the HUD. After a dry spell return
  // a partial tank, then choose one of the least swept survey sites.
  if(s.load!==p.previous) {p.stopped=0;p.previous=s.load;}
  else p.stopped+=dt;
  if(p.stopped>6) {
    const sites=Array.from(s.surface.plotLeft,(left,i)=>({left,i})).filter(row=>row.left>0)
      .sort((a,b)=>b.left-a.left);
    if(sites.length) p.site=sites[p.i%sites.length].i;
    p.stopped=0;
    return {};
  }
  if(!p.goal||s.elapsed>=p.refresh) {
    p.goal=nextStrip(s,p.goal);
    p.refresh=s.elapsed+.098;
    if(!p.goal) return {};
  }
  const n=p.goal.n,turn=Math.atan2(n.dot(s.right),n.dot(s.front));
  const stuck=p.stopped>.85||p.stopped>.45&&s.velocity.length()<1.1;
  if(stuck&&s.elapsed>p.heading+.7) {p.side=-p.side;p.heading=s.elapsed+1;}
  const yaw=s.elapsed<p.heading?p.side*dt*2.7:clamp(turn,-dt*3.3,dt*3.3);
  p.kits.add(s.label);
  return {y:Math.abs(turn)>1?.6:1,yaw,fire:true,jump:stuck&&s.lift<.12,hold:stuck&&s.lift<3,run:p.stopped>1.1};
}

function soloIntact(p) {
  const a=JSON.parse(p.solo),b=JSON.parse(encode(p.s));
  // Reprojecting the direction on load can change the last few bits.
  for(const k of ['up','front']) {
    assert(a.data[k].every((x,i)=>Math.abs(x-b.data[k][i])<1e-12),'Different solo orientation');
    b.data[k]=a.data[k];
  }
  assert(JSON.stringify(a.data)===JSON.stringify(b.data)&&
    JSON.stringify(a.terrain)===JSON.stringify(b.terrain),'Solo campaign changed');
}
async function run() {
  const pilots=[0,1,2].map(pilot),[host,...guests]=pilots,s=host.s;
  if(window.checkpoint) {
    assert(decode(s,window.checkpoint),'Host checkpoint');
    host.site=null;
  }
  if(!s.autoFit) assert(host.crew.request('auto'),'Auto-fit');
  const ids=()=>guests.map(p=>p.crew.server.id);
  const peers=()=>ids().map(id=>s.peers.get(id));
  function checkLinks() {
    assert(host.crew.connected&&s.peers.size===2&&guests.every(p=>p.crew.connected&&p.crew.guest),
      'WebRTC connection closed');
  }
  for(const p of guests) {
    // Give each guest a different solo campaign before joining the host.
    assert(p.crew.request('travel',p.i+2),'Solo visit');
    p.s.advance({y:1,fire:true},.12);
    p.solo=encode(p.s);
    await pair(host,p);
  }
  checkLinks();
  const initial={grade:s.grade,cleaned:s.surface.cleaned,elapsed:round(s.elapsed),
    trips:s.trips,fees:s.fees,total:s.surface.total};
  report('start',{renderer:'WebRTC loopback, three peers, no renderer',initial});
  const begin=performance.now(),wall=()=>(performance.now()-begin)/1000;
  let then=begin,last=0,sampleAt=60,blocked=0,remoteAt=0,previous=0,saves=0;
  let steps=0,longestStep=0,rejoins=0,priorGrade=s.grade,lockTest=-1;
  const snapshots=new Shift();
  function checkSave() {
    const copy=encode(s);
    assert(decode(snapshots,copy),'Host save rejected');
    assert(snapshots.locker===s.held-s.load&&snapshots.surface.cleaned===s.surface.cleaned&&
      snapshots.credits===s.credits&&snapshots.trips===s.trips&&snapshots.purchased===s.purchased,
      'Recovered campaign diverged');
    saves++;
  }
  function totals() {
    return {grade:s.grade,elapsed:round(s.elapsed),wall:round(wall()),cleaned:s.surface.cleaned,
      sent:s.sent,held:s.held,freight:s.freight,locker:s.locker,trips:s.trips,fees:s.fees,
      credits:s.credits,ranks:s.purchased,cores:s.coreCount,lines:s.lines.length,relays:s.depots.length-6,
      swept:pilots.map(p=>p.sweeps),orders:pilots.map(p=>p.orders),blocked,rejoins,saves};
  }
  // The host advances by the measured interval, capped during a stall.
  // Guest commands and position updates are handled by the normal channel.
  async function step(live=true) {
    await delay(Math.max(1,Math.ceil(1000/30-(performance.now()-then))));
    const now=performance.now(),dt=Math.min(.1,(now-then)/1000);
    then=now;
    checkLinks();
    steps++;
    longestStep=Math.max(longestStep,dt);
    for(const p of pilots) process(p);
    if(!s.remoteReady) {
      previous=s.surface.cleaned;
      if(lockTest!==s.grade&&s.load&&!s.flight) {
        const prior=[s.load,s.credits,s.sent,s.fees,s.trips];
        assert(!host.crew.request('remote')&&
          [s.load,s.credits,s.sent,s.fees,s.trips].every((n,i)=>n===prior[i]),'Early remote shipment');
        blocked++;
        lockTest=s.grade;
      }
    }
    const inputs=pilots.map(p=>live?controls(p,dt):{});
    guests.forEach((p,i)=>p.crew.advance(inputs[i+1],dt));
    const players=[s,...peers()],before=players.map(p=>p.load);
    host.crew.advance(inputs[0],dt);
    players.forEach((p,i)=>pilots[i].sweeps+=p.load-before[i]);
    if(!remoteAt&&s.remoteReady) remoteAt=s.surface.cleaned;
    assert(s.sent+s.held+s.freight===s.surface.cleaned,'Host lost cargo');
    assert(s.fees===0||s.remoteReady,'Unexpected remote fee');
    assert(s.elapsed-initial.elapsed<=wall()+.01,'Clock ahead of real time');
    if(wall()>=sampleAt) {
      report('sample',totals());
      sampleAt+=60;
    }
  }
  async function sync() {
    // Let pending actions settle, then stop prediction and wait for a full
    // state from the last host tick before comparing all three campaigns.
    for(let i=0;i<6;i++) await step(false);
    while(host.crew.timer!==0) await step(false);
    const same=()=>guests.every(p=>{
      const g=p.s;
      return g.peers.size===2&&g.elapsed===s.elapsed&&g.surface.cleaned===s.surface.cleaned&&
        g.held===s.held&&g.credits===s.credits&&g.sent===s.sent&&g.trips===s.trips&&g.grade===s.grade&&
        g.purchased===s.purchased&&g.fees===s.fees&&g.freight===s.freight&&g.coreCount===s.coreCount;
    });
    await waitUntil(same,'Replicas did not settle',5000);
    guests.forEach((p,i)=>{
      process(p);
      assert(!p.pending&&p.s.load===peers()[i].load,'Guest cargo or reply diverged');
    });
    checkSave();
  }
  async function rejoin(p) {
    await sync();
    const cargo=p.s.load,held=s.held,locker=s.locker;
    p.crew.close();
    await waitUntil(()=>s.peers.size===1,'Guest still present');
    assert(held===s.held&&s.locker===locker+cargo,'Departure lost dust');
    soloIntact(p);
    await pair(host,p);
    checkLinks();
    assert(p.s.load===0&&p.s.locker===s.locker,'Rejoin duplicated dust');
    p.goal=null;p.stopped=p.retry=p.heading=0;p.site=(s.grade+p.i*24+4)%72;
    rejoins++;
    report('event',{kind:'rejoin',pilot:p.i+1,grade:s.grade,cargo,held,locker:s.locker});
    then=performance.now();
  }
  while(true) {
    await step();
    if(s.grade>priorGrade) {
      assert(s.grade===priorGrade+1&&s.elapsed+.1>=s.grade*SECONDS,'Invalid shared grade');
      const row=totals();
      row.wallInterval=round(row.wall-last);
      row.kit=s.label;
      report('grade',row);
      last=row.wall;priorGrade=s.grade;
      if(full&&s.grade%6===0&&!s.done) await sync();
    }
    if(s.done||short&&pilots.every(p=>p.done)&&!s.freight||scenario==='remote'&&s.fees>initial.fees) break;
    if((full&&rejoins<2&&s.grade>=(rejoins+1)*24||short&&!rejoins&&wall()>=4)&&
       guests[rejoins].s.load&&!guests[rejoins].pending&&!guests[rejoins].s.flight)
      await rejoin(guests[rejoins]);
    assert(wall()-last<(full?1250:290),'No progress at grade '+s.grade);
  }
  await sync();
  if(full||scenario==='finale') {
    assert(s.grade===GRADES&&s.purchased===RANKS&&s.done&&s.surface.cleaned===s.surface.total,'Incomplete finish');
    assert(guests.every(p=>p.won&&p.s.done),'Guest missed the finale');
  }
  if(scenario==='remote') assert(blocked&&previous*100<97*s.surface.total&&remoteAt*100>=97*s.surface.total,
    'Remote dispatch never opened');
  if(full) assert(s.completedAt>=GRADES*SECONDS-.1&&blocked>=GRADES-1&&s.fees>0&&rejoins===2,
    'Shared pacing or shipping checks missing');
  const summary=totals();
  const stats=pilots.map(({i,sweeps,orders,misses,remote,local,belts,kits})=>
    ({pilot:i+1,sweeps,orders,misses,remote,local,belts,kits:[...kits]}));
  host.crew.close();
  await waitUntil(()=>guests.every(p=>!p.crew.guest),'Host close');
  guests.forEach(soloIntact);
  assert(!s.peers.size&&s.held===summary.held&&s.locker===summary.held-s.load,'Guest load left behind');
  report('PASS',{...summary,stats,previous,remoteAt,steps,longestStep:round(longestStep),
    completedAt:round(s.completedAt),soloRestores:guests.length+rejoins,hostLocker:s.locker});
}
run().catch(e=>report('FAIL',{message:e.message,line:String(e.stack||'').match(/shift\.js:\d+/)?.[0]}));
