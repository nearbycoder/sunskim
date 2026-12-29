import { Shift } from './shift.js';
import { Profile } from './save.js';
import { loadArt } from './art.js';
import { Stage } from './stage.js';
import { Controls } from './input.js';
import { Sound } from './sound.js';
import { HUD } from './hud.js';
import { $, hints, pct, globe, panel, menuItems, focusItem, navigate } from './menus.js';

const canvas=$('#world'),hud=new HUD(),profile=new Profile();
const prefs=profile.preferences(), sound=new Sound(prefs);
const game=new Shift(event);
profile.load(game);
const title=$('#title'), shade=$('#shade'), contents=$('#contents'), toast=$('#toast');
let stage, screen='title', lastSave=0, modalStack=[], tab='', device='keys';
let toastTimer, winPending=false, input, failed=false;
const live=()=>screen==='game';
const inGame=()=>live()||modalStack.includes('game');
const label=()=>profile.saved?'Continue shift':'Start shift';
function message(msg,kind='info') {
  if (!msg) return;
  clearTimeout(toastTimer);
  toast.hidden=false;
  toast.dataset.kind=kind;
  toast.textContent=msg;
  toastTimer=setTimeout(()=>toast.hidden=true,kind==='error'?2850:1850);
}
function save(reset=false) {
  lastSave=game.elapsed;
  const ok=profile.save(game,reset);
  if (!ok) message('Storage unavailable. Keep this tab open.','error');
  return ok;
}
function event(kind,value) {
  sound.event(kind);
  if (kind==='dust') {hud.dust(value);return;}
  if (kind==='win') {winPending=true;return;}
  if (['ship','core','sector','buy','travel','equip','full'].includes(kind)) save();
  if (kind==='full') input.auto=false;
  if (value) message(value,kind);
}
function updateHints(mode) {
  device=mode;
  hud.device(mode);
  $('#start-hints').innerHTML=hints(mode);
  $('#menu-hints').innerHTML=hints(mode,true);
  if (mode==='pad'&&!live()&&document.activeElement===document.body) focusItem(menuItems()[0]);
}
function updateTitle() {
  $('#begin-label').textContent=stage?label():'Loading moon…';
  $('#saved').textContent=!profile.available?'Storage unavailable · Progress stays in this tab':
    profile.saved?'Saved on this device  ·  '+pct(game.surface.percent)+' clean':'Saves automatically on this device';
  const enabled=prefs.music||prefs.sound;
  const button=$('.sound');
  button.classList.toggle('off',!enabled);
  button.title=enabled?'Mute audio':'Enable audio';
  button.setAttribute('aria-label',button.title);
  $('.fullscreen').hidden=!document.fullscreenEnabled;
}
function renderMenu(focus) {
  const [title,label,body]=panel(screen,game,prefs,device,profile.available,tab);
  $('#panel-title').textContent=title;
  $('#section-label').innerHTML=label;
  contents.innerHTML=body;
  $('#panel').dataset.page=screen;
  if (screen==='map') globe(game,game.face);
  const match=menuItems().find(button=>button.dataset.act===focus);
  focusItem(match||(screen==='help' && $('.chosen'))||(screen==='map' && $('.equipped'))||menuItems()[0]);
}
function setScreen(name,focus) {
  const old=screen;
  screen=name;
  if (name==='game') document.body.classList.add('played');
  document.body.dataset.screen=name;
  if (old==='game' && name!=='game') {
    if (document.pointerLockElement===canvas) document.exitPointerLock();
    save();
  }
  input.clear(['title','reset','win'].includes(name));
  title.hidden=name!=='title';
  shade.hidden=name==='game'||name==='title';
  $('#hud').hidden=name!=='game';
  toast.hidden=true;
  if (name==='title') {
    modalStack=[];
    document.body.classList.remove('played');
    updateTitle();
    if (device!=='touch') focusItem(menuItems()[0]);
  } else if (name==='game') {
    modalStack=[];
    lastFrame=performance.now();
    canvas.focus({preventScroll:true});
    stage.resize();
    render(0);
  } else {
    tab='';
    renderMenu(focus);
  }
}
function open(name) {
  if (screen===name) return back();
  modalStack.push(screen);
  setScreen(name);
}
function back() {
  if (screen==='title') return;
  const from=screen;
  setScreen(modalStack.pop()||'title',from);
}
function fullscreen() {
  try {
    const promise=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
    promise?.catch(()=>message('Full screen is unavailable in this browser.','error'));
  } catch {message('Full screen is unavailable in this browser.','error');}
}
function preference(k) {
  const lists={touch:['auto','on'],scale:['auto','high','low'],sensitivity:[.5,.75,1,1.25,1.5,1.75,2]};
  if (lists[k]) prefs[k]=lists[k][(lists[k].indexOf(prefs[k])+1)%lists[k].length];
  else prefs[k]=!prefs[k];
  profile.savePreferences(prefs);
  input.modality(device,true);
  sound.unlock();
  if (k==='scale') stage?.resize();
  renderMenu('pref:'+k);
}
function action(raw) {
  if (!raw) return;
  const [cmd,arg]=raw.split(':');
  if (cmd==='audio') {
    prefs.music=prefs.sound=!(prefs.sound||prefs.music);
    sound.unlock();profile.savePreferences(prefs);updateTitle();return;
  }
  if (cmd==='fullscreen') { fullscreen();return; }
  if (!live()) {
    if (['left','right','up','down','confirm'].includes(cmd)) {navigate(cmd);return;}
    if (cmd==='pause'&&screen==='title') return;
    if (cmd==='pause'||cmd==='back') return back();
    if (cmd==='begin') {if (stage&&!failed) setScreen('game');return;}
    if (cmd==='help'||cmd==='settings') return open(cmd);
    if (cmd==='pref') return preference(arg);
    if (cmd==='scheme') {tab=arg;renderMenu(raw);return;}
    if (cmd==='resume') {setScreen('game');return;}
    if (cmd==='save') {if (save()) message('Shift saved');return;}
    if (cmd==='reset') return open('reset');
    if (cmd==='restart') {
      game.restart();hud.gain=hud.spark=0;input.clear(true);save(true);
      setScreen('game');message('New shift started');return;
    }
    if (cmd==='title') {save();setScreen('title');return;}
    if (!inGame()) return;
    if (cmd==='buy') {
      if (game.buy(arg)) renderMenu(raw);
      return;
    }
    if (cmd==='gear') {
      const i=Number(arg);
      if (game.equip(i>=4?i-3:0,i<4?i:game.tool)) {
        setScreen('game');message(game.label+' equipped');
      }
      return;
    }
    if (cmd==='travel') {
      if (game.travelTo(Number(arg))) {setScreen('game');game.scan();}
      return;
    }
    if (['map','shop','garage'].includes(cmd)) {
      if (screen===cmd) back();
      else if (['map','shop','garage'].includes(screen)) setScreen(cmd);
    }
    return;
  }
  switch (cmd) {
    case 'pause':case 'shop':case 'garage':case 'map':open(cmd);break;
    case 'scan':game.scan();break;
    case 'view':game.changeView();break;
    case 'next':game.cycle();break;
    case 'prev':game.cycle(-1);break;
    case 'tool':game.equip(0,Number(arg));break;
    case 'toggle':message(input.auto?'Continuous sweep on':'Continuous sweep off');break;
    case 'boost':message(input.run?'Sprint on':'Sprint off');break;
    case 'home':game.recall();break;
    case 'remote':game.ship(!game.near);break;
    case 'interact':game.interact();break;
  }
}
function render(dt) {
  stage.draw(game,dt);
  hud.draw(game,stage,input,dt);
}
function fail(reason) {
  failed=true;
  console.error('SUNSKIM could not start',reason);
  if (live()||inGame()) save();
  if (screen!=='title') setScreen('title');
  $('#start-menu').hidden=true;
  $('#compat').hidden=false;
  $('#saved').textContent='';
  $('#compat-text').textContent=String(reason).includes('WebGL')?
    'This demo needs WebGL 2. Enable hardware acceleration or try another current browser.':
    'The game could not load. Check your connection and try again in a current browser.';
}
input=new Controls(canvas,prefs,{live,action,device:updateHints,audio:()=>sound.unlock(),sleep:()=>sound.sleep()});
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-act]');
  if (!button||button.disabled) return;
  sound.play('tap',.35);
  action(button.dataset.act);
});
document.addEventListener('focusin',e=>{
  if (screen==='map'&&e.target.dataset?.act?.startsWith('travel:')) globe(game,Number(e.target.dataset.act.slice(7)));
});
document.addEventListener('keydown',e=>{
  if (e.code!=='Tab'||shade.hidden) return;
  const items=menuItems();
  const current=items.indexOf(document.activeElement);
  e.preventDefault();
  focusItem(items[(current+(e.shiftKey?-1:1)+items.length)%items.length]);
});
document.addEventListener('fullscreenchange',()=>{
  if (screen==='settings') renderMenu('fullscreen');
});
window.addEventListener('resize',()=>{if (stage) {stage.resize();if (live()) render(0);}});
window.addEventListener('pagehide',()=>{if (inGame()) save();sound.sleep();});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('WebGL context lost');});
function frame(now) {
  const dt=Math.max(0,Math.min((now-lastFrame)*.001,.15));
  lastFrame=now;
  if (!document.hidden&&!failed) {
    input.poll(dt);
    if (live()) {
      game.advance(input.sample(dt),dt);
      stage.benchmark(dt);
      render(dt);
      if (game.elapsed-lastSave>=8) save();
      if (winPending) {winPending=false;open('win');}
    }
    sound.update(game,live());
  }
  requestAnimationFrame(frame);
}
let lastFrame=performance.now();
updateTitle();
requestAnimationFrame(frame);

async function init() {
  if (!window.WebGL2RenderingContext) throw Error('WebGL 2 unavailable');
  const art=await loadArt();
  stage=new Stage(canvas,art,prefs);
  stage.draw(game,.001);
  $('.start').disabled=false;
  updateTitle();
  if (device==='pad' && screen==='title') focusItem($('.start'));
  return {game,stage,input,live,action,frame,profile,hud};
}
const ready=init().catch(fail);
if (typeof SUNSKIM_TEST!=='undefined' && SUNSKIM_TEST) globalThis.__testedShift=ready;
