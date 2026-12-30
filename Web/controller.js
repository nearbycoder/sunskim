// The marketing site imports this module only when someone opens the check.
// Use the live campaign's own stick curves, button edges and trigger thresholds.
import {Pad} from './src/input.js';

export const zones=[8,12,16,20,24,30];
const names=['A · Jump','B · Shuttle','X · Interact','Y · Shop','LB · Previous','RB · Next',
  'LT · Toggle sweep','RT · Sweep','View · Map','Menu · Pause','LS · Boost','RS · Ship at 97%',
  '↑ · Scan','↓ · Garage','← · Build','→ · Camera'];
const percent=n=>Math.round(Math.min(1,n)*100)+'%';
const radius=(x,y)=>Math.hypot(x,y);
const clean=v=>Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0;
const setText=(el,text)=>{if(el.textContent!==text) el.textContent=text;};

// Wait for release, then measure the worst radial offset over three seconds.
// Recommend a supported size with two percentage points of headroom. Large
// movements and suspended tabs must never be mistaken for a valid rest test.
export class RestTest {
  constructor(now) {
    this.from=now+750;
    this.last=now;
    this.samples=0;
    this.peak=0;
  }
  measure(now,axes) {
    if(now-this.last>500||now<this.last) return {error:'The test paused. Try again with this tab active.'};
    this.last=now;
    const time=now-this.from;
    if(time<0) return {message:'Let go of both sticks…'};
    if(axes.length<4||!Array.from(axes).slice(0,4).every(Number.isFinite))
      return {error:'Missing stick data. Reconnect your controller and try again.'};
    this.peak=Math.max(this.peak,radius(axes[0],axes[1]),radius(axes[2],axes[3]));
    this.samples++;
    if(time<3000) return {message:'Keep both sticks still for '+Math.ceil((3000-time)/1000)+' s…'};
    if(this.samples<12) return {error:'Too few readings. Try again with this tab active.'};
    const choice=zones.find(v=>this.peak<=(v-2)/100);
    if(!choice) return {error:'Movement reached '+percent(this.peak)+'. Centre both sticks and try again.'};
    return {choice,peak:this.peak};
  }
}

function point(el,x,y) {
  const distance=Math.max(1,radius(x,y));
  el.style.left=(50+45*x/distance)+'%';
  el.style.top=(50-45*y/distance)+'%';
}

// A dial can also be explored with a pointer or keyboard when no pad is present.
function bindDial(dial,axes,i,signal) {
  let pointer=null;
  const keys=new Set();
  function write(x,y) {
    axes[i*2]=clean(x);
    axes[i*2+1]=clean(y);
  }
  function reset() {
    pointer=null;keys.clear();write(0,0);
  }
  function move(e) {
    if(e.pointerId!==pointer) return;
    const box=dial.getBoundingClientRect();
    write(((e.clientX-box.left)/box.width-.5)/.45,((e.clientY-box.top)/box.height-.5)/.45);
  }
  dial.addEventListener('pointerdown',e=>{
    if(pointer!==null||e.button!==0) return;
    pointer=e.pointerId;
    dial.setPointerCapture(pointer);
    move(e);
  },{signal});
  dial.addEventListener('pointermove',move,{signal});
  for(const type of ['pointerup','pointercancel','lostpointercapture']) {
    dial.addEventListener(type,e=>{if(e.pointerId===pointer) reset();},{signal});
  }
  for(const type of ['keydown','keyup']) {
    dial.addEventListener(type,e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key)) return;
      e.preventDefault();
      if(e.type==='keydown') keys.add(e.key); else keys.delete(e.key);
      const scale=e.shiftKey?1:.5;
      write((keys.has('ArrowRight')-keys.has('ArrowLeft'))*scale,
        (keys.has('ArrowDown')-(keys.has('ArrowUp')||keys.has(' ')))*scale);
    },{signal});
  }
  dial.addEventListener('blur',()=>{if(pointer===null) reset();},{signal});
  return reset;
}

let active;
export function begin(dialog) {
  if(!dialog.open) return;
  // The browser delivers a dialog's close event asynchronously. A quick
  // reopen can beat that event, so finish the old session synchronously.
  active?.();
  const events=new AbortController(),{signal}=events;
  active=finish;
  const find=selector=>dialog.querySelector(selector);
  const status=find('#pad-status'),advice=find('#pad-advice'),info=find('#controller-info');
  const initialAdvice=advice.textContent,initialInfo=info.textContent;
  const zone=find('#pad-zone'),curve=find('#pad-curve'),drift=find('#pad-drift');
  const action=find('#pad-action');
  const triggers=Array.from(dialog.querySelectorAll('.pad-triggers span'));
  const faces=Array.from(dialog.querySelectorAll('.pad-faces b'));
  const simulated={index:-2,axes:[0,0,0,0],buttons:[]};
  const prefs={},controls=new Pad(prefs);
  const meters=Array.from(dialog.querySelectorAll('.pad-gauge'),(g,i)=>{
    const dial=g.querySelector('.pad-dial'),levels=g.querySelectorAll('.pad-level b');
    return {dial,levels,reset:bindDial(dial,simulated.axes,i,signal),
      raw:g.querySelector('.pad-raw'),result:g.querySelector('.pad-result')};
  });
  let index=null,frame=null,test=null,blocked=false;
  function connectedPads() {
    // A Permissions Policy error applies to the document. Keep both
    // interactive dials working without throwing on every display frame.
    if(blocked) return [];
    try {
      if(typeof navigator.getGamepads==='function')
        return Array.from(navigator.getGamepads()).filter(p=>p?.connected);
    } catch {}
    blocked=true;
    return [];
  }
  function settings() {
    prefs.deadzone=parseInt(zone.value,10)/100;
    prefs.curve=curve.value;
    dialog.style.setProperty('--deadzone',prefs.deadzone*90+'%');
  }
  settings();
  zone.addEventListener('change',settings,{signal});
  curve.addEventListener('change',settings,{signal});
  function stopTest(message) {
    test=null;
    setText(advice,message);
    drift.disabled=index===null;
  }
  drift.addEventListener('click',()=>{
    if(index===null) return;
    test=new RestTest(performance.now());
    drift.disabled=true;
  },{signal});
  function draw(p) {
    controls.update(p,true,0,()=>{},()=>{});
    for(const [i,m] of meters.entries()) {
      const x=clean(p.axes[2*i]),y=-clean(p.axes[2*i+1]);
      const a=i?controls.yaw:controls.x,b=i?controls.pitch:controls.y;
      point(m.raw,x,y);
      point(m.result,a,b);
      setText(m.levels[0],percent(radius(x,y)));
      setText(m.levels[1],percent(radius(a,b)));
    }
    faces.forEach((el,i)=>el.classList.toggle('lit',controls.held(i)));
    triggers.forEach((el,i)=>{
      el.classList.toggle('lit',controls.held(i+6));
      el.style.setProperty('--pull',percent(clean(p.buttons[i+6]?.value)));
    });
    const labels=names.filter((_,i)=>controls.held(i));
    setText(action,labels.length>1?labels[0]+' +'+(labels.length-1):labels[0]||
      (controls.yaw||controls.pitch?'Looking':controls.x||controls.y?'Moving':'At rest'));
  }
  const visible=()=>dialog.open&&!document.hidden&&document.hasFocus();
  function poll() {
    frame=null;
    if(!visible()) return;
    const pads=connectedPads();
    const standard=pads.filter(p=>p.mapping==='standard');
    const pad=standard.find(p=>p.index===index)||standard[0];
    if((pad?.index??null)!==index) {
      controls.update(null);
      for(const m of meters) {m.reset();m.dial.disabled=!!pad;}
      index=pad?.index??null;
      setText(info,pad?'The white ring shows stick input. The mint dot shows movement after the dead zone and response curve.':initialInfo);
      stopTest(initialAdvice);
    }
    setText(status,pad?'Controller connected. Move either stick or press a button.':
      blocked?'Controller access unavailable. Try a dial below.':
      pads.length?'This controller lacks a standard mapping. Try a dial below.':
      'Press a controller button to connect, or try the dials below.');
    dialog.classList.toggle('connected',!!pad);
    draw(pad||simulated);
    if(test&&pad) {
      const reading=test.measure(performance.now(),pad.axes);
      if(reading.message) setText(advice,reading.message);
      else if(reading.error) stopTest(reading.error);
      else {
        zone.value=reading.choice+'%';
        settings();
        stopTest('Peak movement at rest was '+percent(reading.peak)+'. Try a '+reading.choice+'% dead zone in Settings.');
      }
    }
    frame=requestAnimationFrame(poll);
  }
  function pause() {
    if(frame!==null) cancelAnimationFrame(frame);
    frame=null;
    if(test) stopTest('The test paused. Try again with this tab active.');
    for(const m of meters) m.reset();
    controls.update(null);
    draw(simulated);
    setText(status,'Controller check paused.');
  }
  function resume() {
    if(!visible()) {pause();return;}
    if(frame===null) frame=requestAnimationFrame(poll);
  }
  function finish() {
    events.abort();
    pause();
    index=null;
    stopTest(initialAdvice);
    setText(info,initialInfo);
    dialog.classList.remove('connected');
    for(const m of meters) m.dial.disabled=false;
    active=null;
  }
  window.addEventListener('blur',pause,{signal});
  window.addEventListener('focus',resume,{signal});
  document.addEventListener('visibilitychange',resume,{signal});
  window.addEventListener('pagehide',()=>{dialog.close();finish();},{signal});
  dialog.addEventListener('close',()=>{if(!dialog.open) finish();},{signal});
  resume();
}
