import { clamp } from './world.js';

const single = {
  Escape:'pause',KeyP:'pause',KeyQ:'shop',KeyR:'garage',KeyH:'home',KeyV:'remote',
  KeyF:'scan',KeyE:'interact',KeyM:'map',Tab:'map',KeyC:'view',KeyT:'toggle',
  Digit1:'tool:0',Digit2:'tool:1',Digit3:'tool:2',Digit4:'tool:3',
  Digit5:'tool:4',Digit6:'tool:5',Digit7:'tool:6',Digit8:'tool:7',KeyG:'build',
  Space:'jump',KeyL:'lock',KeyB:'boost',BracketLeft:'prev',BracketRight:'next'
};
const menuKeys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',
  KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right'};
const padKeys=['jump','home','interact','shop','prev','next','toggle',null,'map',
  'pause','boost','remote','scan','garage','build','view'];
const padMenu=['confirm','back',null,'circuit',null,null,null,null,'back','pause'];
export function stick(x,y,dead,curve=1) {
  const len=Math.hypot(x,y);
  if (!Number.isFinite(len) || len<=dead) return [0,0];
  const coeff=(clamp((len-dead)/(1-dead),0,1)**curve)/len;
  return [x*coeff,y*coeff];
}
export class Pad {
  constructor(prefs={}) {
    this.prefs=prefs;
    this.buttons=[];
    this.x=this.y=this.yaw=this.pitch=0;
    this.index=-1;
    this.blockHeld();
  }
  // A held control must not carry an action across a screen change. Other
  // buttons are still available, even while a sweep trigger remains down.
  blockHeld() {
    this.blocked=this.buttons.slice();
    this.centerStick=Math.hypot(this.x,this.y)>.48;
    this.dir='';
    this.wait=0;
  }
  held(i) {return !!this.buttons[i]&&!this.blocked[i];}
  update(p,live,dt,send,active) {
    if (!p) {
      if (this.index!==-1) {
        this.index=-1;
        this.x=this.y=this.yaw=this.pitch=0;
        this.buttons=[];
        this.blockHeld();
      }
      return;
    }
    this.index=p.index;
    const prev=this.buttons;
    const now=Array.from({length:16},(_,i)=>{
      const b=p.buttons[i];
      if (!b) return false;
      const analog=(i===6||i===7)&&b.value!==undefined;
      return analog?b.value>(prev[i] ? .16 : .29):!!b.pressed;
    });
    this.buttons=now;
    for(let i=0;i<this.blocked.length;i++) if(!now[i]) this.blocked[i]=false;
    const zone=this.prefs.deadzone??.16;
    const curve={linear:1,soft:1.42,fine:1.84}[this.prefs.curve]||1.42;
    const [x,y]=stick(p.axes[0],-p.axes[1],zone,1.09);
    const [look,tilt]=stick(p.axes[2],-p.axes[3],zone,curve);
    const pressed=i=>now[i]&&!prev[i];
    const any=now.some((_,i)=>pressed(i));
    if (any || Math.hypot(x,y)>.12 || Math.hypot(look,tilt)>.11) active(any);
    this.x=x;this.y=y;this.yaw=look;this.pitch=tilt;
    if(this.centerStick&&Math.hypot(x,y)<.35) this.centerStick=false;
    // Polling may report multiple edges together. Prioritize Menu, then
    // Back over Confirm. Analog triggers should not mask a discrete action.
    const set=live?padKeys:padMenu;
    const action=pressed(9)?'pause':!live&&(pressed(1)||pressed(8))?'back':
      set.find((cmd,i)=>cmd&&pressed(i));
    if (action) {
      send(action);
      return;
    }
    if (!live) {
      const dir=this.held(12)?'up':this.held(13)?'down':this.held(14)?'left':this.held(15)?'right':
        this.centerStick?'':y>.55?'up':y<-.55?'down':x<-.57?'left':x>.57?'right':'';
      this.wait-=dt;
      if (dir && (this.dir!==dir || this.wait<=0)) {
        send(dir);
        this.wait=dir===this.dir?.125:.37;
      }
      this.dir=dir;
    } else this.dir='';
  }
}

export class Controls {
  constructor(canvas,prefs,api) {
    this.canvas=canvas;
    this.prefs=prefs;
    this.api=api;
    this.pad=new Pad(prefs);
    this.keys=new Set();
    this.device=matchMedia('(pointer:coarse)').matches?'touch':'keys';
    this.stick=document.querySelector('#stick');
    this.thumb=document.querySelector('#thumb');
    this.clear(true);
    this.bind();
    this.modality(this.device,true);
  }
  modality(mode,refresh=false) {
    if (!refresh && this.device===mode) return;
    this.device=mode;
    const touch=this.prefs.touch==='on'||(mode==='touch'&&this.prefs.touch!=='off');
    document.body.dataset.device=mode;
    document.body.classList.toggle('touch',touch);
    document.body.classList.toggle('mirror',this.prefs.mirror);
    this.api.device(mode);
  }
  clear(cancelToggles=false) {
    this.keys.clear();
    this.jump=this.mouse=this.drag=this.dragRight=false;
    this.dx=this.dy=this.tx=this.ty=0;
    this.walkId=this.lookId=this.jumpId=null;
    this.thumb.style.transform='';
    this.stick.style.left=this.stick.style.top='';
    if (cancelToggles) this.auto=this.run=false;
    this.pad.blockHeld();
    for (const el of document.querySelectorAll('.pressed')) el.classList.remove('pressed');
  }
  lock() {
    if (this.device!=='keys' || document.pointerLockElement || !this.canvas.requestPointerLock) return;
    // Only runs on an explicit gameplay click or the L shortcut.
    try { this.canvas.requestPointerLock()?.catch(()=>{}); } catch {}
  }
  command(action) {
    if (this.api.live()) {
      if (action==='jump') {this.jump=true;return;}
      if (action==='toggle') this.auto=!this.auto;
      if (action==='boost') this.run=!this.run;
      if (action==='lock') {
        if (document.pointerLockElement) document.exitPointerLock();
        else this.lock();
        return;
      }
    }
    this.api.action(action);
  }
  bind() {
    const c=this.canvas;
    document.addEventListener('pointerdown',e=>{
      if (e.pointerType!=='mouse') this.modality('touch');
      else this.modality('keys');
      this.api.audio();
    },{capture:true});
    document.addEventListener('keydown',e=>{
      if (e.metaKey||e.altKey||e.ctrlKey||e.isComposing) return;
      if (e.target.closest?.('textarea,input,[contenteditable]')&&e.code!=='Escape') return;
      const k=e.code;
      this.modality('keys');
      this.api.audio();
      if (!this.api.live()) {
        const dir=menuKeys[k];
        if (dir) {e.preventDefault();this.command(dir);}
        else if (k==='KeyT' && !e.repeat) this.command('circuit');
        else if (k==='Escape' || k==='KeyP') {e.preventDefault();if (!e.repeat) this.command('back');}
        else if (k==='Enter'||k==='Space') {
          if (e.repeat) e.preventDefault();
          else if (!e.target.closest('button,a,summary,input')) {e.preventDefault();this.command('confirm');}
        } else if (['KeyQ','KeyR','KeyM','KeyG'].includes(k) && !e.repeat) this.command(single[k]);
        return;
      }
      if (!(single[k]||menuKeys[k]||['ShiftLeft','ShiftRight','KeyZ'].includes(k))) return;
      e.preventDefault();
      if(this.prefs.sprint&&k.startsWith('Shift')) {
        if(!e.repeat) this.command('boost');
        return;
      }
      this.keys.add(k);
      if (single[k] && !e.repeat) this.command(single[k]);
    });
    document.addEventListener('keyup',e=>this.keys.delete(e.code));
    c.addEventListener('contextmenu',e=>e.preventDefault());
    c.addEventListener('wheel',e=>{
      if (!this.api.live() || e.ctrlKey || Math.abs(e.deltaY)<2) return;
      e.preventDefault();
      if (performance.now()<(this.wheelAt||0)) return;
      this.wheelAt=performance.now()+145;
      this.modality('keys');
      this.command(e.deltaY<0?'prev':'next');
    },{passive:false});
    document.addEventListener('pointerlockchange',()=>{
      const was=this.locked;
      this.locked=document.pointerLockElement===c;
      document.body.classList.toggle('captured',this.locked);
      if (was&&!this.locked&&this.api.live()) this.command('pause');
      if (this.locked && !this.api.live()) document.exitPointerLock();
    });
    c.addEventListener('mousedown',e=>{
      if (!this.api.live() || e.sourceCapabilities?.firesTouchEvents) return;
      if (e.button===0) {
        this.mouse=this.drag=true;
        this.lock();
      } else if (e.button===2) this.command('toggle');
      e.preventDefault();
    });
    document.addEventListener('mouseup',e=>{
      if (e.button===0) this.mouse=this.drag=false;
    });
    document.addEventListener('mousemove',e=>{
      if (!this.api.live()||(!this.locked&&!this.drag)) return;
      if (Math.abs(e.movementX)+Math.abs(e.movementY)>0) this.modality('keys');
      this.dx+=clamp(e.movementX,-280,280)*.00225;
      this.dy-=clamp(e.movementY,-280,280)*.0021;
    });
    c.addEventListener('pointerdown',e=>{
      if (e.pointerType==='mouse'||!this.api.live()) return;
      e.preventDefault();
      const moveSide=this.prefs.mirror?e.clientX>innerWidth*.56:e.clientX<innerWidth*.44;
      if (moveSide&&this.walkId===null) {
        this.walkId=e.pointerId;
        if(this.prefs.fixed) {
          const box=this.stick.getBoundingClientRect();
          this.ox=box.left+box.width/2;this.oy=box.top+box.height/2;
          this.touchMove(e);
        } else {
          this.ox=e.clientX;this.oy=e.clientY;
          this.stick.style.left=this.ox+'px';this.stick.style.top=this.oy+'px';
        }
      } else if (this.lookId===null) {
        this.lookId=e.pointerId;
        this.lx=e.clientX;this.ly=e.clientY;
      } else return;
      c.setPointerCapture(e.pointerId);
    });
    c.addEventListener('pointermove',e=>{
      if (e.pointerId===this.walkId) {
        this.touchMove(e);
      } else if (e.pointerId===this.lookId) {
        const sensitivity=2.28/clamp(Math.min(innerWidth,innerHeight),320,700);
        this.dx+=(e.clientX-this.lx)*sensitivity;
        this.dy-=(e.clientY-this.ly)*sensitivity*.84;
        this.lx=e.clientX;this.ly=e.clientY;
      }
    });
    const lift=e=>{
      if (e.pointerId===this.walkId) {
        this.tx=this.ty=0;this.walkId=null;
        this.thumb.style.transform=this.stick.style.left=this.stick.style.top='';
      }
      if (e.pointerId===this.lookId) this.lookId=null;
      if (e.pointerId===this.jumpId) this.jumpId=null;
      const btn=e.target.closest?.('[data-press]');
      btn?.classList.remove('pressed');
    };
    for (const name of ['pointerup','pointercancel','lostpointercapture']) document.addEventListener(name,lift);
    for (const btn of document.querySelectorAll('[data-press]')) {
      btn.addEventListener('pointerdown',e=>{
        if (!this.api.live()||e.button!==0) return;
        e.preventDefault();
        btn.classList.add('pressed');
        btn.setPointerCapture(e.pointerId);
        if (btn.dataset.press==='jump') this.jumpId=e.pointerId;
        this.command(btn.dataset.press);
      });
      btn.addEventListener('click',e=>{if (!e.detail && this.api.live()) this.command(btn.dataset.press);});
      btn.addEventListener('contextmenu',e=>e.preventDefault());
    }
    const suspend=()=>{
      this.clear(true);
      if (this.api.live()) this.command('pause');
      this.api.sleep();
    };
    window.addEventListener('blur',suspend);
    document.addEventListener('visibilitychange',()=>{if (document.hidden) suspend();});
    window.addEventListener('gamepaddisconnected',e=>{
      if (e.gamepad.index===this.pad.index && this.device==='pad') {
        this.pad.update(null);
        suspend();
        this.modality('keys');
      }
    });
  }
  touchMove(e) {
    const size=Math.max(32,this.stick.offsetWidth*.36);
    const x=(e.clientX-this.ox)/size,y=(this.oy-e.clientY)/size;
    const len=Math.max(1,Math.hypot(x,y));
    [this.tx,this.ty]=stick(x,y,.08,.96);
    this.thumb.style.transform='translate('+size*x/len+'px,'+-size*y/len+'px)';
  }
  vibrate(ms=105,power=.34) {
    if(!this.prefs.rumble||this.device!=='pad') return;
    try {
      const a=this.currentPad?.vibrationActuator;
      a?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:power*.62,weakMagnitude:power,startDelay:0})?.catch(()=>{});
    } catch {}
  }
  poll(dt) {
    let pad=null;
    try {
      const all=navigator.getGamepads?.();
      if (all) pad=all[this.pad.index]||Array.from(all).find(p=>p?.connected && p.mapping==='standard');
    } catch {}
    // A second getGamepads() for rumble would consume a queued mobile tap.
    this.currentPad=pad;
    this.pad.update(pad,this.api.live(),dt,a=>this.command(a),pressed=>{
      if(pressed||this.device!=='pad') this.api.audio();
      this.modality('pad');
    });
  }
  sample(dt) {
    const k=code=>Number(this.keys.has(code));
    const pad=this.pad;
    const x=clamp(k('KeyD')-k('KeyA')+this.tx+pad.x,-1,1);
    const y=clamp(k('KeyW')-k('KeyS')+this.ty+pad.y,-1,1);
    const yaw=(this.dx+dt*(pad.yaw*3.46+(k('ArrowRight')-k('ArrowLeft'))*2.55))*this.prefs.sensitivity;
    const pitch=(this.dy+dt*(pad.pitch*2.57+(k('ArrowUp')-k('ArrowDown'))*1.8))*this.prefs.sensitivity*(this.prefs.invert?-1:1);
    const hold=!!(k('Space')||this.jumpId!==null||pad.held(0));
    const run=!!(this.run||k('ShiftLeft')||k('ShiftRight'));
    const fire=!!(this.auto||this.mouse||k('KeyZ')||pad.held(7));
    const jump=this.jump;
    this.dx=this.dy=0;
    this.jump=false;
    return {x,y,yaw,pitch,hold,run,fire,jump};
  }
}
