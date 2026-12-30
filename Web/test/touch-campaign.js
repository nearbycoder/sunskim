// The test page drives the installed game using only hit-tested touch
// contacts. Navigation uses the visible scanner and travel map. Checkpoints
// come from the same file picker buttons a player uses to back up a shift.
async function touchCampaign() {
  const scenario=new URLSearchParams(location.search).get('case');
  const campaign=scenario==='campaign',fresh=campaign||scenario==='first';
  const report=(kind,data)=>console.log('SUNLIVE '+kind+' '+encodeURIComponent(JSON.stringify(data)));
  const round=t=>Math.round(t*1000)/1000;
  const total={starts:0,scans:0,readings:0,located:0,turns:0,flights:0,travels:0,
    saves:0,reloads:0,local:0,lines:0,remote:0,pickups:0,denied:0,otherInputs:0,retries:0};
  const stats=()=>({...total,...combined()});
  let fingers,landscape=false;
  const prior={},kits=new Set(),swept=new Set();
  const cargo=()=>number('load'),credits=()=>number('credits');
  const action=name=>q('#action-row [data-act="'+name+'"]');
  const button=name=>q('[data-press="'+name+'"]');
  const offer=label=>!action('interact').hidden&&action('interact').textContent.includes(label);
  const remote=()=>text('grade')==='99%'&&!action('remote').hidden;
  const gradeShown=()=>screenIs('win')||text('grade')==='Grade 72'?72:
    ['97%','99%'].includes(text('grade'))?71:parseInt(text('grade').slice(5))-1;
  const gl=()=>q('#world').getContext('webgl2');
  const settle=async()=>{await wait(95);await new Promise(r=>win().requestAnimationFrame(r));};
  function combined() {
    const counts={};
    for(const [k,n] of Object.entries(fingers.stats)) counts[k]=k==='concurrent'?
      Math.max(n,prior[k]||0):n+(prior[k]||0);
    return counts;
  }
  async function tap(name,page) {
    await fingers.tap(name);
    if(page) assert(screenIs(page),name+' opened '+doc().body.dataset.screen+' instead of '+page);
  }
  async function enter(offline) {
    if(fingers) Object.assign(prior,combined());
    landscape=offline&&!landscape;
    player.width=landscape?844:390;
    player.height=landscape?390:844;
    await load(offline);
    assert(win().innerHeight===+player.height&&win().innerWidth===+player.width,'Wrong phone layout');
    for(const type of ['keydown','mousedown','wheel','pointerdown']) doc().addEventListener(type,e=>{
      if(e.pointerType!=='touch') total.otherInputs++;
    },true);
    // Portrait uses the floating left pad. Landscape uses fixed right.
    fingers=fingerControls(win(),landscape);
    await tap('settings','settings');
    if(!offline) {
      await tap('pref:scale');await tap('pref:scale');await tap('pref:frameCap');await tap('pref:fps');
    } else {
      await tap('pref:mirror');await tap('pref:fixed');
    }
    for(const [key,value] of [['scale','Low'],['frameCap','30'],['fps','On'],
      ['mirror',landscape?'Right':'Left'],['fixed',landscape?'Fixed':'Floating']])
      assert(q('[data-act="pref:'+key+'"]').textContent.includes(value),'Lost '+key);
    await tap('back','title');
  }
  async function snapshot(save) {
    await tap('pause','pause');
    if(save) {
      await tap('save','pause');
      await until(()=>text('toast').includes('saved'),'journal not committed');
      total.saves++;
    }
    await tap('files','files');
    let result;
    function capture(e) {
      const link=e.target.closest('a[download]');
      if(!link) return;
      e.preventDefault();
      if(link.download.endsWith('.sunskim')&&link.href.startsWith('blob:'))
        result=win().fetch(link.href).then(r=>r.json());
    }
    doc().addEventListener('click',capture,true);
    try {await tap('export','files');} finally {doc().removeEventListener('click',capture,true);}
    assert(result,'File not exported');
    const {data:d}=await result;
    const {grade,total:size,cleaned,trips,sent,fees,load,locker,credits,claimed,autoFit}=d;
    const inTransit=d.packets.reduce((n,p)=>n+p[1],0);
    assert(cleaned===sent+load+locker+inTransit,'Missing cargo');
    assert(!fees||100*cleaned>=97*size,'Premature fees');
    assert((d.completedAt||d.elapsed)+.1>=420*grade,'Throughput exceeded');
    await tap('back','pause');await tap('resume','game');
    return {grade,total:size,cleaned,trips,sent,fees,load,locker,inTransit,credits,claimed,autoFit,
      ranks:d.ranks.reduce((a,b)=>a+b,0),cores:d.found.reduce((a,b)=>a+b,0),travel:round(d.travel),
      elapsed:round(d.elapsed),completedAt:round(d.completedAt)};
  }
  async function reload(saved) {
    await enter(true);await tap('begin','game');
    const next=await snapshot(false);
    for(const key of Object.keys(saved)) if(!['elapsed','travel'].includes(key))
      assert(next[key]===saved[key],'Changed '+key+' after reload at grade '+saved.grade);
    total.reloads++;
    report('event',{kind:'reload',grade:saved.grade,width:win().innerWidth,height:win().innerHeight,landscape});
  }
  async function garage() {
    await tap('garage','garage');
    const last=[...doc().querySelectorAll('#panel [data-act^="gear:"]')].at(-1);
    if(!last.classList.contains('equipped')) await tap(last.dataset.act);
    if(screenIs('garage')) await tap('back','game');
    await settle();
    kits.add(text('tool'));
  }
  async function fly() {
    assert(!cargo(),'Loaded map flight');
    await tap('map','map');
    const score=el=>parseFloat(el.textContent.match(/(\d+(?:\.\d+)?)%/)[1]);
    const least=sel=>[...doc().querySelectorAll(sel)].sort((a,b)=>score(a)-score(b))[0].closest('button').dataset.act;
    await tap(least('.zones button b'),'map');
    await tap(least('.sites small'),'game');
    total.travels++;
  }
  async function firstPlan() {
    const balance=credits();
    await tap('shop','shop');
    await tap('priority:3','shop');
    const quote=q('.fit-quote .gold');
    assert(quote.textContent.includes('4,626'),'Unexpected Scouting price');
    await tap(quote.dataset.act,'shop');
    assert(q('.workbar small').textContent==='3 / 2,304 fitted','Wrong rank count');
    await tap('auto','shop');
    assert(q('[data-act="auto"]').classList.contains('chosen'),'Auto-fit failed');
    await tap('back','game');await settle();
    assert(balance-credits()===4626,'Wrong checkout cost');
    report('event',{kind:'first',earned:6200,balance,credits:credits(),cores:number('cores')});
  }
  async function stop() {
    fingers.release();
    if(screenIs('game')&&button('toggle').classList.contains('on')) fingers.press('toggle');
    await settle();
  }
  function checkLock() {
    if(!button('remote').hidden||button('remote').getClientRects().length)
      throw Error('Rocket visible below 97%');
    total.denied++;
  }
  async function collect() {
    if(!offer('Collect core')) return;
    fingers.press('interact');total.pickups++;await settle();
  }
  async function conveyor() {
    await tap('build','build');await tap('place:belt','game');
    await until(()=>offer('Load line'),'conveyor');
    const load=cargo(),balance=credits();
    fingers.press('interact');
    await until(()=>!cargo(),'handoff');
    assert(credits()===balance,'Paid before arrival');
    await until(()=>credits()===balance+load,'belt arrival');
    total.lines++;
    report('event',{kind:'belt',load,balance,credits:credits()});
  }
  async function deliver(hop) {
    await stop();
    if(!action('interact').hidden) await wait(460);
    await collect();
    let shuttle=false;
    const load=cargo(),balance=credits();
    if(load&&remote()) {
      assert(!button('remote').hidden,'Hidden rocket after 97%');
      fingers.press('remote');await until(()=>!cargo(),'remote');
      report('event',{kind:'remote',load,balance,credits:credits()});
      total.remote++;
    } else if(load) {
      if(text('grade')!=='99%') checkLock();
      for(let attempt=0;attempt<4&&cargo();attempt++) {
        if(attempt) {total.retries++;await wait(380);}
        await collect();
        if(action('interact').hidden) {
          fingers.press('home');
          await until(()=>!action('interact').hidden,'landing',43000);
          total.flights++;shuttle=true;
        }
        await collect();
        const line=offer('Load line');
        if(!line&&!offer('Ship')) continue;
        fingers.press('interact');await settle();
        if(cargo()) continue;
        if(line) {
          await until(()=>!text('tank-hint').includes('in transit'),'parcel',50000);
          total.lines++;
        } else {
          total.local++;
          if(fresh&&total.local===1) {
            assert(load===6200&&credits()-balance===load,'Missing full payment');
            await firstPlan();hop=true;
          }
        }
      }
      assert(!cargo(),'Delivery failed after braking');
    }
    if(hop) await fly();
    else if(shuttle) {fingers.press('home');await settle();}
  }
  // Use only the mint marker on the painted scanner to steer. A new touch
  // starts when a camera drag runs out of screen, as on an actual handset.
  function bearing() {
    const radar=q('#radar'),size=radar.width;
    const pixel=radar.getContext('2d').getImageData(0,0,size,size).data;
    let x=0,y=0,n=0;
    for(let row=9;row<size-9;row+=2) for(let col=9,p=4*(row*size+9);col<size-9;col+=2,p+=8) {
      if(pixel[p+1]>248&&Math.abs(pixel[p]-116)<13&&Math.abs(pixel[p+2]-220)<13) {
        n++;x+=col+.5;y+=row+.5;
      }
    }
    total.readings++;
    if(n<6) return;
    total.located++;
    return Math.atan2(x/n-size/2,size/2-y/n);
  }

  await enter(false);
  const stores=(await caches.keys()).filter(s=>s.startsWith('sunskim-vesper-'));
  assert(stores.length===1,'Unexpected caches');
  const worker=stores[0],files=(await (await caches.open(worker)).keys()).length;
  const ext=gl().getExtension('WEBGL_debug_renderer_info');
  const renderer=ext?gl().getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL 2';
  assert((await fetch('/deny-all-game-requests',{method:'POST'})).ok,'Origin online');
  if(fresh) await tap('begin','game');
  else {
    await tap('files','files');
    chooseFile(await (await fetch('/checkpoint')).text());
    await until(()=>screenIs('accept'),'save picker');await tap('accept');
    await until(()=>screenIs('game'),'campaign committed');
  }
  const initial=await snapshot(false);
  if(fresh) assert(!initial.cleaned&&!initial.grade&&!initial.ranks,'Unexpected initial progress');
  report('start',{initial,worker,files,renderer,width:win().innerWidth,height:win().innerHeight,
    frameCap:30,quality:'low',started:new Date().toISOString()});
  if(scenario==='remote') checkLock();
  if(scenario==='late') await garage();
  const origin=performance.now(),time=()=>(performance.now()-origin)/1000;
  let grade=initial.grade,lastGrade=0,lastElapsed=initial.elapsed,lastLoad=0,lastGain=0,lastSample=-200;
  let jump=-3,evade=1,blocked=0,peak=0,hopAt=-20;
  async function sweep() {
    assert(screenIs('game'),'Wrong screen for touch sweep');
    kits.add(text('tool'));total.starts++;
    if(!button('toggle').classList.contains('on')) fingers.press('toggle');
    fingers.steer(1,0,false);lastGain=time();lastLoad=cargo();blocked=0;
    await settle();
  }
  function finish(t,final) {
    assert(total.located&&total.turns&&!total.otherInputs,'Expected only touch and visible ring');
    report('PASS',{wall:round(t),final,...stats(),kits:[...kits],swept:[...swept]});
  }
  await sweep();
  if(fresh) {
    await until(()=>cargo()>=330,'short pass');
    swept.add(text('tool'));await stop();checkLock();await conveyor();await sweep();
  }
  for(;;) {
    await wait(98);
    const t=time(),won=screenIs('win'),kit=text('tool');
    assert(screenIs('game')||won,'Wrong screen '+doc().body.dataset.screen);
    assert(!total.otherInputs&&doc().body.dataset.device==='touch','Switched away from touch');
    assert(!gl().isContextLost()&&t-lastGrade<1500,'Lost graphics or no blueprint in 25 minutes');
    if(t-lastSample>=120) {
      report('sample',{wall:round(t),grade,kit,load:cargo(),credits:credits(),progress:text('percent'),
        width:win().innerWidth,height:win().innerHeight,...stats()});
      lastSample=t;
    }
    if(won||gradeShown()>grade) {
      await stop();
      if(won) {
        assert(q('#panel').textContent.includes('2,304 ranks fitted'),'Final workshop');
        await tap('resume','game');
      }
      const state=await snapshot(true);
      assert(state.grade===grade+1,'Skipped blueprint');
      grade=state.grade;
      report('grade',{kit,...state,...stats(),wall:round(t),wallInterval:round(t-lastGrade),
        interval:round((state.completedAt||state.elapsed)-lastElapsed),dry:round(peak)});
      peak=0;lastElapsed=state.elapsed;lastGrade=t;
      if(grade%12===0) await reload(state);
      if(grade===72) {
        assert(won&&state.total===state.cleaned,'Missing victory');
        if(campaign) assert(kits.size===14&&swept.size===14&&total.reloads===6&&total.saves===72&&
          total.remote&&total.lines&&total.local&&stats().concurrent>=3,'Missing touch coverage');
        finish(t,state);return;
      }
      await garage();await sweep();continue;
    }
    if(cargo()>lastLoad) {swept.add(kit);lastGain=t;}
    lastLoad=cargo();
    if(scenario==='late'&&t>=50) break;
    const dry=t-lastGain,hop=dry>5.8&&t-hopAt>15;
    peak=Math.max(peak,dry);
    if(q('#cargo').classList.contains('full')||hop||(!total.remote&&remote())) {
      await deliver(hop);
      if(scenario==='first'&&total.local||scenario==='remote'&&total.remote) break;
      if(hop) hopAt=time();
      await garage();await sweep();continue;
    }
    await collect();
    if(screenIs('win')) continue;
    if(q('#radar').hidden) {await tap('scan');total.scans++;continue;}
    const angle=bearing();
    if(dry>1.05&&t-jump>1.4) {
      jump=t;
      if(dry>2) {evade=-evade;blocked=t+.62;}
    }
    const turn=angle===undefined?0:t<blocked?evade*.31:Math.max(-.34,Math.min(.34,angle*.68));
    if(Math.abs(turn)>.0005) total.turns++;
    fingers.steer(1,turn,t-jump<.36);
  }
  await stop();
  const final=await snapshot(true);
  await reload(final);
  assert(final.cleaned>initial.cleaned,'No touch progress');
  if(scenario==='first') {
    assert(final.ranks===3&&total.lines===1&&total.local===1&&total.travels,'First orders');
    // Prove the other grip really moves the pilot before a long run.
    await garage();await sweep();
    fingers.steer(1,.2,true);
    await wait(300);
    fingers.steer(1,-.2,false);
    await until(()=>cargo()>100,'fixed right pad');
    await stop();
    const rotated=await snapshot(true);
    assert(rotated.travel>final.travel&&rotated.load>100&&rotated.sent===final.sent,'No landscape sweep');
    report('event',{kind:'right-pad',load:rotated.load,travel:rotated.travel-final.travel});
    await reload(rotated);
    finish(time(),rotated);return;
  }
  if(scenario==='remote') assert(final.fees>initial.fees&&total.remote===1,'Remote payment');
  finish(time(),final);
}
touchCampaign().catch(e=>console.log('SUNLIVE FAIL '+encodeURIComponent(JSON.stringify({
  error:e.message,where:e.stack?.slice(0,440),page:doc()?.body?.dataset.screen,
  load:q('#load')?.textContent,notice:q('#toast')?.textContent
}))));
