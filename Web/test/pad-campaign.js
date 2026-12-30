// End-to-end gamepad pilot. No key, mouse or touch events, menu clicks,
// scroll or focus calls. The public game sees only a standard Gamepad API.
// The parent observes the HUD and intercepts downloads for in-memory checks.
async function padCampaign() {
  const scenario=new URLSearchParams(location.search).get('case');
  const campaign=scenario==='campaign',fresh=campaign||scenario==='first';
  const report=(key,data)=>console.log('SUNLIVE '+key+' '+encodeURIComponent(JSON.stringify(data)));
  const rounded=t=>Math.round(t*1000)/1000;
  const {pad,hold,active,connect,tap,select,counts,tick,A,B,X,Y,RT,View,Menu,RS,Up,Down,Left}=controllerPilot();
  const total={starts:0,scans:0,readings:0,located:0,turns:0,jumps:0,flights:0,travels:0,
    saves:0,reloads:0,local:0,lines:0,remote:0,pickups:0,denied:0,otherInputs:0};
  const stats=()=>({...total,...counts()});
  const kits=new Set(),swept=new Set();
  const credits=()=>number('credits'),cargo=()=>number('load');
  const action=name=>q('#action-row [data-act="'+name+'"]');
  const offered=label=>!action('interact').hidden&&action('interact').textContent.includes(label);
  const remote=()=>text('grade')==='99%'&&!action('remote').hidden;
  const observedGrade=()=>screenIs('win')||text('grade')==='Grade 72'?72:
    ['97%','99%'].includes(text('grade'))?71:parseInt(text('grade').slice(5))-1;
  const gl=()=>q('#world').getContext('webgl2');
  const settle=async()=>{await tick();await tick();await tick();};
  const stop=()=>{pad.axes.fill(0);hold(RT,0);};
  async function enter(offline) {
    await load(offline);
    for(const type of ['pointerdown','mousedown','touchstart','keydown','wheel'])
      doc().addEventListener(type,()=>total.otherInputs++,true);
    await connect();
    assert(text('begin-label')===(offline?'Continue shift':'Start shift'),'Unexpected campaign');
    await select('settings','settings');
    if(!offline) {
      await select('pref:scale','settings');
      await select('pref:scale','settings');
      await select('pref:frameCap','settings');
      await select('pref:fps','settings');
    }
    for(const [key,expected] of [['scale','Low'],['frameCap','30'],['fps','On']])
      assert(q('[data-act="pref:'+key+'"]').textContent.includes(expected),'Lost '+key);
    await tap(B,'title');
  }
  // Pull a snapshot through Menu, D-pad and A. Blob contents never leave the
  // process. Observe the normal download link without saving it to disk.
  async function snapshot(save) {
    await tap(Menu,'pause');
    if(save) {
      await select('save','pause');
      await until(()=>text('toast').includes('saved'),'journal commit');
      total.saves++;
    }
    await select('files','files');
    let result;
    function capture(e) {
      const link=e.target.closest('a[download]');
      if(!link) return;
      e.preventDefault();
      if(link.download.endsWith('.sunskim')&&link.href.startsWith('blob:'))
        result=win().fetch(link.href).then(r=>r.json());
    }
    doc().addEventListener('click',capture,true);
    try {await select('export','files');}
    finally {doc().removeEventListener('click',capture,true);}
    assert(result,'No campaign export');
    const {data:d}=await result;
    const {grade,total:size,cleaned,trips,sent,fees,load,locker,credits,claimed,autoFit}=d;
    const sum=(n,v)=>n+v;
    const inTransit=d.packets.reduce((n,p)=>n+p[1],0);
    assert(cleaned===sent+load+locker+inTransit,'Lost cargo');
    assert(!fees||100*cleaned>=97*size,'Early remote deduction');
    assert((d.completedAt||d.elapsed)+.1>=grade*420,'Filter rate exceeded');
    await tap(B,'pause');await tap(B,'game');
    return {grade,total:size,cleaned,trips,sent,fees,load,locker,inTransit,credits,claimed,autoFit,
      ranks:d.ranks.reduce(sum,0),cores:d.found.reduce(sum,0),travel:rounded(d.travel),
      elapsed:rounded(d.elapsed),completedAt:rounded(d.completedAt)};
  }
  async function reload(saved) {
    await enter(true);
    await select('begin','game');
    const restored=await snapshot(false);
    for(const key of Object.keys(saved)) if(key!=='elapsed'&&key!=='travel')
      assert(restored[key]===saved[key],'Lost '+key+' at grade '+saved.grade);
    total.reloads++;
  }
  async function garage() {
    await tap(Down,'garage');
    const last=Array.from(doc().querySelectorAll('#panel [data-act^="gear:"]')).at(-1);
    if(!last.classList.contains('equipped')) await select(last.dataset.act);
    // Switching from a hauler to a smaller vehicle may require a trip first.
    if(screenIs('garage')) await tap(B,'game');
    assert(screenIs('game'),'Garage exit');
    kits.add(text('tool'));
  }
  async function mapHop() {
    assert(!cargo(),'Map flight with cargo');
    await tap(View,'map');
    function least(selector) {
      const score=el=>parseFloat(el.textContent.match(/(\d+(?:\.\d+)?)%/)[1]);
      return Array.from(doc().querySelectorAll(selector)).sort((a,b)=>score(a)-score(b))[0].closest('button').dataset.act;
    }
    await select(least('.zones button b'),'map');
    await select(least('.sites small'),'game');
    total.travels++;
  }
  async function firstPlan() {
    const before=credits();
    await tap(Y,'shop');
    await select('priority:2','shop');
    const charge=q('.fit-quote .gold');
    assert(charge.textContent.includes('4,626'),'Expected a three-rank quote');
    await select(charge.dataset.act,'shop');
    assert(q('.workbar small').textContent==='3 / 2,304 fitted','Missing Long hauls ranks');
    await select('auto','shop');
    assert(q('[data-act="auto"]').classList.contains('chosen'),'Auto-fit unavailable');
    await tap(B,'game');
    assert(before-credits()===4626,'First workshop charge');
    report('event',{kind:'first',earned:6200,balance:before,credits:credits(),cores:number('cores')});
  }
  async function belt() {
    await tap(Left,'build');
    await select('place:belt','game');
    await until(()=>offered('Load line'),'first hopper');
    const load=cargo(),balance=credits();
    await tap(X,'game');
    await until(()=>!cargo(),'handoff');
    assert(credits()===balance,'Early belt payment');
    await until(()=>credits()===balance+load,'conveyor arrival');
    report('event',{kind:'belt',load,balance,credits:credits()});
    total.lines++;
  }
  async function collect() {
    if(!offered('Collect core')) return;
    await tap(X);await settle();
    total.pickups++;
  }
  async function reject() {
    const load=cargo();
    await tap(RS,'game');
    assert(load&&load===cargo()&&text('toast').includes('97%'),'Remote accepted early');
    total.denied++;
  }
  async function deliver(hop) {
    stop();await settle();
    if(!action('interact').hidden) await wait(460);
    await collect();
    let shuttle=false;
    if(cargo()) {
      if(remote()) {
        const load=cargo(),balance=credits();
        await tap(RS,'game');
        await until(()=>!cargo(),'remote delivery');
        report('event',{kind:'remote',load,balance,credits:credits()});
        total.remote++;
      } else {
        if(!total.denied&&text('grade')!=='99%') await reject();
        // Re-read the prompt after braking. A moving rig can leave a
        // hopper or coast past a core while the HUD still shows its action.
        const amount=cargo();
        for(let attempt=0;attempt<4&&cargo();attempt++) {
          if(attempt) {
            assert(cargo()===amount,'Partial handoff');
            report('event',{kind:'handoff',amount,attempt,kit:text('tool')});
            await wait(380);
          }
          await collect();
          if(action('interact').hidden) {
            await tap(B,'game');
            await until(()=>!action('interact').hidden,'landing',43000);
            total.flights++;shuttle=true;
          }
          await collect();
          const line=offered('Load line');
          if(!line&&!offered('Ship')) continue;
          const before=credits();
          await tap(X,'game');await settle();
          if(cargo()) continue;
          if(line) {
            await until(()=>!text('tank-hint').includes('in transit'),'line arrival');
            total.lines++;
          } else {
            total.local++;
            if(total.local===1&&fresh) {
              assert(amount===6200&&credits()-before===amount,'First full relay payment');
              await firstPlan();
              hop=true;
            }
          }
        }
        assert(!cargo(),'Delivery failed after braking');
      }
    }
    if(hop) await mapHop();
    else if(shuttle) {await tap(B,'game');await settle();}
  }
  // A mint ring marks the next useful strip. Use the right stick to turn
  // toward it. Keep the analog swing bounded so even a U-turn takes time.
  function steer(dry,t) {
    const radar=q('#radar'),size=radar.width;
    const rgba=radar.getContext('2d').getImageData(0,0,size,size).data;
    let x=0,y=0,n=0;
    for(let i=9;i<size-9;i+=2) {
      for(let j=9,p=4*(size*i+j);j<size-9;j+=2,p+=8) {
        if(rgba[p+1]>248&&Math.abs(rgba[p]-116)<13&&Math.abs(rgba[p+2]-220)<13) {
          n++;x+=j+.5;y+=i+.5;
        }
      }
    }
    total.readings++;
    if(n>=6) {
      total.located++;
      const angle=Math.atan2(x/n-size/2,size/2-y/n);
      const deflection=Math.min(1,Math.abs(angle)*1.7);
      pad.axes[2]=Math.sign(angle)*(.16+.84*deflection**(1/1.42));
      if(deflection>.01) total.turns++;
    } else pad.axes[2]=0;
    if(dry>2) {
      pad.axes[0]=Math.floor(t/1.35)%2 ? .8 : -.8;
      pad.axes[1]=-.65;
    } else {pad.axes[0]=0;pad.axes[1]=-1;}
  }

  await enter(false);
  const stores=(await caches.keys()).filter(k=>k.startsWith('sunskim-vesper-'));
  assert(stores.length===1,'Unexpected caches');
  const worker=stores[0],files=(await (await caches.open(worker)).keys()).length;
  const ext=gl().getExtension('WEBGL_debug_renderer_info');
  const renderer=ext?gl().getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL 2';
  assert((await fetch('/deny-all-game-requests',{method:'POST'})).ok,'Could not disconnect');
  if(fresh) await select('begin','game');
  else {
    await select('files','files');
    chooseFile(await (await fetch('/checkpoint')).text());
    await until(()=>screenIs('accept'),'save picker');
    await select('accept');
    await until(()=>screenIs('game'),'campaign committed');
  }
  assert(q('#quick .face.Y')&&q('#action-row .face.B'),'Missing Xbox prompts');
  const initial=await snapshot(false);
  if(fresh) assert(!initial.grade&&!initial.cleaned&&!initial.credits&&!initial.ranks,'Not a fresh game');
  report('start',{initial,renderer,worker,files,width:win().innerWidth,height:win().innerHeight,
    quality:'low',frameCap:30,started:new Date().toISOString()});
  if(scenario==='remote') await reject();
  if(scenario==='late') await garage();
  const origin=performance.now(),seconds=()=>(performance.now()-origin)/1000;
  let grade=initial.grade,lastGrade=0,lastElapsed=initial.elapsed,lastLoad=0,lastGain=0,lastSample=-100;
  let lastJump=-2,peakDry=0,hopAt=-20;
  function sweep() {
    assert(screenIs('game'),'Wrong screen to sweep');
    kits.add(text('tool'));
    total.starts++;
    pad.axes[1]=-1;hold(RT,.8);
    lastGain=seconds();lastLoad=cargo();
  }
  function finish(wall,final) {
    assert(!total.otherInputs&&total.located&&total.turns,'Expected gamepad-only controls and radar guidance');
    report('PASS',{wall:rounded(wall),final,...stats(),kits:[...kits],swept:[...swept]});
  }
  sweep();
  if(fresh) {
    await until(()=>cargo()>=325,'short first pass');
    swept.add(text('tool'));
    stop();await settle();await belt();sweep();
  }
  for(;;) {
    await wait(98);
    const t=seconds(),kit=text('tool'),won=screenIs('win');
    assert(screenIs('game')||won,'Wrong screen '+doc().body.dataset.screen);
    assert(doc().body.dataset.device==='pad'&&!total.otherInputs,'Switched away from gamepad');
    assert(t-lastGrade<1500&&!gl().isContextLost(),'Lost graphics or no blueprint in 25 minutes');
    if(t-lastSample>=120) {
      report('sample',{grade,wall:rounded(t),kit,load:cargo(),credits:credits(),
        progress:text('percent'),fps:parseFloat(text('fps')),...stats()});
      lastSample=t;
    }
    if(won||observedGrade()>grade) {
      stop();
      if(won) {
        assert(q('#panel').textContent.includes('2,304 ranks fitted'),'Incomplete workshop');
        await select('resume','game');
      }
      const state=await snapshot(true);
      assert(state.grade===grade+1,'Skipped blueprint');
      grade=state.grade;
      report('grade',{kit,...state,...stats(),wall:rounded(t),wallInterval:rounded(t-lastGrade),
        interval:rounded((state.completedAt||state.elapsed)-lastElapsed),dry:rounded(peakDry)});
      lastGrade=t;lastElapsed=state.elapsed;peakDry=0;
      if(grade%12===0) await reload(state);
      if(grade===72) {
        assert(won&&state.cleaned===state.total,'Incomplete finale');
        if(campaign) assert(kits.size===14&&swept.size===14&&total.denied&&total.remote&&total.lines&&
          total.reloads===6&&total.saves===72,'Incomplete controller route');
        finish(t,state);return;
      }
      await garage();sweep();continue;
    }
    if(cargo()>lastLoad) {swept.add(kit);lastGain=t;}
    lastLoad=cargo();
    if(scenario==='late'&&t>=55) break;
    const dry=t-lastGain,hop=dry>5.8&&t-hopAt>15;
    peakDry=Math.max(peakDry,dry);
    if(q('#cargo').classList.contains('full')||hop||(!total.remote&&remote())) {
      await deliver(hop);
      if(scenario==='first'&&total.local||scenario==='remote'&&total.remote) break;
      if(hop) hopAt=seconds();
      await garage();sweep();continue;
    }
    if(offered('Collect core')) await collect();
    if(dry>1.08&&t-lastJump>1.4) {await tap(A);lastJump=t;total.jumps++;}
    if(screenIs('win')) continue;
    if(q('#radar').hidden) {await tap(Up);total.scans++;}
    else steer(dry,t);
  }
  stop();await settle();
  const wall=seconds(),final=await snapshot(true);
  await reload(final);
  assert(final.cleaned>initial.cleaned,'No progress');
  if(scenario==='first') assert(final.ranks===3&&total.lines===1&&total.local===1&&total.travels,'First orders');
  if(scenario==='remote') assert(final.fees>initial.fees&&total.remote===1,'Remote payment');
  finish(wall,final);
}
padCampaign().catch(e=>console.log('SUNLIVE FAIL '+encodeURIComponent(JSON.stringify({
  error:e.message,screen:doc()?.body?.dataset.screen,where:e.stack?.slice(0,450)
}))));
