// This file is compiled only into private test launchers. Exercise the exact
// production script without exposing its state or shipping automation hooks.
(async()=>{
  const q=sel=>document.querySelector(sel), ping=msg=>{document.title='SUNTEST '+msg;};
  const read=id=>q('#'+id).textContent, number=id=>parseInt(read(id).replaceAll(',',''));
  const screenIs=v=>document.body.dataset.screen===v;
  const check=(ok,why)=>{if(!ok) throw Error(why);};
  const delay=n=>new Promise(r=>setTimeout(r,n));
  async function until(ready,why) {
    const end=performance.now()+46000;
    do {
      if(ready()) return;
      await delay(60);
    } while(performance.now()<end);
    throw Error(why+' @'+document.body.dataset.screen+' '+read('instruction')+' '+read('toast'));
  }
  function key(code,type) {
    (document.activeElement||document.body).dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}));
  }
  function press(code) {key(code,'keydown');key(code,'keyup');}
  function click(action) {
    const b=q('[data-act="'+action+'"]');
    check(b&&!b.disabled,'Unavailable '+action);
    b.click();
  }
  // Keep exports in the private webview. Only the unmodified release
  // exercises the platform file chooser, in a separate isolated desktop.
  async function exportShift() {
    click('pause');
    click('files');
    let json;
    const create=URL.createObjectURL;
    function cancel(event) {
      if(event.target.closest('a[download]')) event.preventDefault();
    }
    try {
      document.addEventListener('click',cancel,true);
      URL.createObjectURL=blob=>{
        if(blob.type==='application/json') json=blob;
        return create.call(URL,blob);
      };
      click('export');
    } finally {
      URL.createObjectURL=create;
      document.removeEventListener('click',cancel,true);
    }
    check(json&&json.size>0,'export');
    return json.text();
  }
  window.addEventListener('error',e=>ping('FAIL '+String(e.message).slice(0,120)));
  window.addEventListener('unhandledrejection',e=>ping('FAIL '+String(e.reason).slice(0,120)));
  ping('START game loaded');
  await until(()=>!q('.start').disabled||!q('#compat').hidden,'loading');
  check(q('#compat').hidden,read('compat-text'));
  check(document.body.classList.contains('portable')&&q('#crew-start').hidden,'portable menu');
  check(!window.__testedShift,'test build of game.js');
  check(q('#world').getContext('webgl2'),'WebGL 2');
  check(!document.hidden,'hidden renderer');
  const saved=Number(localStorage.getItem('SUNTEST-cargo')||0);
  const backup=localStorage.getItem('SUNTEST-export');
  const resumed=localStorage.getItem('SUNTEST-step');
  check(read('begin-label')===(saved?'Continue shift':'Start shift'),'save prompt');
  click('begin');
  check(screenIs('game'),'play');
  if(resumed==='reset') {
    await until(()=>number('credits')===0&&number('load')===0,'reset balance');
    const empty=JSON.parse(await exportShift());
    check(!empty.data.cleaned&&!empty.data.trips,'reset persisted');
    const files=new DataTransfer();
    files.items.add(new File([backup],'shift.sunskim',{type:'application/json'}));
    const input=q('#import-save');
    input.files=files.files;
    input.dispatchEvent(new Event('change',{bubbles:true}));
    await until(()=>screenIs('accept'),'import review');
    localStorage.setItem('SUNTEST-step','import');
    ping('IMPORT empty shift verified');
    click('accept');
    await until(()=>screenIs('game')&&read('toast')==='Campaign imported','import commit');
    location.reload();
    return;
  }
  if(resumed==='import') {
    await until(()=>number('credits')===saved&&number('load')===0,'import balance');
    const source=JSON.parse(backup), restored=JSON.parse(await exportShift());
    for(const field of ['cleaned','sent','credits','load','fees','trips','grade','found','ranks','lines','relays']) {
      check(JSON.stringify(source.data[field])===JSON.stringify(restored.data[field]),'import '+field);
    }
    check(source.data.sent===saved&&JSON.stringify(source.terrain)===JSON.stringify(restored.terrain),'restored terrain');
    ping('PASS WebGL2, movement, delivery, garage, survey, save, reset and import reloads. Credits '+saved);
    return;
  }
  if(saved) {
    await until(()=>number('credits')===saved&&number('load')===0,'restoring');
    press('KeyM');
    check(screenIs('map')&&document.querySelectorAll('.sites button').length===12,'travel map');
    click('region:5');
    press('KeyT');
    await until(()=>screenIs('game')&&!q('#arch').hidden&&read('instruction').includes('Nightfall'),'marking the last circuit');
    press('KeyM');click('region:5');click('circuit:5');
    await until(()=>screenIs('game')&&q('#arch').hidden,'unmarking a survey route');
    press('KeyM');click('back');
    check(screenIs('game'),'resuming');
    localStorage.setItem('SUNTEST-export',await exportShift());
    press('Escape');
    check(screenIs('pause'),'return from exports');
    click('reset');
    localStorage.setItem('SUNTEST-step','reset');
    ping('RESET saved balance '+saved);
    click('restart');
    await until(()=>screenIs('game')&&read('toast')==='New shift started','reset commit');
    location.reload();
    return;
  }
  ping('READY WebGL2 and portable controls');
  key('KeyW','keydown');key('KeyZ','keydown');
  await until(()=>number('load')>=325,'sweep');
  key('KeyW','keyup');key('KeyZ','keyup');
  await delay(230);
  const cargo=number('load');
  press('KeyV');check(read('toast').includes('97%')&&!number('credits'),'remote lock');
  press('KeyH');
  await until(()=>read('toast').includes('At the relay')||read('instruction').includes('Hand over'),'shuttle');
  press('KeyE');
  await until(()=>number('credits')===cargo&&number('load')===0,'local delivery');
  ping('SOLD '+cargo);
  press('KeyR');
  check(screenIs('garage'),'garage');
  click('paint');
  check(screenIs('paint')&&document.querySelectorAll('[data-act^="finish:"]').length===12,'paint');
  click('finish:0');
  check(screenIs('game'),'repaint');
  click('pause');
  check(screenIs('pause'),'paused');
  click('save');
  await until(()=>read('toast').includes('saved'),'commit');
  localStorage.setItem('SUNTEST-cargo',String(cargo));
  ping('RELOAD '+cargo);
  await delay(180);
  location.reload();
})().catch(e=>{document.title='SUNTEST FAIL '+String(e.message).replace(/[^\x20-\x7e]+/g,' ').slice(0,180);});
