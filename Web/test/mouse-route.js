// Check the installed game without reaching into the simulation. Save exports
// provide the actual camera orientation and travelled distance after input.
async function mouseRoute() {
  const canvas=q('#world');
  const tick=()=>new Promise(resolve=>win().requestAnimationFrame(resolve));
  const event=(type,button,buttons,movementX=0,movementY=0)=>{
    const x=win().innerWidth/2,y=win().innerHeight/2;
    if(type==='mousedown') assert(doc().elementFromPoint(x,y)===canvas,'Blocked game canvas');
    canvas.dispatchEvent(new (win().MouseEvent)(type,{button,buttons,movementX,movementY,
      clientX:x,clientY:y,view:win(),bubbles:true,cancelable:true}));
  };
  async function inspect() {
    press('KeyP');
    assert(screenIs('pause'),'Pause during mouse test');
    click('[data-act="files"]');
    const {data}=JSON.parse(await exportFile());
    press('Escape');press('Escape');
    assert(screenIs('game'),'Resume after camera check');
    return data;
  }
  // Let sprint and any previous keyboard movement come to a stop.
  await wait(800);
  const before=await inspect();
  event('mousedown',0,1);
  event('mousemove',0,1,192,-80);
  await tick();await tick();
  event('mouseup',0,0);
  await tick();
  const drag=await inspect();
  const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
  const turn=Math.acos(Math.min(1,dot(before.front,drag.front)));
  const pitch=drag.pitch-before.pitch;
  assert(Math.abs(turn-.432)<.001&&Math.abs(pitch-.168)<.001,'Unexpected camera motion '+turn+' / '+pitch);
  event('mousemove',0,0,100,80);
  await tick();await tick();
  const released=await inspect();
  assert(dot(drag.front,released.front)>.999999&&drag.pitch===released.pitch,'Mouse moved the camera after release');
  key('KeyD','keydown');key('ShiftLeft','keydown');
  event('mousedown',0,1);
  await until(()=>number('load')>released.load+60,'drag sweeping');
  event('mouseup',0,0);
  await tick();
  const stopped=number('load');
  await wait(480);
  key('KeyD','keyup');key('ShiftLeft','keyup');
  assert(number('load')===stopped,'Sweeping continued after mouse release');
  const run=await inspect();
  assert(run.travel-released.travel>2&&run.load===stopped,'Missing keyboard strafe or sweep');
  event('mousedown',2,2);event('mouseup',2,0);
  key('KeyW','keydown');
  await until(()=>!q('#toggle').hidden&&number('load')>stopped+60,'right-click continuous sweep');
  key('KeyW','keyup');
  event('mousedown',2,2);event('mouseup',2,0);
  await until(()=>q('#toggle').hidden,'continuous sweep cancellation');
  assert(doc().body.dataset.device==='keys','Unexpected mouse prompts');
  console.log('SUNTEST CHECKPOINT mouse | drag yaw '+turn.toFixed(3)+', pitch '+pitch.toFixed(3)+
    ', released, sprint and strafe, sustained sweep, right-click toggle');
}

async function cycleFleet() {
  const world=q('#world');
  const wheel=(deltaY,ctrlKey=false)=>world.dispatchEvent(new (win().WheelEvent)('wheel',
    {deltaY,ctrlKey,bubbles:true,cancelable:true}));
  assert(text('tool')==='Whisk broom','Unexpected starting gear');
  const tools=['Split broom','Spin mop','Bumble','Magnetic rake','Vortex','Kestrel','Twin extractor',
    'Manta','Sun lance','Mule','Strata','Plasma array','Aurora','Whisk broom'];
  for(const name of tools) {
    await wait(155);
    assert(wheel(1)&&wheel(120,true),'Intercepted minor scroll or zoom');
    assert(!wheel(120)&&!wheel(120),'Gear wheel did not consume the scroll');
    await until(()=>text('tool')===name,'wheel '+name,3000);
  }
  await wait(155);
  wheel(-120);
  await until(()=>text('tool')==='Aurora','reverse gear change');
  press('Digit1');
  await until(()=>text('tool')==='Whisk broom','return to hand tool');
  console.log('SUNTEST CHECKPOINT mouse | 14 loadouts, wheel debounce, reverse, zoom and number shortcut');
}
