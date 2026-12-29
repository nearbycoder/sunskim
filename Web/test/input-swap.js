// Runs alongside offline-play.html, in the frame outside the unmodified game.
// Track the rendered targets as the player changes input. A press near either
// edge should still land on that same action after prompts change.
async function inputSwap() {
  const viewport=[ [320,568],[375,812],[390,844],[620,1024],[768,1024],[960,540],
    [1024,620],[1280,720],[1366,768],[1440,900],[1920,1080] ];
  const width=player.width,height=player.height;
  const pad={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],
    buttons:Array.from({length:16},()=>({pressed:false,value:0}))};
  const own=Object.getOwnPropertyDescriptor(win().navigator,'getGamepads');
  Object.defineProperty(win().navigator,'getGamepads',{configurable:true,value:()=>[pad]});
  const tick=()=>new Promise(done=>win().requestAnimationFrame(done));
  const button=i=>pad.buttons[i];
  const set=(i,on)=>Object.assign(button(i),{pressed:on,value:on?1:0});
  const device=()=>doc().body.dataset.device;
  const moves=[];
  let checked=0,gone=0,wrong=0,biggest=0;
  function pointer(el,kind,type,x,y) {
    el.dispatchEvent(new (win().PointerEvent)(kind,{
      pointerId:5,pointerType:type,isPrimary:true,button:0,bubbles:true,cancelable:true,clientX:x,clientY:y
    }));
  }
  function change(from,to) {
    assert(device()===from,'Wrong device before '+from+' to '+to+' = '+device());
    const targets=[...doc().querySelectorAll('#contents button:not(:disabled),#back')];
    const points=[];
    for(const el of targets) {
      const r=el.getBoundingClientRect(),x=Math.floor(r.left+r.width*.5);
      for(const y of [Math.ceil(r.top+7),Math.floor(r.top+r.height*.5),Math.floor(r.bottom-7)]) {
        if(doc().elementFromPoint(x,y)?.closest('button')===el) points.push([el,x,y,r.top]);
      }
    }
    assert(points.length>=6,'Insufficient menu points');
    const [,x,y]=points[1];
    const target=points[1][0];
    pointer(target,'pointerdown',to==='keys'?'mouse':'touch',x,y);
    assert(device()===to,'Wrong device after '+from+' to '+to);
    let shift=0,count=0;
    for(const [el,x,y,top] of points) {
      const now=doc().elementFromPoint(x,y)?.closest('button');
      const delta=Math.abs(el.getBoundingClientRect().top-top);
      shift=Math.max(shift,delta);
      if(now!==el) {count++;if(now) wrong++;else gone++;}
    }
    pointer(target,'pointercancel',to==='keys'?'mouse':'touch',x,y);
    checked+=points.length;
    biggest=Math.max(biggest,shift);
    if(shift>.5||count) moves.push([player.width,player.height,from,to,Math.round(shift*10)/10,count]);
  }
  try {
    press('KeyP');
    assert(screenIs('pause'),'Input test requires Pause');
    await doc().fonts.ready;
    for(const [w,h] of viewport) {
      player.width=w;player.height=h;
      await tick();await tick();
      assert(win().innerWidth===w&&win().innerHeight===h,'Unexpected viewport '+w+' x '+h);
      pad.axes[2]=.65;
      await until(()=>device()==='pad','Xbox input');
      pad.axes[2]=0;
      assert(q('#menu-hints .face.A')&&q('#menu-hints .face.B'),'Missing Xbox prompts');
      change('pad','touch');
      change('touch','keys');
      change('keys','touch');
    }
    console.log('SUNTEST CHECKPOINT device transitions | '+checked+' targets, '+gone+' lost, '+wrong+' over another action, '+biggest.toFixed(2)+'px maximum motion | '+JSON.stringify(moves));
    assert(gone===0&&wrong===0&&biggest<=.5,'Device transition moved a menu action');
    player.width=width;player.height=height;
    press('KeyP');
    await tick();
    assert(screenIs('game'),'Resume after switching input');
    set(7,true);set(9,true);
    await tick();await tick();
    assert(screenIs('pause'),'Sweep trigger masked a simultaneous Menu press');
    set(9,false);await tick();
    set(13,true);await tick();
    assert(doc().activeElement.dataset.act==='help','Held sweep trigger blocked new menu input');
    set(13,false);set(7,false);await tick();
    set(0,true);await tick();
    assert(screenIs('help'),'Controller confirm after movement');
    set(0,false);await tick();
    set(1,true);await tick();set(1,false);await tick();
    assert(screenIs('pause'),'Controller Back');
    press('KeyP');
    assert(screenIs('game'),'Keyboard resume after Xbox');
    console.log('SUNTEST CHECKPOINT simultaneous trigger, Menu, D-pad and Xbox prompts');
  } finally {
    if(own) Object.defineProperty(win().navigator,'getGamepads',own);
    else delete win().navigator.getGamepads;
    player.width=width;player.height=height;
  }
}
