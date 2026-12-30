// Drive the real animation loop with synthetic standard gamepad samples,
// keyboard events and visible buttons. This development bundle reads the
// shift, renderer and profile for assertions. It never advances game time,
// changes campaign fields, or calls the game's action handlers directly.
import '../src/main.js';
import {route} from '../src/navigation.js';
import {distance,plotAt,cellAt,clamp} from '../src/world.js';
import {capacity} from '../../Campaign/rules.js';
import {milestones} from '../../Campaign/catalog.js';
import {quote} from '../src/tuning.js';

const scenario=new URLSearchParams(location.search).get('case');
const full=scenario==='campaign',early=scenario==='first';
const previous='sunskim-live-proof';
const round=n=>Math.round(n*1000)/1000;
const report=(name,data)=>console.log('SUNLIVE '+name+' '+encodeURIComponent(JSON.stringify(data)));
const assert=(test,why)=>{if(!test) throw Error(why);};
const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const where=()=>document.body.dataset.screen;
const checkPage=title=>assert(where()===title,'Expected '+title+', saw '+where());
const button=i=>pad.buttons[i];
const set=(i,on)=>Object.assign(button(i),{pressed:on,touched:on,value:on?1:0});
const pad={id:'Test controller',index:0,mapping:'standard',connected:true,
  buttons:Array.from({length:16},()=>({value:0,pressed:false})),axes:[0,0,0,0]};
const stop=()=>{pad.axes.fill(0);set(7,false);set(0,false);};
const key=code=>{
  for(const type of ['keydown','keyup'])
    (document.activeElement||document.body).dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}));
};
async function click(action) {
  const el=[...document.querySelectorAll('button[data-act]')].find(
    b=>b.dataset.act===action&&!b.disabled&&b.getClientRects().length);
  assert(el,'Missing '+action+' on '+where());
  el.scrollIntoView({block:'center',behavior:'instant'});
  await tick();
  const rect=el.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
  const hit=document.elementFromPoint(x,y)?.closest('button');
  assert(hit===el,'Covered '+action+' on '+where()+' at '+x+','+y+' by '+hit?.dataset.act);
  hit.click();
  await tick();
}
async function importCheckpoint() {
  await click('files');
  const raw=await (await fetch('../checkpoint')).blob();
  const input=document.querySelector('input[type=file]');
  const files=new DataTransfer();
  files.items.add(new File([raw],'Test.sunskim',{type:'application/json'}));
  input.files=files.files;
  input.dispatchEvent(new Event('change',{bubbles:true}));
  for(let i=0;i<240&&where()!=='accept';i++) await tick();
  checkPage('accept');
  await click('accept');
  for(let i=0;i<600&&where()==='accept';i++) await tick();
  checkPage('game');
}
function snapshot(s) {
  return {grade:s.grade,ranks:s.purchased,credits:s.credits,trips:s.trips,cleaned:s.surface.cleaned,
          held:s.held,shipped:s.sent,freight:s.freight,fees:s.fees,lines:s.lines.length,
          relays:s.depots.length-6,cores:s.coreCount,slot:s.slot,done:s.done};
}
async function run() {
  const {game:s,stage,profile,prefs}=await globalThis.__testedShift;
  checkPage('title');
  assert(profile.db,'IndexedDB unavailable');
  const proof=JSON.parse(sessionStorage.getItem(previous)||'null');
  if(proof) {
    assert(profile.saved&&!profile.recovered,'Failed to restore the latest journal');
    assert(JSON.stringify(snapshot(s))===JSON.stringify(proof.final),'Reload changed the saved state');
    assert(prefs.frameCap===30,'Frame limit preference lost');
    await click('begin');
    checkPage('game');
    assert(s.grade===proof.final.grade&&s.credits===proof.final.credits,'Resume failed');
    report('PASS',{...proof,reloaded:true});
    return;
  }
  assert(!profile.saved&&s.elapsed===0&&s.grade===0,'Unexpected initial campaign');
  await click('settings');
  await click('pref:frameCap');
  assert(prefs.frameCap===30,'Frame limit not set');
  key('Escape');
  if(full||early) await click('begin');
  else await importCheckpoint();
  checkPage('game');
  Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
  const start=performance.now(),elapsed=s.elapsed,firstFrame=stage.renderer.info.render.frame;
  const startTime=new Date().toISOString();
  const wall=()=>(performance.now()-start)*.001;
  const frames=()=>stage.renderer.info.render.frame-firstFrame;
  const clock=()=>({elapsed:round(s.elapsed-elapsed),wall:round(wall()),frames:frames(),saves:profile.serial});
  const telemetry=()=>({...clock(),...snapshot(s)});
  const gl=stage.renderer.getContext();
  const ext=gl.getExtension('WEBGL_debug_renderer_info');
  report('start',{scenario,started:startTime,width:innerWidth,height:innerHeight,frameCap:prefs.frameCap,
    renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),initial:snapshot(s)});
  let lastGrade=s.grade,lastTime=elapsed,lastWall=0,lastSample=elapsed-300,remote=0,local=0,loads=0;
  let target=null,steerAt=0,dry=0,avoid=0,side=1,travel=-60,warps=0,peakDry=0;
  let lastDust=s.surface.cleaned,lastTick=s.elapsed,lastTry=0,firstFit=false,firstDirect=0;
  const tested=new Set(),ranked=new Set();
  function check() {
    assert(!profile.failedWrite&&profile.available&&!profile.conflict,'Autosave error');
    assert(s.held+s.sent+s.freight===s.surface.cleaned,'Cargo mismatch');
    assert(s.elapsed+.05>=420*s.grade,'Filter allowance exceeded');
    assert(s.remoteReady=== (s.surface.cleaned*100>=97*s.surface.total),'Remote unlock mismatch');
    assert(!s.fees||s.remoteReady,'Remote fees charged early');
    assert(s.elapsed-lastTime<1200,'No new grade after twenty minutes');
    assert(!gl.isContextLost(),'Graphics context lost');
    if(s.remoteReady&&!firstDirect) firstDirect=s.surface.cleaned;
  }
  async function mapTo(plot) {
    assert(s.load===0&&!s.flight,'Cannot use the map while carrying dust');
    stop();await tick();
    key('KeyM');checkPage('map');
    await click('region:'+Math.floor(plot/12));
    await click('travel:'+plot);
    checkPage('game');target=null;warps++;travel=s.elapsed;
  }
  async function tune() {
    stop();await tick();
    key('KeyQ');checkPage('shop');
    if(!firstFit&&s.credits>=s.price&&s.available) {
      const focus=1,plan=quote(s,focus),balance=s.credits;
      for(const i of [2,3,0,focus]) {
        await click('priority:'+i);
        assert(document.querySelector('.priorities .chosen').dataset.act==='priority:'+i,'Wrong priority');
        assert(balance===s.credits,'Preview spent credits');
      }
      await click('fit:'+plan.order);
      assert(s.credits===balance-plan.cost&&s.ranks.every((v,i)=>v===plan.levels[i]),'Incorrect rank purchase');
      firstFit=true;
      report('event',{name:'fit',...telemetry(),cost:plan.cost});
    }
    if(!s.autoFit) await click('auto');
    assert(s.autoFit,'Auto-fit unavailable');
    key('Escape');checkPage('game');
  }
  async function equip(next) {
    stop();await tick();
    key('KeyR');checkPage('garage');
    await click('gear:'+next);
    checkPage('game');
    assert(s.slot===next,'Loadout did not change');
    target=null;
  }
  async function place(kind) {
    stop();await tick();
    if(s.buildPlan[kind]) return false;
    const version=s.networkVersion;
    key('KeyG');checkPage('build');
    await click('place:'+kind);
    checkPage('game');
    assert(s.networkVersion>version,'Construction failed');
    return true;
  }
  async function unload(force=false) {
    stop();await tick();
    if(!s.load) return;
    target=null;
    await wait(160);
    if(!s.near&&!s.remoteReady) {
      if(!s.buildPlan.belt) await place('belt');
      else if(!s.buildPlan.relay) await place('relay');
      if(s.core>=0) key('KeyE');
      if(s.inlet>=0) {
        const before=s.load;
        key('KeyE');
        if(s.load<before) loads++;
      }
      if(!s.load) return;
      if(!s.near) {
        key('KeyH');
        assert(s.flight,'Shuttle did not leave');
        while(s.flight) await tick();
        await wait(180);
      }
    }
    if(s.core>=0) key('KeyE');
    if(!s.near&&s.remoteReady) {
      const before=s.load,fees=s.fees;
      if(scenario==='remote') assert(before>=130078,'Checkpoint cargo changed before the remote test');
      key('KeyV');
      assert(!s.load&&s.fees===fees+before-Math.max(1,Math.floor(before*.8)),'Remote payout wrong');
      remote++;
    } else {
      assert(s.near,'Missed the relay');
      key('KeyE');
      assert(s.load===0,'Relay handoff refused');
      local++;
    }
    if(s.bookmark&&!force&&!s.remoteReady) {
      await wait(190);
      key('KeyH');
      assert(!s.bookmark,'Return to strip failed');
    }
  }
  async function finish() {
    stop();await tick();
    if(s.done) {
      for(let i=0;where()==='game'&&i<30;i++) await tick();
      checkPage('win');
      assert(s.surface.remaining===0&&s.purchased===2304,'Incomplete finale');
    } else {
      key('KeyP');checkPage('pause');
    }
    assert(await profile.pending&&profile.db&&!profile.failedWrite,'Latest save failed');
    check();
    const final=snapshot(s);
    const summary={finished:new Date().toISOString(),...clock(),final,firstFit,
      local,loads,remote,firstDirect,warps,peakDry:round(peakDry),gear:[...tested],grades:ranked.size};
    if(full) {
      assert(s.done&&ranked.size===72&&tested.size===14&&firstFit,'Incomplete full campaign');
      assert(s.elapsed>=8*3600&&remote>0&&loads>0&&local>0,'Missing delivery type');
      assert(profile.serial>2000&&frames()>500000,'Missing frames or autosaves');
    }
    sessionStorage.setItem(previous,JSON.stringify(summary));
    location.reload();
  }
  if(scenario==='late') {
    assert(s.grade===60&&s.lines.length===39,'Wrong fleet save');
    for(const slot of s.roster) {
      await equip(slot);tested.add(s.label);
      set(7,true);pad.axes[1]=-1;
      await wait(740);
      check();
    }
    await mapAfterDelivery();
    return finish();
  }
  async function mapAfterDelivery() {
    await unload(true);
    await mapTo((s.plot+13)%72);
  }
  if(scenario==='remote'||scenario==='finale') {
    const before=s.load;
    await tick();
    const percent=document.querySelector('#percent').textContent;
    assert(s.grade===71&&s.vehicle===6,'Wrong endgame fixture');
    if(scenario==='remote') {
      assert(!s.remoteReady&&percent==='96.98%','Premature 97% label');
      key('KeyV');
      assert(!s.fees&&s.load===before,'Early remote transfer');
    } else assert(s.remoteReady&&percent==='98.98%','Premature 99% label');
    report('event',{name:'approach',percent,...telemetry()});
  }
  for(;;) {
    await tick();
    if(s.elapsed-lastTick<.07&&s.grade===lastGrade&&!s.done) continue;
    const time=s.elapsed,dt=time-lastTick;
    check();
    if(time-lastSample>=300) {report('sample',telemetry());lastSample=time;}
    if(s.grade!==lastGrade) {
      assert(s.grade===lastGrade+1,'Skipped a blueprint');
      const rec={...telemetry(),blueprint:milestones[s.grade][0],kit:s.label,
                 seconds:round(time-lastTime),wallInterval:round(wall()-lastWall),loads,local,remote};
      report('grade',rec);
      lastTime=time;lastWall=wall();lastGrade=s.grade;ranked.add(s.grade);
    }
    if(s.done) return finish();
    checkPage('game');
    if((s.remoteReady&&!remote&&s.load&&!s.near&&scenario!=='finale')||s.full) {
      await unload();
      if(scenario==='remote'&&remote===1) {
        assert(firstDirect>=Math.ceil(s.surface.total*97/100)&&s.sent===s.surface.cleaned,'Missing remote threshold');
        return finish();
      }
      dry=0;lastTick=s.elapsed;
      continue;
    }
    if(s.trips&&!s.autoFit) {
      await tune();
      if(early&&firstFit) {
        await mapTo((s.plot+13)%72);
        return finish();
      }
    }
    const want=s.roster.at(-1);
    if(s.slot!==want) {
      if(s.load>capacity(s.grade,s.ranks,Math.max(0,want-7))) await unload();
      await equip(want);
      dry=0;lastTick=s.elapsed;continue;
    }
    tested.add(s.label);
    if(s.core>=0) key('KeyE');
    if(full&&s.trips&&s.load>=1800&&s.kits.belt&&time-lastTry>1.4&&!s.remoteReady&&!s.near) {
      lastTry=time;
      if(!s.buildPlan.belt&&await place('belt')&&s.inlet>=0) {
        const before=s.load;
        if(s.core>=0) key('KeyE');
        key('KeyE');
        if(s.load<before) loads++;
        target=null;dry=0;lastTick=s.elapsed;continue;
      }
    }
    if(!target||time>=steerAt||!s.surface.tileLeft[target.i]||distance(s.up,target.n)<3) {
      target=route(s,dry>2);
      steerAt=time+2.15;
      assert(target,'No dust target');
      if(dry>3.4&&time-travel>14&&(distance(s.up,target.n)>110||dry>8)) {
        const index=plotAt(cellAt(target.n));
        if(s.load) await unload(true);
        await mapTo(index);
        dry=0;lastTick=s.elapsed;continue;
      }
    }
    const yaw=Math.atan2(target.n.dot(s.right),target.n.dot(s.front));
    const speed=s.velocity.length();
    if((speed<1.25&&dry>.45||dry>3.45)&&time>avoid+.8) {
      side=side===1?-1:1;avoid=time+1.15;
    }
    // The game's default right-stick response is soft, with a 16% dead zone.
    const turn=time<avoid?(time>avoid-.78?.4:2.8)*side:clamp(yaw*7,-3.1,3.1);
    pad.axes[2]=Math.abs(turn)<.012?0:Math.sign(turn)*(.16+.84*(Math.abs(turn)/3.46)**(1/1.42));
    pad.axes[1]=Math.abs(yaw)>.9?-.71:-1;
    set(0,(dry>.8||speed<1.3&&dry>.25)&&s.lift<3.15);
    set(7,true);
    dry=lastDust===s.surface.cleaned?dry+dt:0;
    peakDry=Math.max(peakDry,dry);
    lastDust=s.surface.cleaned;lastTick=time;
  }
}
run().catch(error=>report('FAIL',{message:error.message,screen:where(),stack:error.stack?.split('\n').slice(0,3)}));
