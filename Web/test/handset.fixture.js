// A portrait/landscape pilot for the real animation loop, using only the touch
// controls. No direct game actions, clock changes, debug inventory or save edits.
import '../src/main.js';
import {assert,hands,tick} from './touch-pointer.js';
import {route} from '../src/navigation.js';
import {cellAt,plotAt,clamp,distance} from '../src/world.js';
import {capacity} from '../../Campaign/rules.js';
import {milestones} from '../../Campaign/catalog.js';
import {quote} from '../src/tuning.js';

const query=new URLSearchParams(location.search);
const scenario=query.get('case'),mirror=query.has('mirror'),full=scenario==='campaign';
const report=(name,data)=>console.log('SUNLIVE '+name+' '+encodeURIComponent(JSON.stringify(data)));
const round=n=>Math.round(n*1000)/1000;
const screen=()=>document.body.dataset.screen;
const ui=page=>assert(screen()===page,'Expected '+page+', found '+screen());
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const proofKey='sunskim-handset-proof';
async function checkpoint(tap) {
  await tap('files');
  const bytes=await (await fetch('../checkpoint')).blob();
  const el=document.querySelector('input[type=file]'),items=new DataTransfer();
  items.items.add(new File([bytes],'Handset.sunskim',{type:'application/json'}));
  el.files=items.files;
  el.dispatchEvent(new Event('change',{bubbles:true}));
  for(let i=0;i<240&&screen()!=='accept';i++) await tick();
  ui('accept');
  await tap('accept');
  for(let i=0;i<600&&screen()==='accept';i++) await tick();
  ui('game');
}

async function play() {
  const {game:s,profile,stage,prefs,input}=await globalThis.__testedShift;
  const {tap,press,steer,release,stats}=hands(mirror,prefs.sensitivity);
  const state=()=>({grade:s.grade,ranks:s.purchased,credits:s.credits,cleaned:s.surface.cleaned,
    sent:s.sent,load:s.load,held:s.held,transit:s.freight,fees:s.fees,trips:s.trips,cores:s.coreCount,
    lines:s.lines.length,relays:s.depots.length-6,slot:s.slot,done:s.done});
  ui('title');
  const prior=JSON.parse(sessionStorage.getItem(proofKey)||'null');
  if(prior) {
    assert(profile.saved&&!profile.recovered&&prefs.frameCap===30&&prefs.mirror===mirror,'Journal not restored');
    assert(JSON.stringify(state())===JSON.stringify(prior.final),'Different campaign on reload');
    await tap('begin');
    ui('game');
    report('PASS',{...prior,reloaded:true});
    return;
  }
  assert(!profile.saved&&s.grade===0&&!s.elapsed&&profile.db,'Expected an empty local campaign');
  await tap('settings');
  await tap('pref:frameCap');
  if(mirror) {
    await tap('pref:mirror');
    await tap('pref:fixed');
  }
  await tap('back');
  assert(prefs.frameCap===30&&prefs.mirror===mirror&&prefs.fixed===mirror,'Input or rendering preference');
  if(full||scenario==='first') await tap('begin');
  else await checkpoint(tap);
  ui('game');
  const start=performance.now(),base=s.elapsed,first=stage.renderer.info.render.frame;
  const wall=()=>round((performance.now()-start)*.001);
  const timing=()=>({wall:wall(),elapsed:round(s.elapsed-base),frames:stage.renderer.info.render.frame-first,saves:profile.serial});
  const sample=()=>({...timing(),...state()});
  const gl=stage.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
  report('start',{scenario,device:'touch',mirror,started:new Date().toISOString(),width:innerWidth,height:innerHeight,
    frameCap:prefs.frameCap,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
    initial:state()});
  let previous=base,previousWall=0,lastGrade=s.grade,nextSample=base,lastStep=base;
  let phase=-1,orders=0,paid=0,local=0,loads=0,remote=0,firstDirect=0,warps=0;
  let goal=null,steerAt=0,lastDust=s.surface.cleaned,dry=0,peakDry=0,avoid=0,side=1;
  let lastBuild=-10,lastMap=-25;
  const touched=new Set();
  function validate() {
    assert(!profile.failedWrite&&!profile.conflict&&profile.available,'Autosave failed or conflicted');
    assert(!gl.isContextLost(),'Lost WebGL context');
    assert(input.device==='touch'&&document.body.classList.contains('touch'),'Changed input device');
    assert(s.sent+s.held+s.freight===s.surface.cleaned,'Dust was not conserved');
    assert(s.elapsed+.05>=420*s.grade&&s.elapsed-previous<1250,'Grade time out of range');
    assert(s.remoteReady===(100*s.surface.cleaned>=97*s.surface.total),'Premature or missing rocket');
    assert(!s.fees||s.remoteReady,'Premature remote fee');
    if(s.remoteReady&&!firstDirect) firstDirect=s.surface.cleaned;
    if(full) assert(!s.autoFit,'Expected manual workshop purchases');
  }
  async function stop() {
    release();
    if(screen()==='game'&&input.auto) press('toggle');
    await tick();
    assert(input.walkId===null&&input.lookId===null&&input.jumpId===null&&!input.auto,'Stuck touch');
    dry=0;goal=null;
  }
  async function tune() {
    await stop();
    await tap('shop');
    ui('shop');
    const focus=(s.grade+2)%4;
    const bill=quote(s,focus),balance=s.credits;
    assert(bill.canFit>0,'No affordable order');
    await tap('priority:'+focus);
    assert(s.credits===balance,'Preview incurred a charge');
    await tap('fit:'+bill.order);
    assert(balance-s.credits===bill.cost&&s.ranks.every((n,i)=>n===bill.levels[i]),'Order mismatch');
    paid+=bill.cost;orders++;phase=s.grade;
    report('event',{name:'fit',...sample(),focus,cost:bill.cost,count:bill.canFit,before:balance});
    await tap('back');
    ui('game');
  }
  async function equip(slot) {
    await stop();
    await tap('garage');
    await tap('gear:'+slot);
    ui('game');
    assert(s.slot===slot,'Garage did not equip the selection');
    touched.add(s.label);
  }
  async function place(kind) {
    await stop();
    if(s.buildPlan[kind]) return false;
    const was=s.networkVersion;
    await tap('build');
    await tap('place:'+kind);
    ui('game');
    assert(s.networkVersion>was,'Station did not connect');
    return true;
  }
  function handoff() {
    if(s.core>=0) press('interact');
    const before=s.load;
    if(!before) return;
    const belt=s.inlet>=0;
    press('interact');
    if(s.load<before) {
      if(belt) loads++; else local++;
    }
  }
  async function unload(leaving=false) {
    await stop();
    if(!s.load) return;
    await delay(180);
    if(s.remoteReady&&!s.near) {
      const fee=s.fees,n=s.load;
      press('remote');
      assert(!s.load&&s.fees-fee===n-Math.max(1,Math.floor(n*.8)),'Remote sale mismatch');
      remote++;
      return;
    }
    if(!s.near&&s.trips) {
      if(!s.buildPlan.belt) await place('belt');
      else if(!s.buildPlan.relay) await place('relay');
      if(s.inlet>=0) handoff();
      if(!s.load) return;
    }
    if(!s.near) {
      press('home');
      assert(s.flight,'Shuttle stayed on the ground');
      while(s.flight) await tick();
      await delay(180);
    }
    assert(s.near,'Shuttle missed the station');
    handoff();
    assert(!s.load,'Station refused the tank');
    if(s.bookmark&&!leaving) {
      await delay(200);
      press('home');
      assert(!s.bookmark,'Shortcut did not return to the last strip');
    }
  }
  async function travel(site) {
    if(s.load) await unload(true);
    await stop();
    await tap('map');
    await tap('region:'+Math.floor(site/12));
    await tap('travel:'+site);
    ui('game');
    warps++;lastMap=s.elapsed;
  }
  async function finish() {
    await stop();
    if(s.done) {
      for(let i=0;i<35&&screen()==='game';i++) await tick();
      ui('win');
      await tap('resume');
      if(full&&s.available) await tune();
      assert(s.purchased===2304&&s.surface.remaining===0,'Missing final ranks or glass');
    }
    await tap('pause');
    ui('pause');
    validate();
    assert(await profile.pending&&!profile.failedWrite,'Final write failed');
    const result={finished:new Date().toISOString(),...timing(),final:state(),contacts:stats,
      local,loads,remote,firstDirect,warps,peakDry:round(peakDry),orders,paid,gear:[...touched]};
    if(full) {
      assert(lastGrade===72&&s.done&&touched.size===14&&orders>=70,'Incomplete touch coverage');
      assert(local>0&&loads>0&&remote>0&&stats.concurrent>=2&&stats.jumps>0,'Missing input or freight');
      assert(profile.serial>2000&&result.frames>500000,'Missing autosaves or frames');
    }
    sessionStorage.setItem(proofKey,JSON.stringify(result));
    location.reload();
  }
  if(scenario==='late') {
    assert(s.grade===60&&s.lines.length===39,'Expected the fleet checkpoint');
    for(const slot of s.roster) {
      await equip(slot);
      press('toggle');
      steer(1,.12,true);
      await delay(430);
      steer(1,-.18,false);
      await delay(540);
      assert(input.ty>.9&&input.auto,'Move pad or brush lost');
      validate();
    }
    await travel((s.plot+13)%72);
    return finish();
  }
  if(['remote','finale'].includes(scenario)) {
    await tick();
    assert(s.grade===71&&s.vehicle===6,'Unexpected late shift');
    const percent=document.querySelector('#percent').textContent;
    assert(percent===(scenario==='remote'?'96.98%':'98.98%'),'Incorrect progress at a gate');
    assert(document.querySelector('[data-press="remote"]').hidden===(scenario==='remote'),'Rocket visibility');
    report('event',{name:'approach',...sample(),percent});
  }
  for(;;) {
    await tick();
    if(s.elapsed-lastStep<.078&&s.grade===lastGrade&&!s.done) continue;
    validate();
    const now=s.elapsed,dt=now-lastStep;
    if(now>=nextSample) {report('sample',sample());nextSample+=300;}
    if(lastGrade!==s.grade) {
      assert(s.grade===lastGrade+1,'Missed blueprint');
      const entry={...sample(),kit:s.label,blueprint:milestones[s.grade][0],seconds:round(now-previous),
                   local,loads,remote,orders};
      entry.wallInterval=round(entry.wall-previousWall);
      report('grade',entry);
      previousWall=entry.wall;previous=now;lastGrade=s.grade;
    }
    if(s.done) return finish();
    ui('game');
    if(s.full||(!remote&&s.remoteReady&&s.load&&!s.near&&scenario!=='finale')) {
      await unload();
      if(scenario==='remote'&&remote) return finish();
      lastStep=s.elapsed;continue;
    }
    if(!s.autoFit&&s.trips&&phase<s.grade&&s.available&&s.credits>=s.price) {
      await tune();
      if(scenario==='first') {
        await travel((s.plot+13)%72);
        return finish();
      }
      lastStep=s.elapsed;continue;
    }
    const slot=s.roster.at(-1);
    if(s.slot!==slot) {
      if(s.load>capacity(s.grade,s.ranks,Math.max(0,slot-7))) await unload();
      await equip(slot);
      lastStep=s.elapsed;continue;
    }
    touched.add(s.label);
    if(s.core>=0) press('interact');
    if(full&&s.trips&&s.load>=1900&&s.kits.belt&&now-lastBuild>1.5&&!s.remoteReady&&!s.near) {
      lastBuild=now;
      if(!s.buildPlan.belt) {
        if(await place('belt')&&s.inlet>=0) handoff();
        lastStep=s.elapsed;continue;
      }
    }
    if(!goal||now>=steerAt||!s.surface.tileLeft[goal.i]||distance(s.up,goal.n)<3) {
      goal=route(s,dry>2);
      assert(goal,'No next patch');
      steerAt=now+2;
      if(dry>3.5&&now-lastMap>13&&(distance(s.up,goal.n)>104||dry>8)) {
        await travel(plotAt(cellAt(goal.n)));
        lastStep=s.elapsed;continue;
      }
    }
    const yaw=Math.atan2(goal.n.dot(s.right),goal.n.dot(s.front));
    const speed=s.velocity.length();
    if((speed<1.25&&dry>.45||dry>3.45)&&now>avoid+.8) {side=-side;avoid=now+1.15;}
    const turn=now<avoid?(now>avoid-.76?.42:2.65)*side:clamp(yaw*7,-3.05,3.05);
    if(!input.auto) press('toggle');
    steer(Math.abs(yaw)>.9?.73:1,clamp(dt,.04,.14)*turn,(dry>.8||speed<1.3&&dry>.25)&&s.lift<3.15);
    dry=lastDust===s.surface.cleaned?dry+dt:0;
    lastDust=s.surface.cleaned;lastStep=now;peakDry=Math.max(peakDry,dry);
  }
}
play().catch(error=>report('FAIL',{message:error.message,screen:screen(),stack:error.stack?.split('\n').slice(0,4)}));
