// Runs outside the production iframe. Supply a standard gamepad and read
// rendered prompts and focus. All actions go through the game's input polling.
function controllerPilot() {
  const [A,B,X,Y,LB,RB,LT,RT,View,Menu,LS,RS,Up,Down,Left,Right]=Array.from({length:16},(_,i)=>i);
  const pad={index:0,id:'Virtual standard controller',connected:true,mapping:'standard',
    buttons:Array.from({length:16},()=>({pressed:false,value:0})),axes:[0,0,0,0]};
  const hold=(i,value)=>Object.assign(pad.buttons[i],{value,pressed:value>.5});
  const tick=()=>new Promise(resolve=>win().requestAnimationFrame(resolve));
  const active=()=>doc().activeElement;
  const page=()=>doc().body.dataset.screen;
  let polls=0,presses=0,targets=0;
  async function next() {
    const before=polls;
    for(let i=0;i<6&&before===polls;i++) await tick();
    assert(polls>before,'Game stopped reading pad on '+page());
  }
  async function tap(i,target) {
    presses++;
    hold(i,1);await next();
    hold(i,0);await next();
    if(target) assert(screenIs(target),'Button '+i+' expected '+target+', got '+page());
    assert(doc().body.dataset.device==='pad','Unexpected device switch');
  }
  async function connect() {
    Object.defineProperty(win().navigator,'getGamepads',{value:()=>{polls++;return [pad];}});
    pad.axes[2]=.48;
    await next();pad.axes[2]=0;
    assert(q('#start-hints .face.A')&&active()===q('.start'),'Missing Xbox start prompt or focus');
  }

  // Learn the focus graph from real D-pad presses. Probe directions closest
  // to the goal first. Never call focus(), move scrollbars or click an item.
  const edges=new WeakMap();
  const position=el=>{
    const r=el.getBoundingClientRect();
    return [r.x+r.width/2,r.y+r.height/2];
  };
  function direction(goal) {
    const [x,y]=position(goal),seen=new Set([active()]);
    const queued=[[active(),null,0]];
    let best=Infinity,choice;
    for(const [source,first,cost] of queued) {
      if(source===goal) return first;
      const [a,b]=position(source);
      for(const [key,u,v] of [[Up,0,-1],[Down,0,1],[Left,-1,0],[Right,1,0]]) {
        const known=edges.get(source)?.get(key);
        if(known?.isConnected) {
          if(!seen.has(known)) {
            seen.add(known);
            queued.push([known,first??key,cost+1]);
          }
        } else {
          const score=cost*45+Math.hypot(x-a-u*80,y-b-v*65);
          if(score<best) {best=score;choice=first??key;}
        }
      }
    }
    assert(choice!==undefined,'No D-pad route to '+goal.dataset.act+' in '+page()+' from '+active().dataset.act);
    return choice;
  }
  async function focus(name) {
    const scope=screenIs('title')?'#title':'#panel';
    const el=q(scope+' [data-act="'+name+'"]');
    assert(el&&el.getClientRects().length&&!el.disabled,'Missing '+name+' on '+page());
    for(let i=0;i<300&&active()!==el;i++) {
      const source=active(),key=direction(el);
      await tap(key);
      if(!edges.has(source)) edges.set(source,new Map());
      edges.get(source).set(key,active());
    }
    assert(active()===el,'Cannot focus '+name);
    const [x,y]=position(el);
    assert(el.contains(doc().elementFromPoint(x,y)),'Focused target out of view '+name);
    targets++;
  }
  async function select(name,screen) {await focus(name);await tap(A,screen);}
  async function visit(prefix,count) {
    for(let i=0;i<count;i++) await focus(prefix+':'+i);
  }

  return {pad,hold,tick,active,page,connect,focus,tap,select,visit,next,
    A,B,X,Y,LB,RB,LT,RT,View,Menu,LS,RS,Up,Down,Left,Right,
    counts:()=>({polls,presses,targets})};
}

async function controllerRoute(cache,files) {
  const {pad,hold,active,connect,focus,tap,select,visit,counts,
    A,B,X,Y,LB,RB,LT,RT,View,Menu,LS,RS,Up,Down,Left,Right}=controllerPilot();
  await connect();
  await select('settings','settings');
  await select('pref:frameCap','settings');
  assert(active().textContent.includes('30'),'Frame limit did not change');
  await focus('pref:curve');
  await tap(B,'title');
  await select('begin','game');
  assert(q('#quick .face.Y')&&q('#action-row .face.B'),'Missing gameplay button prompts');
  await tap(Up,'game');
  await tap(Right,'game');
  await tap(LB,'game');await tap(RB,'game');
  await tap(Menu,'pause');
  await select('help','help');
  assert(q('[data-act="scheme:pad"].chosen')&&q('.guide .face.X'),'Wrong handbook scheme');
  await tap(B,'pause');
  await select('resume','game');
  console.log('SUNTEST CHECKPOINT pad | title, frame limit, HUD, scan, camera, garage cycle and Xbox handbook');

  // First delivery. Check the Menu chord while RT stays physically held.
  pad.axes[1]=-1;hold(RT,.8);
  await until(()=>number('load')>=325,'first sweep');
  await tap(Menu,'pause');
  await tap(Down,'pause');
  assert(active().dataset.act==='help','Held trigger interfered with the D-pad');
  hold(RT,0);pad.axes[1]=0;
  await tap(B,'game');
  await tap(Left,'build');
  await focus('place:relay');
  const inlet=q('[data-act="place:belt"]');
  assert(inlet.textContent.includes('Build here'),'No clear ground at first stop '+inlet.textContent);
  await select('place:belt','game');
  const parcel=number('load');
  await tap(X,'game');
  await until(()=>number('load')===0,'loading conveyor');
  assert(number('credits')===0&&parcel>=325,'Hopper paid before arrival');
  await until(()=>number('credits')===parcel,'conveyor arrival');
  console.log('SUNTEST CHECKPOINT pad | '+parcel+' dust delivered by conveyor');
  pad.axes[1]=-1;hold(RT,.8);
  await until(()=>number('load')===6200,'filling the first tank',220000);
  pad.axes[1]=0;hold(RT,0);
  await tap(RS,'game');
  assert(text('toast').includes('97%')&&number('load')===6200,'Early remote access');
  await tap(B,'game');
  await until(()=>text('toast').includes('At the relay')||text('instruction').includes('Hand over'),'landing');
  await tap(X,'game');
  await until(()=>number('load')===0&&number('credits')===6200+parcel,'manual shipment');
  await tap(Y,'shop');
  await visit('buy',12);
  for(let i=0;i<4;i++) {
    await select('priority:'+i,'shop');
    assert(q('.fit-quote .gold').textContent.includes('4,626'),'Wrong workshop price');
  }
  await select('priority:1','shop');
  await select('fit:3','shop');
  assert(q('.workbar small').textContent==='3 / 2,304 fitted','Missing ranks');
  await select('blueprints','blueprints');
  for(let i=0;i<6;i++) {
    await select('chapter:'+i,'blueprints');
    assert(doc().querySelectorAll('.package').length===12,'Missing blueprints');
  }
  await tap(B,'shop');await tap(B,'game');
  const balance=6200+parcel-4626;
  await until(()=>number('credits')===balance,'price after purchase');
  console.log('SUNTEST CHECKPOINT pad | first sale, 12 tracks, four plans, 4,626 debit, all blueprint chapters');
  await tap(Down,'garage');
  await select('paint','paint');
  await visit('finish',12);
  await tap(A,'paint');
  assert(text('toast').includes('72'),'Locked finish');
  await select('finish:0','game');
  await tap(Menu,'pause');
  await select('save','pause');
  await until(()=>text('toast').includes('saved'),'saving before disconnect');
  assert((await fetch('/deny-all-game-requests',{method:'POST'})).ok,'Could not disconnect');
  await load(true);
  await connect();
  await select('begin','game');
  await until(()=>number('credits')===balance,'offline journal');
  await tap(Y,'shop');
  assert(q('.workbar small').textContent==='3 / 2,304 fitted','Offline tuning changed');
  await tap(B,'game');
  await tap(View,'map');
  for(let i=0;i<6;i++) {
    await select('region:'+i,'map');
    await focus('circuit:'+i);
    for(let j=0;j<12;j++) await focus('travel:'+(i*12+j));
  }
  await tap(A,'game');
  await tap(View,'map');
  await select('region:5','map');
  await tap(Y,'game');
  await until(()=>!q('#arch').hidden&&text('instruction').includes('Nightfall'),'survey from View and Y');
  await tap(View,'map');await tap(Y,'game');
  await until(()=>q('#arch').hidden,'cancelling circuit');
  await tap(LS,'game');
  await tap(LT,'game');
  pad.axes[1]=-.8;pad.axes[2]=.37;
  await until(()=>number('load')>30,'offline continuous sweep');
  pad.axes[1]=pad.axes[2]=0;
  await tap(LT,'game');
  await tap(A,'game');
  await tap(Menu,'pause');
  assert(number('credits')===balance,'Unexpected offline charge');
  const {presses,targets}=counts();
  console.log('SUNTEST PASS controller | '+cache+' | '+win().innerWidth+'x'+win().innerHeight+
    ', '+files+' files, '+presses+' button presses, '+targets+' focused targets, 72 worksites, '+
    'offline survey and sweep, three ranks, '+balance+' credits');
}
