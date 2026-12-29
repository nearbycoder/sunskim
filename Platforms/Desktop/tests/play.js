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
  check(read('begin-label')===(saved?'Continue shift':'Start shift'),'save prompt');
  click('begin');
  check(screenIs('game'),'play');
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
    ping('PASS WebGL2, movement, delivery, garage, survey and save reload. Credits '+saved);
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
