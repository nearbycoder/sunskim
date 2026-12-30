// This pilot runs in the parent page. It reads the mint ring painted on the
// visible scanner, on-screen text and ordinary campaign exports. No simulation
// state, map masks, input handlers or frame times are exposed to it.
const report=(key,value)=>console.log('SUNLIVE '+key+' '+encodeURIComponent(JSON.stringify(value)));
const rounded=x=>Math.round(x*1000)/1000;
const tick=()=>new Promise(resolve=>win().requestAnimationFrame(resolve));
const scenario=new URLSearchParams(location.search).get('case');
const campaign=scenario==='campaign';
const timing=typeof measureShift==='function'?measureShift():null;
const controls={scans:0,readings:0,located:0,turns:0,jumps:0,starts:0,flights:0,travels:0,
  saves:0,reloads:0,local:0,remote:0,pickups:0,denied:0};
const stats=()=>({...controls});
const action=name=>q('#action-row [data-act="'+name+'"]');
const equipment=new Set();
const sweeping=new Set();
const credits=()=>number('credits');
const amount=()=>number('load');
const full=()=>q('#cargo').classList.contains('full');
const goal=()=>text('grade');
const seenGrade=()=>screenIs('win')||goal()==='Grade 72'?72:
  ['97%','99%'].includes(goal())?71:parseInt(goal().slice(5))-1;
const page=()=>doc().body.dataset.screen;
async function choose(name) {
  const list=doc().querySelectorAll('button[data-act="'+name+'"]');
  const item=[...list].find(b=>b.getClientRects().length&&!b.disabled);
  assert(item,'Missing '+name+' on '+page());
  item.scrollIntoView({block:'center',behavior:'instant'});
  await tick();
  const bounds=item.getBoundingClientRect();
  const target=doc().elementFromPoint(bounds.left+bounds.width/2,bounds.top+bounds.height/2);
  assert(item.contains(target),'Blocked '+name+' on '+page());
  item.click();
  await tick();
}
async function inspect(save) {
  timing?.phase('journal');
  press('KeyP');
  assert(screenIs('pause'),'Cannot pause for export');
  if(save) {
    await choose('save');
    await until(()=>text('toast').includes('saved'),'committing journal');
    controls.saves++;
  }
  await choose('files');
  const {data}=JSON.parse(await exportFile());
  press('Escape');press('Escape');
  assert(screenIs('game'),'Returning from files');
  const {total,grade,elapsed,completedAt,cleaned,trips,sent,fees,load,locker,ranks,found,claimed,travel,credits,packets}=data;
  const inTransit=packets.reduce((n,p)=>n+p[1],0);
  assert(cleaned===sent+load+locker+inTransit,'Cargo conservation');
  assert((completedAt||elapsed)+.1>=420*grade,'Grade earned too soon');
  assert(!fees||100*cleaned>=97*total,'Early remote deduction');
  return {grade,elapsed:rounded(elapsed),completedAt:rounded(completedAt),total,cleaned,trips,sent,fees,
    load,locker,inTransit,credits,travel:rounded(travel),ranks:ranks.reduce((n,v)=>n+v,0),
    cores:found.reduce((n,v)=>n+v,0),claimed,autoFit:data.autoFit};
}
async function restartOffline(saved) {
  timing?.phase('reload');
  await load(true);
  await choose('begin');
  await until(()=>screenIs('game')&&credits()===saved.credits,'offline continue');
  const next=await inspect(false);
  for(const k of ['grade','total','cleaned','trips','sent','fees','load','locker','inTransit','credits',
                  'ranks','cores','claimed','autoFit','completedAt'])
    assert(next[k]===saved[k],'Changed '+k+' after reload at '+saved.grade);
  controls.reloads++;
}
function mouse(type,x=0) {
  const canvas=q('#world');
  canvas.dispatchEvent(new (win().MouseEvent)(type,{view:win(),button:0,buttons:type==='mouseup'?0:1,
    clientX:win().innerWidth/2,clientY:win().innerHeight/2,movementX:x,bubbles:true,cancelable:true}));
}
function stop() {
  key('KeyW','keyup');key('ShiftLeft','keyup');mouse('mouseup');
}
function start() {
  timing?.phase('sweep');
  assert(screenIs('game'),'Cannot sweep in '+page());
  key('KeyW','keydown');
  mouse('mousedown');
  controls.starts++;
}
function heading() {
  const radar=q('#radar');
  if(radar.hidden) {
    press('KeyF');
    controls.scans++;
    return;
  }
  // Locate the centre of the guidance ring. Exclude the outer border, the
  // player arrow, the relay marker and the yellow sun cores.
  const dim=radar.width;
  const pixels=radar.getContext('2d').getImageData(0,0,dim,dim).data;
  let x=0,y=0,n=0;
  for(let row=8;row<dim-8;row+=2) {
    for(let col=8,pos=4*(row*dim+8);col<dim-8;col+=2,pos+=8) {
      if(pixels[pos+1]>248&&pixels[pos]>=103&&pixels[pos]<=127&&pixels[pos+2]>206&&pixels[pos+2]<232) {
        x+=col+.5;y+=row+.5;n++;
      }
    }
  }
  controls.readings++;
  if(n<6) return;
  controls.located++;
  return Math.atan2(x/n-dim*.5,dim*.5-y/n);
}
async function fit() {
  timing?.phase('workshop');
  press('KeyQ');
  assert(screenIs('shop'),'Opening workshop');
  const auto=q('#panel [data-act="auto"]');
  if(!auto.classList.contains('chosen')) await choose('auto');
  assert(q('#panel [data-act="auto"]').classList.contains('chosen'),'Auto-fit failed');
  press('Escape');
  assert(screenIs('game'),'Leaving workshop');
}
async function garage() {
  timing?.phase('garage');
  // Unlocked equipment is listed in order of availability.
  press('KeyR');
  assert(screenIs('garage'),'Opening garage');
  const last=[...doc().querySelectorAll('#panel [data-act^="gear:"]')].at(-1);
  assert(last,'Missing gear');
  if(last.classList.contains('equipped')) press('Escape');
  else await choose(last.dataset.act);
  if(screenIs('garage')) press('Escape'); // A smaller tank can require a stop first.
  assert(screenIs('game'),'Leaving garage');
  await tick();
  equipment.add(text('tool'));
}
async function mapHop() {
  timing?.phase('map');
  assert(amount()===0,'Map flight with cargo');
  press('KeyM');
  assert(screenIs('map'),'Travel map');
  const score=item=>parseFloat(item.textContent.match(/(\d+(?:\.\d+)?)%/)[1]);
  const least=selector=>[...doc().querySelectorAll(selector)].sort((a,b)=>score(a)-score(b))[0];
  await choose(least('.zones [data-act^="region:"] b').closest('button').dataset.act);
  await choose(least('.sites small').closest('button').dataset.act);
  assert(screenIs('game'),'Travelling to new worksite');
  controls.travels++;
}
function recoverCore() {
  const b=action('interact');
  if(!b.hidden&&b.textContent.includes('Collect core')) {
    press('KeyE');controls.pickups++;
    return true;
  }
  return false;
}
async function send(hop) {
  timing?.phase('delivery');
  stop();await tick();await tick();
  // At speed the ship prompt can disappear as the wheels brake. Let the rig
  // settle before deciding whether we can deliver without a shuttle.
  if(!action('interact').hidden) await wait(450);
  if(recoverCore()) {await tick();await tick();await wait(90);}
  const load=amount(),balance=credits();
  let remote=false,shuttle=false;
  if(load) {
    if(goal()==='99%'&&!action('remote').hidden) {
      press('KeyV');
      controls.remote++;remote=true;
    } else {
      if(!controls.denied&&goal()!=='99%') {
        press('KeyV');
        assert(text('toast').includes('97%')&&amount()===load,'Early remote accepted');
        controls.denied++;
      }
      for(let attempt=0;amount()&&attempt<4;attempt++) {
        if(attempt) {
          assert(amount()===load,'Partial delivery at relay');
          report('event',{kind:'handoff',load,attempt,near:!action('interact').hidden,
            prompt:action('interact').textContent,notice:text('toast'),kit:text('tool')});
        }
        if(recoverCore()) {await tick();await tick();await wait(90);}
        if(action('interact').hidden) {
          press('KeyH');
          await until(()=>!action('interact').hidden,'Shuttle landing',43000);
          controls.flights++;shuttle=true;
        }
        if(recoverCore()) {await tick();await tick();await wait(90);}
        if(!action('interact').hidden&&action('interact').textContent.includes('Ship')) {
          press('KeyE');
          await tick();await tick();
          if(amount()) await wait(370);
        }
      }
      assert(!amount(),'Delivery failed after braking: '+[page(),amount(),text('toast'),action('interact').textContent]);
      controls.local++;
    }
    await until(()=>!amount(),'Handing over cargo');
    if((controls.local===1&&campaign)||scenario==='first') {
      const earned=credits()-balance;
      assert(earned===load,'Unexpected first payment');
      await fit();
      report('event',{kind:'first',earned,balance:balance+earned,credits:credits(),cores:number('cores')});
    }
  }
  if(hop||scenario==='first'||campaign&&controls.local===1) await mapHop();
  else if(shuttle) {
    press('KeyH');
    await tick();await tick();
  }
  if(remote&&controls.remote===1) report('event',{kind:'remote',load,balance,credits:credits()});
}

async function radarPilot() {
  await load(false);
  const cachesHere=(await caches.keys()).filter(k=>k.startsWith('sunskim-vesper-'));
  assert(cachesHere.length===1,'Unexpected caches');
  const worker=cachesHere[0],files=(await (await caches.open(worker)).keys()).length;
  assert(files>=80,'Missing assets');
  const canvas=q('#world'),gl=canvas.getContext('webgl2');
  const ext=gl.getExtension('WEBGL_debug_renderer_info');
  const renderer=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL 2';
  await choose('settings');
  if(timing) {
    assert(q('[data-act="pref:frameCap"] b').textContent==='Display','Expected display rate');
    assert(q('[data-act="pref:scale"] b').textContent==='Auto','Expected automatic resolution');
  } else {
    await choose('pref:frameCap');
    assert(q('[data-act="pref:frameCap"]').textContent.includes('30'),'Expected 30 fps preference');
  }
  press('Escape');
  assert((await fetch('/deny-all-game-requests',{method:'POST'})).ok,'Origin still online');
  if(campaign||scenario==='first') await choose('begin');
  else {
    await choose('files');
    chooseFile(await (await fetch('/checkpoint')).text());
    await until(()=>screenIs('accept'),'checkpoint confirmation');
    await choose('accept');
  }
  await until(()=>screenIs('game')&&text('load').includes('/'),'initial frame');
  const initial=await inspect(false);
  if(campaign||scenario==='first')
    assert(!initial.grade&&!initial.cleaned&&!initial.credits&&!initial.ranks,'Unexpected progress');
  report('start',{renderer,worker,files,initial,width:win().innerWidth,height:win().innerHeight,
    started:new Date().toISOString()});
  if(scenario==='remote') {
    press('KeyV');
    assert(text('toast').includes('97%')&&amount()===initial.load,'Early remote accepted');
    controls.denied++;
  }
  let grade=initial.grade;
  if(scenario==='late') await garage();
  equipment.add(text('tool'));
  const activeCanvas=()=>q('#world').getContext('webgl2');
  let lastAmount=amount(),lastIncrease=0,lastGrade=0,sample=-100,refresh=0;
  let jump=-9,lastHop=-100,lastElapsed=initial.elapsed,peakDry=0,blocked=0,evade=1;
  const origin=performance.now();
  const elapsed=()=>(performance.now()-origin)/1000;
  timing?.begin();
  start();
  const beginPass=()=>{
    start();lastIncrease=elapsed();lastAmount=amount();refresh=0;blocked=0;
  };
  while(true) {
    await wait(98);
    const t=elapsed(),kit=text('tool'),winScreen=screenIs('win');
    assert(screenIs('game')||winScreen,'Unexpected screen '+page());
    assert(t-lastGrade<1500,'No blueprint after 25 minutes');
    assert(!activeCanvas().isContextLost(),'Lost rendering context');
    assert(doc().body.dataset.device==='keys','Unexpected input change');
    if(t-sample>120) {
      report('sample',{grade,wall:rounded(t),kit,load:amount(),credits:credits(),progress:text('percent'),...stats()});
      sample=t;
    }
    if(winScreen||seenGrade()>grade) {
      timing?.flush(grade+1,winScreen);
      stop();
      if(winScreen) {
        assert(q('#panel').textContent.includes('2,304 ranks fitted'),'Final ranks');
        await choose('resume');
      }
      const current=await inspect(true);
      assert(current.grade===grade+1,'Skipped a blueprint');
      grade=current.grade;
      const record={kit,...current,...stats(),wall:rounded(t),wallInterval:rounded(t-lastGrade),
        interval:rounded((current.completedAt||current.elapsed)-lastElapsed),dry:rounded(peakDry)};
      report('grade',record);
      lastElapsed=current.elapsed;lastGrade=t;peakDry=0;
      if(grade%12===0) await restartOffline(current);
      if(grade===72) {
        assert(winScreen&&current.cleaned===current.total&&current.ranks===2304,'Incomplete shift');
        if(campaign) {
          assert(t>=420*72&&controls.reloads===6&&controls.remote&&controls.denied,'Campaign controls');
          assert(equipment.size===14&&sweeping.size===14,'Tool missing');
        }
        report('PASS',{wall:rounded(t),final:current,...stats(),kits:[...equipment],swept:[...sweeping]});
        return;
      }
      await garage();
      beginPass();
      continue;
    }
    if((scenario==='remote'||campaign&&!controls.remote)&&goal()==='99%'&&amount()&&!action('remote').hidden) {
      await send(false);
      if(scenario==='remote') break;
      beginPass();continue;
    }
    if(scenario==='late'&&t>=55) break;
    const load=amount();
    if(load>lastAmount) {
      sweeping.add(kit);
      lastIncrease=t;
    }
    lastAmount=load;
    const dry=t-lastIncrease;
    peakDry=Math.max(dry,peakDry);
    const hop=dry>5.8&&t-lastHop>15;
    if(full()||hop) {
      await send(hop);
      if(scenario==='first'&&controls.local) break;
      if(hop) lastHop=elapsed();
      await garage();
      beginPass();continue;
    }
    recoverCore();
    if(dry>1.05&&t-jump>1.35) {
      press('Space');jump=t;controls.jumps++;
      if(dry>2.1) {blocked=t+.62;evade=-evade;}
    }
    if(q('#radar').hidden||t>=refresh) {
      const angle=heading();
      if(angle!==undefined) {
        const delta=t<blocked?evade*.31:Math.max(-.34,Math.min(.34,angle*.68));
        const shift=Math.round(delta/.00225);
        if(shift) {mouse('mousemove',shift);controls.turns++;}
      }
      refresh=t+.095;
    }
  }
  stop();
  timing?.flush(grade,true);
  const wall=rounded(elapsed()),final=await inspect(true);
  await restartOffline(final);
  assert(final.cleaned>initial.cleaned&&controls.located>0&&controls.turns>0,'No radar progress');
  if(scenario==='first') assert(final.ranks===3&&final.autoFit&&final.trips===1&&controls.travels===1,'Missing first order');
  if(scenario==='remote') assert(controls.remote===1&&final.fees>initial.fees,'Missing remote payment');
  report('PASS',{wall,final,...stats(),kits:[...equipment],swept:[...sweeping]});
}
radarPilot().catch(e=>report('FAIL',{error:e.message,where:e.stack?.slice(0,500),
  page:doc()?.body?.dataset.screen,load:q('#load')?.textContent,notice:q('#toast')?.textContent,
  action:action('interact')?.textContent,hidden:action('interact')?.hidden,...stats()}));
