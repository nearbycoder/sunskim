import {DrawClock} from './display.js';
import {CORE_COUNT,RANKS} from '../../Campaign/rules.js';
import {plans} from '../../Campaign/plans.js';
import {Shift} from './shift.js';
import {finishes,progress,owned,worn} from '../../Campaign/paint.js';
import {Profile,encode,inspect,applySave,MAX_BYTES} from './save.js';
import {loadArt} from './art.js';
import {Stage} from './stage.js';
import {Controls} from './input.js';
import {Sound} from './sound.js';
import {Circuit,lapClock} from './circuits.js';
import {HUD} from './hud.js';
import {Crew} from './crew.js';
import {$,hints,pct,globe,panel,menuItems,focusItem,navigate} from './menus.js';

const canvas=$('#world'),hud=new HUD(),profile=new Profile();
const prefs=profile.preferences(),sound=new Sound(prefs),game=new Shift(event);
const circuit=game.circuit=new Circuit(prefs.circuits);
const title=$('#title'),shade=$('#shade'),contents=$('#contents'),toast=$('#toast'),fileInput=$('#import-save');
let stage,screen='title',lastSave=0,modalStack=[],tab='',device='keys',amount=8,prepared=null,priority=0;
let paintMask=-1,paintCode=0;
let toastTimer,winPending=false,input,failed=false,criticalSave=false,showGrade=false,replacing=false;
const live=()=>screen==='game';
const inGame=()=>live()||modalStack.includes('game');
const label=()=>profile.saved?'Continue shift':'Start shift';
const crew=new Crew(game,{
  refresh:()=>{if(screen==='crew') renderMenu();},
  changed:()=>{criticalSave=true;},
  play:msg=>{if(crew.guest){resetEffects();input.clear(true);}setScreen('game');message(msg);},
  left:msg=>{resetEffects();setScreen('title');message(msg);},
  result:afterCommand
});
const portable=location.protocol==='sunskim:'||['appassets.androidplatform.net','sunskim.invalid'].includes(location.hostname);
document.body.classList.toggle('portable',portable);
const setStatus=()=>document.body.classList.toggle('contrast',!!prefs.contrast);
setStatus();

function message(msg,kind='info') {
  if(!msg) return;
  clearTimeout(toastTimer);
  toast.hidden=false;
  toast.dataset.kind=kind;
  toast.textContent=msg;
  toastTimer=setTimeout(()=>toast.hidden=true,kind==='error'?3150:2100);
}
profile.onError=()=>message(profile.conflict?'This campaign changed in another tab. Export your copy before reloading.':
  'Saving unavailable. Export your campaign before leaving.','error');
function save(reset=false) {
  if(crew.guest||!stage) return false;
  lastSave=game.elapsed;
  criticalSave=false;
  const ok=profile.save(game,reset);
  if(!ok) profile.onError();
  return ok;
}
function event(kind,value) {
  sound.event(kind);
  if(kind==='dust') {hud.dust(value);return;}
  if(kind==='win') {winPending=true;criticalSave=true;return;}
  if(kind==='grade') {showGrade=true;criticalSave=true;input?.vibrate(215,.63);return;}
  if(['ship','core','sector','buy','travel','equip','full','build','belt'].includes(kind)) criticalSave=true;
  if(['ship','core','full','build','belt'].includes(kind)) input?.vibrate();
  if(kind==='full') input.auto=false;
  if(value) message(value,kind);
}
function updateHints(mode) {
  device=mode;
  hud.device(mode);
  $('#start-hints').innerHTML=hints(mode);
  $('#menu-hints').innerHTML=hints(mode,true);
  if(mode==='pad'&&!live()&&document.activeElement===document.body) focusItem(menuItems()[0]);
}
function updateTitle() {
  $('#begin-label').textContent=stage?label():'Loading moon…';
  $('#saved').textContent=!profile.available?'Storage unavailable  ·  Backup options':
    profile.saved?(profile.recovered?'Recovered save':'Campaign saves')+'  ·  '+pct(game.surface.percent)+' restored':'Campaign saves  ·  Autosave on';
  const enabled=prefs.music||prefs.sound;
  const button=$('.sound');
  button.classList.toggle('off',!enabled);
  button.title=enabled?'Mute audio':'Enable audio';
  button.setAttribute('aria-label',button.title);
  $('.fullscreen').hidden=!document.fullscreenEnabled;
  $('#crew-start').hidden=!crew.supported;
  $('#crew-start').disabled=!stage;
  $('.profile-link').disabled=!stage;
}
function renderMenu(focus) {
  const scroll=focus?contents.scrollTop:0;
  const [name,label,body]=panel(screen,game,prefs,device,profile.available,tab,{amount,crew,prepared,priority});
  $('#panel-title').textContent=name;
  $('#section-label').innerHTML=label;
  contents.innerHTML=body;
  $('#panel').dataset.page=screen;
  contents.scrollTop=scroll;
  if(screen==='map') globe(game,tab===''?game.face:Number(tab));
  const items=menuItems();
  const match=items.find(button=>button.dataset.act===focus);
  const initial=match||(screen==='help'&&$('.chosen'))||(screen==='map'&&$('.zones .chosen'))||
    ((screen==='garage'||screen==='paint')&&$('.equipped'))||items[0];
  if(device!=='touch'||focus) focusItem(initial);
}
function setScreen(name,focus) {
  const old=screen;
  if(old==='crew'&&name!=='crew') crew.cancel();
  if(old==='accept'&&name!=='accept') prepared=null;
  screen=name;
  if(live()) document.body.classList.add('played');
  document.body.dataset.screen=name;
  if(old==='game'&&!live()) {
    if(document.pointerLockElement===canvas) document.exitPointerLock();
    save();
  }
  input.clear(['title','reset','win'].includes(name));
  title.hidden=name!=='title';
  shade.hidden=live()||name==='title';
  $('#hud').hidden=!live();
  toast.hidden=true;
  if(name==='title') {
    modalStack=[];
    circuit.clear();
    document.body.classList.remove('played');
    updateTitle();
    if(device!=='touch') focusItem(menuItems()[0]);
  } else if(live()) {
    modalStack=[];
    lastFrame=performance.now();
    draws.reset(lastFrame,prefs.frameCap);
    canvas.focus({preventScroll:true});
    stage.resize();
    render(0);
  } else {
    tab='';
    renderMenu(focus);
  }
}
function open(name) {
  if(screen===name) return back();
  modalStack.push(screen);
  setScreen(name);
}
function back() {
  if(screen==='title') return;
  const from=screen;
  if(screen==='crew'&&crew.page!=='pick') {
    crew.cancel();renderMenu();return;
  }
  setScreen(modalStack.pop()||'title',from);
}
function fullscreen() {
  try {
    const promise=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
    promise?.catch(()=>message('Full screen is unavailable here.','error'));
  } catch {message('Full screen is unavailable here.','error');}
}
function preference(k) {
  if(!Object.hasOwn(prefs,k)) return;
  const lists={touch:['auto','on'],scale:['auto','high','low'],sensitivity:[.5,.75,1,1.25,1.5,1.75,2],
    frameCap:[0,30,60,90,120],deadzone:[.08,.12,.16,.2,.24,.3],curve:['soft','fine','linear']};
  if(lists[k]) prefs[k]=lists[k][(lists[k].indexOf(prefs[k])+1)%lists[k].length];
  else prefs[k]=!prefs[k];
  profile.savePreferences(prefs);
  setStatus();
  input.modality(device,true);
  sound.unlock();
  if(k==='scale') stage?.resize();
  if(k==='rumble') input.vibrate();
  renderMenu('pref:'+k);
}
function exportCampaign() {
  try {
    const json=encode(game);
    if(json.length>MAX_BYTES||!inspect(game,json)) throw Error();
    if(window.sunskimAndroid?.exportCampaign) {
      if(window.sunskimAndroid.exportCampaign(json)===false) throw Error();
      return;
    }
    const blob=new Blob([json],{type:'application/json'});
    if(blob.size>MAX_BYTES) throw Error();
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob);link.download='Vesper-'+String(game.grade).padStart(2,'0')+'.sunskim';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  } catch {message('Export unavailable. Save on this device and try again.','error');}
}
fileInput.addEventListener('change',async()=>{
  const file=fileInput.files?.[0];
  fileInput.value='';
  if(!file||crew.connected||screen!=='files') return;
  try {
    if(file.size>MAX_BYTES||!file.size) throw Error();
    const item=inspect(game,await file.text());
    if(!item) throw Error();
    if(screen!=='files'||crew.connected) return;
    prepared=item;
    open('accept');
  } catch {message('Choose a valid SUNSKIM 2 campaign file, up to 4 MiB.','error');}
});
function afterCommand(cmd,ok) {
  if(cmd==='fit'&&screen==='shop') {
    renderMenu('priority:'+priority);
    if(!ok) message('The workshop changed. Check the updated plan.','error');
    return;
  }
  if(!ok) return;
  if(['gear','travel','place'].includes(cmd)||cmd==='home'&&!live()) {
    setScreen('game');
    if(cmd==='travel') game.scan();
    else if(cmd==='gear') message(game.label+' equipped');
    else if(cmd==='place') message('Station built  ·  Bring cargo here to deliver');
  } else if(['buy','balance','auto'].includes(cmd)&&screen==='shop') renderMenu(document.activeElement?.dataset.act);
}
function send(cmd,n=0,q=1) {
  const ok=crew.request(cmd,n,q);
  if(!crew.guest) afterCommand(cmd,ok);
}
// An import can replace all 330 terrain bands. The game must not report
// success while navigating away could still abort the journal transaction.
async function commitReplacement(reset) {
  replacing=true;
  shade.inert=true;
  shade.setAttribute('aria-busy','true');
  $('#panel-title').textContent=reset?'Starting shift…':'Importing campaign…';
  message('Saving on this device…');
  let saved=false;
  try {
    saved=save(reset)&&await profile.pending;
  } finally {
    replacing=false;
    shade.inert=false;
    shade.removeAttribute('aria-busy');
  }
  if(failed) return;
  setScreen('game');
  if(document.hidden) open('pause');
  if(saved) message(reset?'New shift started':'Campaign imported');
  else profile.onError();
}
function action(raw) {
  if(!raw||replacing) return;
  const [cmd,arg]=raw.split(':');
  if(cmd==='audio') {
    prefs.music=prefs.sound=!(prefs.sound||prefs.music);
    sound.unlock();profile.savePreferences(prefs);updateTitle();return;
  }
  if(cmd==='fullscreen') {fullscreen();return;}
  if(!live()) {
    if(['left','right','up','down','confirm'].includes(cmd)) {navigate(cmd);return;}
    if(cmd==='pause'||cmd==='back') return back();
    if(cmd==='begin') {if(stage&&!failed) setScreen('game');return;}
    if(cmd==='help'||cmd==='settings'||cmd==='crew'&&crew.supported) return open(cmd);
    if(cmd==='net'&&screen==='crew') return void crew.action(arg);
    if(cmd==='disconnect') {
      const guest=crew.guest;
      crew.close();
      if(!guest) save();
      else resetEffects();
      setScreen(guest?'title':'game');
      message(guest?'Your solo campaign is ready.':'Crew closed.');
      return;
    }
    if(cmd==='pref') return preference(arg);
    if(['scheme','region','chapter'].includes(cmd)) {tab=arg;renderMenu(raw);return;}
    if(cmd==='resume') {setScreen('game');return;}
    if(cmd==='save') {
      if(save()) profile.pending.then(ok=>{if(ok&&screen==='pause') message('Campaign saved');});
      return;
    }
    if(cmd==='files'&&!crew.connected) return open('files');
    if(cmd==='export'&&!crew.guest) return exportCampaign();
    if(cmd==='import'&&!crew.connected) {fileInput.click();return;}
    if(cmd==='accept'&&screen==='accept'&&!crew.connected&&prepared) {
      if(applySave(game,prepared)) {
        resetEffects();
        void commitReplacement(false);
      } else message('Unable to restore this save.','error');
      return;
    }
    if(cmd==='reset'&&!crew.connected) return open('reset');
    if(cmd==='restart'&&screen==='reset'&&!crew.connected) {
      game.restart();resetEffects();input.clear(true);
      void commitReplacement(true);return;
    }
    if(cmd==='title') {save();setScreen('title');return;}
    if(!inGame()) return;
    if(cmd==='circuit'&&screen==='map') {
      const marked=circuit.mark(game,arg===undefined?(tab===''?game.face:Number(tab)):Number(arg));
      setScreen('game');
      message(marked?'Pass the first arch to start. No time limit.':'Survey route cleared');
      return;
    }
    if(cmd==='blueprints') return open(cmd);
    if(cmd==='paint'&&screen==='garage') return open('paint');
    if(cmd==='finish'&&screen==='paint') {
      const id=Number(arg),f=finishes[id];
      if(!f) return;
      if(!owned(game,id)) {
        message(f.label+'  ·  '+progress(game,id)+' / '+f.count);
        return;
      }
      prefs.paint=id;
      profile.savePreferences(prefs);
      game.paint=id;
      sound.play('ok');
      setScreen('game');
      message(f.name+' finish applied');
      return;
    }
    if(cmd==='priority'&&screen==='shop') {
      const index=Number(arg);
      if(Number.isInteger(index)&&plans[index]) {priority=index;renderMenu(raw);}
      return;
    }
    if(cmd==='fit'&&screen==='shop') return send('fit',priority,Number(arg));
    if(cmd==='amount') {amount=Number(arg);renderMenu(raw);return;}
    if(cmd==='locked') {
      open('blueprints');tab=String(Math.floor((Number(arg)-1)/12));
      renderMenu('chapter:'+tab);return;
    }
    if(cmd==='buy') return send(cmd,Number(arg),amount);
    if(cmd==='gear'||cmd==='travel') return send(cmd,Number(arg));
    if(cmd==='place') return send(cmd,arg==='belt'?0:1);
    if(['auto','balance','home'].includes(cmd)) return send(cmd);
    if(['map','shop','garage','build'].includes(cmd)) {
      if(screen===cmd) back();
      else if(['map','shop','garage','build'].includes(screen)) setScreen(cmd);
    }
    return;
  }
  switch(cmd) {
    case 'pause':case 'shop':case 'garage':case 'map':case 'build':open(cmd);break;
    case 'scan':game.scan();break;
    case 'view':game.changeView();break;
    case 'tool':send(cmd,Number(arg));break;
    case 'toggle':message(input.auto?'Continuous sweep on':'Continuous sweep off');break;
    case 'boost':message(input.run?'Sprint on':'Sprint off');break;
    case 'next':case 'prev':case 'home':case 'remote':case 'interact':send(cmd);break;
  }
}
function resetEffects() {
  circuit.clear();
  priority=0;
  paintMask=-1;
  hud.gain=hud.spark=hud.unlockTime=0;
  winPending=showGrade=criticalSave=false;
}
function survey(dt) {
  const result=circuit.advance(game,dt);
  if(!result) return;
  if(result.reset) {message('Travel resets the lap. Return to the first arch.');return;}
  if(result.gate) {
    sound.play(result.gate===1?'ok':'tap');
    input.vibrate(45,.18);
    return;
  }
  if(result.record) profile.savePreferences(prefs);
  input.vibrate(160,.55);
  sound.play('prize');
  message(result.name+'  ·  '+lapClock(result.ms,true)+(result.record?'  ·  Personal best!':'  ·  Lap complete'),'core');
}
function updateFinish() {
  // Only reevaluate the catalog at a milestone or a fresh campaign.
  const code=game.coreCount+(CORE_COUNT+1)*(Math.min(10,game.lines.length)+11*((game.done?1:0)+(game.purchased===RANKS?2:0)));
  if(paintMask!==-1&&paintCode===code) return;
  const known=paintMask;
  paintCode=code;
  paintMask=0;
  let latest;
  finishes.forEach((f,i)=>{
    if(!owned(game,i)) return;
    paintMask|=1<<i;
    if(!(known&(1<<i))) latest=f;
  });
  game.paint=worn(game,prefs.paint);
  if(latest&&live()&&!game.done) {
    const prefix=!toast.hidden&&toast.dataset.kind==='core'?toast.textContent+'  ·  ':'';
    message(prefix+latest.name+' paint unlocked in Garage','paint');
  }
}
function render(dt,frameTime=dt) {
  updateFinish();
  stage.draw(game,dt);
  hud.draw(game,stage,input,dt,frameTime);
}
function fail(reason) {
  failed=true;
  console.error('SUNSKIM could not start',reason);
  if(live()||inGame()) save();
  if(screen!=='title') setScreen('title');
  $('#start-menu').hidden=true;
  $('#compat').hidden=false;
  $('#saved').textContent='';
  $('#compat-text').textContent=String(reason).includes('WebGL')?
    'This game needs WebGL 2. Enable hardware acceleration or try another current browser.':
    'The campaign could not load. Check your connection and try again in a current browser.';
}
input=new Controls(canvas,prefs,{live,action,device:updateHints,audio:()=>sound.unlock(),sleep:()=>sound.sleep()});
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-act]');
  if(!button||button.disabled) return;
  sound.play('tap',.35);
  action(button.dataset.act);
});
document.addEventListener('focusin',e=>{
  if(screen==='map'&&e.target.dataset?.act?.startsWith('circuit:'))
    globe(game,Number(e.target.dataset.act.slice(8)),-1,true);
  if(screen==='map'&&e.target.dataset?.act?.startsWith('travel:')) {
    const k=Number(e.target.dataset.act.slice(7));
    if(k>=0) globe(game,Math.floor(k/12),k);
  }
});
document.addEventListener('keydown',e=>{
  if(e.code!=='Tab'||shade.hidden) return;
  const items=menuItems(),current=items.indexOf(document.activeElement);
  e.preventDefault();
  focusItem(items[(current+(e.shiftKey?-1:1)+items.length)%items.length]);
});
document.addEventListener('fullscreenchange',()=>{if(screen==='settings') renderMenu('fullscreen');});
window.addEventListener('resize',()=>{if(stage) {stage.resize();if(live()) render(0);}});
window.addEventListener('pagehide',()=>{
  const guest=crew.guest;
  crew.close();
  if(inGame()&&!guest) save();
  sound.sleep();
});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('WebGL context lost');});
let lastFrame=performance.now();
const draws=new DrawClock();
function frame(now) {
  // An already queued frame can predate the moment the player resumed.
  // Keep drags and jump taps queued until the simulation can consume them.
  const dt=Math.min((now-lastFrame)*.001,.15);
  if(dt>0&&!document.hidden&&!failed) {
    input.poll(dt);
    // A controller can also resume during poll(), resetting lastFrame.
    if(now>lastFrame&&(live()||crew.connected)) {
      crew.advance(live()?input.sample(dt):{},dt);
      if(live()) {
        if(circuit.route) survey(dt);
        const elapsed=draws.advance(now);
        if(elapsed>0) {
          const step=Math.min(.15,elapsed);
          stage.benchmark(step);
          render(step,elapsed);
        }
        if(showGrade) {hud.unlock(game.grade);showGrade=false;}
        if(winPending) {winPending=false;open('win');}
      }
      if(game.elapsed-lastSave>=12) criticalSave=true;
    }
    if(criticalSave&&!crew.guest) save();
    sound.update(game,live());
  }
  lastFrame=Math.max(lastFrame,now);
  requestAnimationFrame(frame);
}
updateTitle();
requestAnimationFrame(frame);

async function init() {
  if(!window.WebGL2RenderingContext) throw Error('WebGL 2 unavailable');
  const [art]=await Promise.all([loadArt(),profile.open(game)]);
  updateFinish();
  const next=new Stage(canvas,art,prefs);
  await next.prepareShaders(game);
  next.draw(game,.001);
  stage=next;
  $('.start').disabled=false;
  updateTitle();
  if(device==='pad'&&screen==='title') focusItem($('.start'));
  if(!portable&&isSecureContext&&/^https?:$/.test(location.protocol)&&'serviceWorker' in navigator)
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
      .then(()=>navigator.serviceWorker.ready)
      .then(()=>{$('#offline').hidden=false;}).catch(()=>{});
  return {game,stage,input,live,action,frame,profile,hud,crew,prefs};
}
const ready=init().catch(fail);
if(typeof SUNSKIM_TEST!=='undefined'&&SUNSKIM_TEST) globalThis.__testedShift=ready;
