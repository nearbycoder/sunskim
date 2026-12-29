// A manual WebRTC exchange keeps the campaign playable without any server.
// Only the invited host and guest exchange data. No camera or microphone.
import {V,clamp,CELLS} from './world.js';
import {snapshot,encode,decode,validateState,MAX_BYTES} from './save.js';
import {command} from './commands.js';
import {deckHeight} from './freight.js';
import {row} from './panels.js';
import {finishes,worn} from '../../Campaign/paint.js';

const SLICE=12000;
const active=c=>c?.readyState==='open';
const finite=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
const valid=(v,len=1)=>Array.isArray(v)&&v.length===3&&v.every(n=>finite(n,-len,len));
const unit=v=>valid(v,1.001)&&Math.abs(Math.hypot(...v)-1)<1e-4;
const sessionCode=description=>(description.type==='offer'?'SUN2H-':'SUN2G-')+btoa(description.sdp);
function parseCode(text,type) {
  const value=text.replace(/\s/g,'');
  if(value.length>18000||!value.startsWith(type==='offer'?'SUN2H-':'SUN2G-')) throw Error('Wrong session code');
  const sdp=atob(value.slice(6));
  if(!sdp.startsWith('v=0')||!sdp.includes('m=application ')||/m=(audio|video) /.test(sdp))
    throw Error('Expected a SUNSKIM session');
  return {type,sdp};
}
async function ice(pc) {
  if(pc.iceGatheringState!=='complete') await new Promise(resolve=>{
    const finish=()=>{clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',watch);resolve();};
    const watch=()=>{if(pc.iceGatheringState==='complete') finish();};
    const timer=setTimeout(finish,3200);
    pc.addEventListener('icegatheringstatechange',watch);
  });
  if(!pc.localDescription) throw Error('Invite no longer available');
  return sessionCode(pc.localDescription);
}
function pose(id,p) {
  return {id,n:p.up.toArray(),f:p.front.toArray(),v:p.velocity.toArray(),lift:p.lift,pitch:p.pitch,
    paint:p.paint||0,tool:p.tool,vehicle:p.vehicle,load:p.load,work:p.working,jet:p.jet,lean:p.lean,travel:p.travel,
    warp:p.id,flight:p.flight?[p.flight.duration,p.flight.progress]:null,
    bookmark:p.bookmark?[p.bookmark.n.toArray(),p.bookmark.f.toArray()]:null};
}
function frameState(s,delta) {
  const people=[pose(0,s),...Array.from(s.peers,([id,p])=>pose(id,p))];
  return {type:'frame',data:snapshot(s),delta,people,locker:s.locker,launch:s.launch,launchId:s.launchId};
}
function allowed(x) {
  return x&&Number.isInteger(x.id)&&finite(x.id,0,1e7)&&unit(x.n)&&unit(x.f)&&valid(x.v,80)&&
    Math.abs(V().fromArray(x.n).dot(V().fromArray(x.f)))<.001&&finite(x.lift,0,100)&&finite(x.pitch,-1.3,.91)&&
    Number.isInteger(x.paint)&&finite(x.paint,0,finishes.length-1)&&
    Number.isInteger(x.vehicle)&&finite(x.vehicle,0,6)&&Number.isInteger(x.tool)&&finite(x.tool,0,7)&&
    Number.isInteger(x.load)&&finite(x.load,0,1e6)&&typeof x.work==='boolean'&&finite(x.jet,0,1)&&
    finite(x.lean,-1.1,1.1)&&finite(x.travel,0,1e11)&&Number.isSafeInteger(x.warp)&&
    (!x.flight||Array.isArray(x.flight)&&finite(x.flight[0],.1,40)&&finite(x.flight[1],0,1))&&
    (!x.bookmark||Array.isArray(x.bookmark)&&unit(x.bookmark[0])&&unit(x.bookmark[1]));
}
function applyPose(p,x,local) {
  const up=V().fromArray(x.n),f=V().fromArray(x.f);
  const warp=p.remoteWarp!==x.warp||p.up.distanceToSquared(up)>.012;
  const previous=p.load;
  if(warp) {p.warp(up,f);p.remoteWarp=x.warp;}
  const gain=warp||x.flight?1:local?.26:.82;
  p.up.lerp(up,gain).normalize();
  if(!local||warp||x.flight) {p.front.copy(f);p.pitch=x.pitch;}
  p.front.projectOnPlane(p.up).normalize();
  p.velocity.fromArray(x.v);
  p.lift+=(x.lift-p.lift)*gain;
  if(!local) p.paint=x.paint;
  p.tool=x.tool;p.vehicle=x.vehicle;p.floor=deckHeight(p,p.up);p.load=x.load;p.working=x.work;p.jet=x.jet;
  p.lean=x.lean;
  if(!local||warp) p.travel=x.travel;
  if(x.flight) p.scanTime=0;
  p.flight=x.flight?{duration:x.flight[0],progress:x.flight[1]}:null;
  p.bookmark=x.bookmark?{n:V().fromArray(x.bookmark[0]),f:V().fromArray(x.bookmark[1])}:null;
  p.aim();
  if(local&&p.load>previous) {p.lastGain=p.elapsed;p.notice('dust',p.load-previous);}
}
function controls(i) {
  const num=(x,limit)=>Number.isFinite(x)?clamp(x,-limit,limit):0;
  return {x:num(i.x,1),y:num(i.y,1),yaw:num(i.yaw,3.5),pitch:num(i.pitch,2.4),
    jump:i.jump===true,fire:i.fire===true,run:i.run===true,hold:i.hold===true};
}
const appendInput=(a,b)=>({...b,jump:a.jump||b.jump,yaw:clamp((a.yaw||0)+(b.yaw||0),-4,4),
  pitch:clamp((a.pitch||0)+(b.pitch||0),-3,3)});

export class Crew {
  constructor(game,ui) {
    this.s=game;
    this.ui=ui;
    this.supported=typeof RTCPeerConnection!=='undefined'&&
      (location.hostname==='nearbycoder.github.io'||['localhost','127.0.0.1'].includes(location.hostname)||
        typeof SUNSKIM_TEST!=='undefined'&&SUNSKIM_TEST);
    this.links=new Map();
    this.ids=this.timer=0;
    this.guest=this.connected=false;
    this.deltas=[];
    this.input={};
    this.page='pick';
    this.code=this.error='';
  }
  panel() {
    const count=1+this.s.peers.size;
    const field=`<textarea class="session-text" id="pair-input" rows="3" placeholder="Paste a private crew code" aria-label="Private crew code" autocomplete="off" spellcheck="false" maxlength="18000"></textarea>`;
    const output=`<textarea class="session-text" id="pair-output" rows="3" readonly aria-label="Your crew code" spellcheck="false">${this.code}</textarea>`;
    let html='';
    if(this.page==='pick') {
      const host=this.connected?'Invite another pilot':'Host this campaign';
      html=`<p>Play together in browsers on a trusted local network. The host keeps the moon and the save. Each pilot carries a separate load. Everyone shares equipment, credits and the filter.</p>
        <div class="list">${!this.guest&&count<16?row('net:host','globe',host,'gold'):''}
        ${!this.connected?row('net:join','next','Join a crew'):row('disconnect','home',this.guest?'Leave crew':'Close crew','warn')}</div>
        <p class="footnote">Use two private codes to connect directly. Codes can contain network addresses. Share them only with someone you trust. Keep the host tab open and visible.</p>`;
    } else if(this.page==='waiting') html='<p>Preparing a direct connection…</p>';
    else if(this.page==='offer') html=`<p>Send your invitation to one pilot. Ask them to choose Join a crew and return their reply code.</p>
      ${output}<div class="session-buttons">${row('net:copy','pack','Copy invitation')}</div>
      ${field}<div class="session-buttons">${row('net:finish','check','Connect with reply','gold')}</div>`;
    else if(this.page==='join') html=`<p>Paste the host’s invitation here. Your solo campaign will stay on this device.</p>
      ${field}<div class="session-buttons">${row('net:answer','globe','Create reply','gold')}</div>`;
    else if(this.page==='answer') html=`<p>Send this reply to the host. Stay here while they connect.</p>${output}
      <div class="session-buttons">${row('net:copy','pack','Copy reply','gold')}</div>`;
    else html='<p>Connecting to the crew and loading the shared moon…</p>';
    const status=this.connected?count+' / 16 pilots':'Browser co-op';
    return ['Local crew',status,html+'<span class="session-info" role="status">'+this.error+'</span>'];
  }
  report(message) {
    this.error=message;
    const span=document.querySelector('.session-info');
    if(span) span.textContent=message;
  }
  async action(cmd) {
    if(!this.supported) return;
    if(cmd==='copy') {
      const el=document.querySelector('#pair-output');
      try {await navigator.clipboard.writeText(this.code);this.report('Code copied.');}
      catch {el?.focus();el?.select();this.report('Select Copy to share this code.');}
      return;
    }
    const text=document.querySelector('#pair-input')?.value||'';
    this.error='';
    try {
      if(cmd==='join'&&!this.connected) {
        this.cancel();this.page='join';
      } else if(cmd==='host'&&!this.guest&&this.links.size<15) {
        this.cancel();this.page='waiting';this.ui.refresh();
        const link=this.start(true);
        const {pc}=link;
        this.bind(link,pc.createDataChannel('sunskim2',{ordered:true}));
        await pc.setLocalDescription(await pc.createOffer());
        const code=await ice(pc);
        if(this.pending!==link) return;
        this.code=code;this.page='offer';
      } else if(cmd==='answer'&&!this.connected) {
        const offer=parseCode(text,'offer');
        this.cancel();this.page='waiting';this.ui.refresh();
        const link=this.start(false);
        const {pc}=link;
        pc.ondatachannel=e=>{
          if(e.channel.label!=='sunskim2'||link.channel) {e.channel.close();return;}
          this.bind(link,e.channel);
        };
        await pc.setRemoteDescription(offer);
        await pc.setLocalDescription(await pc.createAnswer());
        const code=await ice(pc);
        if(this.pending!==link) return;
        this.code=code;this.page='answer';
      } else if(cmd==='finish'&&this.pending?.host) {
        const answer=parseCode(text,'answer'),link=this.pending;
        await link.pc.setRemoteDescription(answer);
        if(this.pending===link) this.page='sync';
      }
      this.ui.refresh();
    } catch {
      if(this.page==='waiting') {this.cancel();this.ui.refresh();}
      this.report('Could not use that code. Check the full code or create a fresh invitation.');
    }
  }
  start(host) {
    const link={host,id:++this.ids,pc:new RTCPeerConnection({iceServers:[],bundlePolicy:'max-bundle'}),
      queue:[],parts:[],results:[],commands:0,received:0};
    this.pending=link;
    link.pc.onconnectionstatechange=()=>{
      if(['failed','closed'].includes(link.pc.connectionState)) this.drop(link);
    };
    return link;
  }
  bind(link,channel) {
    link.channel=channel;
    channel.bufferedAmountLowThreshold=96*1024;
    channel.onbufferedamountlow=()=>this.drain(link);
    channel.onclose=()=>this.drop(link);
    channel.onerror=()=>this.drop(link);
    channel.onmessage=e=>{
      try {
        if(typeof e.data!=='string'||e.data.length>(link.host?640:62000)) throw Error();
        const m=JSON.parse(e.data);
        if(link.host) this.fromGuest(link,m);
        else this.fromHost(link,m);
      } catch {this.drop(link);}
    };
    const open=()=>{
      if(this.pending!==link||link.closed) return;
      if(link.host) {
        const p=this.s.join(link.id,(type,message)=>{
          if(!['dust','jump'].includes(type)) this.send(link,{type:'event',event:type,message});
        });
        if(!p) {this.drop(link);return;}
        link.player=p;link.lastInput=performance.now();
        this.links.set(link.id,link);this.connected=true;
        this.s.surface.onTake=i=>this.deltas.push(i);
        const data=encode(this.s);
        this.send(link,{type:'start',id:link.id,size:data.length});
        for(let i=0;i<data.length;i+=SLICE) this.send(link,{type:'chunk',value:data.slice(i,i+SLICE)});
        // Activate the guest's own pilot before the first draw. The portable
        // snapshot describes the host, who may be in flight or carrying cargo.
        this.send(link,{type:'end',initial:frameState(this.s,[])});
        if(link.closed) return;
        this.pending=null;
        this.page='pick';this.code='';
        this.ui.play('Pilot '+link.id+' joined');
      } else {this.page='sync';this.ui.refresh();}
    };
    channel.onopen=open;
    if(active(channel)) open();
  }
  send(link,data) {
    if(!active(link.channel)) return;
    const text=JSON.stringify(data);
    if(text.length>62000||link.queue.length>580) {this.drop(link);return;}
    link.queue.push(text);this.drain(link);
  }
  drain(link) {
    try {
      while(active(link.channel)&&link.queue.length&&link.channel.bufferedAmount<256*1024) link.channel.send(link.queue.shift());
    } catch {this.drop(link);}
  }
  fromGuest(l,m) {
    const p=l.player;
    if(!p||l.closed) return;
    const now=performance.now();
    if(!l.window||now-l.window>1000) {l.window=now;l.commands=l.received=0;}
    if(++l.received>150) throw Error('Input rate exceeded');
    if(m.type==='input') {
      p.paint=worn(this.s,m.paint);
      p.input=appendInput(p.input,controls(m.value));
      l.lastInput=now;
    } else if(m.type==='do'&&++l.commands<=20) {
      const ok=command(p,m.action,m.n,m.amount);
      this.send(l,{type:'result',ok,action:m.action});
      if(ok) this.ui.changed();
    }
  }
  fromHost(l,m) {
    if(m.type==='start'&&this.pending===l&&Number.isInteger(m.size)&&m.size>0&&m.size<=MAX_BYTES&&Number.isInteger(m.id)) {
      l.size=m.size;l.id=m.id;l.index=0;l.parts=[];
    } else if(m.type==='chunk'&&l.size&&typeof m.value==='string'&&m.value.length<=SLICE&&m.value.length>0) {
      l.index+=m.value.length;
      if(l.index>l.size) throw Error();
      l.parts.push(m.value);
    } else if(m.type==='end'&&l.size&&l.index===l.size&&this.pending===l) {
      const data=l.parts.join('');
      l.parts=[];l.size=0;
      const {view,altView}=this.s;
      this.backup=encode(this.s);
      if(!decode(this.s,data)) {this.backup=null;throw Error('Invalid campaign');}
      this.guest=this.connected=true;
      this.server=l;this.pending=null;
      this.s.view=view;this.s.altView=altView;
      this.timer=0;this.input={};
      this.receiveFrame(l,m.initial);
      this.page='pick';this.code='';
      this.ui.play('Crew connected');
    } else if(this.server===l) {
      if(m.type==='event'&&typeof m.message==='string') {
        const allowed=['ship','equip','travel','build','buy','full','core','error','belt','info'];
        this.s.notice(allowed.includes(m.event)?m.event:'info',m.message.slice(0,124));
      } else if(m.type==='result') {
        if(l.results.length>=40||typeof m.action!=='string'||m.action.length>40) throw Error();
        l.results.push(m);
      } else if(m.type==='frame') this.receiveFrame(l,m);
    }
  }
  receiveFrame(link,m) {
    const {data,delta,people}=m,s=this.s;
    const freight=validateState(s,data);
    if(!freight||!Array.isArray(people)||people.length>16||!people.every(allowed)||
      !Array.isArray(delta)||delta.length>4600||!delta.every(i=>Number.isInteger(i)&&i>=0&&i<CELLS)||
      !Number.isInteger(m.locker)||m.locker<0||m.locker>data.locker) throw Error();
    for(const i of delta) s.surface.take(i);
    const won=data.grade===72&&!s.done,lastGrade=s.grade;
    if(won) s.surface.finish();
    if(data.cleaned!==s.surface.cleaned) throw Error('Out of sync');
    for(const key of ['elapsed','credits','sent','trips','fees','grade','completedAt','claimed','autoFit','found','ranks']) s[key]=data[key];
    s.locker=m.locker;
    s.done=data.grade===72;
    s.syncLevel();
    if(s.lines.length!==freight.lines.length||s.depots.length!==freight.stations.length) {
      s.depots=freight.stations;s.lines=freight.lines;s.networkVersion++;
    }
    s.packets=freight.packets;
    s.launch=finite(m.launch,0,4.7)?m.launch:0;
    s.launchId=Number.isInteger(m.launchId)&&s.depots[m.launchId]?m.launchId:0;
    const ids=new Set(people.map(p=>p.id));
    if(!ids.has(link.id)||ids.size!==people.length) throw Error('Invalid crew');
    for(const [id] of s.peers) if(!ids.has(id)) s.peers.delete(id);
    for(const p of people) {
      const local=p.id===link.id,actor=local?s:s.peers.get(p.id)||s.join(p.id,()=>{});
      if(!actor) throw Error('Crew full');
      applyPose(actor,p,local);
    }
    if(won) s.notice('win','Vesper restored');
    else if(lastGrade!==s.grade) s.notice('grade','New blueprint');
    for(const r of link.results.splice(0)) this.ui.result(r.action,r.ok===true);
  }
  request(action,n,amount) {
    if(this.guest) {this.send(this.server,{type:'do',action,n,amount});return false;}
    return command(this.s,action,n,amount);
  }
  advance(i,dt) {
    const s=this.s;
    this.timer+=dt;
    if(this.guest) {
      this.input=appendInput(this.input,controls(i));
      if(!s.flight) s.predict(i,dt);
      if(this.timer>=1/45) {
        this.timer=0;
        this.send(this.server,{type:'input',value:this.input,paint:s.paint||0});
        this.input={};
      }
      return;
    }
    if(this.connected) for(const l of this.links.values()) if(performance.now()-l.lastInput>450) l.player.input={};
    s.advance(i,dt);
    if(!this.connected||this.timer<1/16) return;
    this.timer=0;
    const frame=frameState(s,this.deltas);
    this.deltas=[];
    for(const l of this.links.values()) this.send(l,frame);
  }
  drop(link,silent=false) {
    if(!link||link.closed) return;
    link.closed=true;
    if(this.pending===link) {
      this.pending=null;this.page='pick';this.code='';
      if(!silent) {this.error='Connection closed. Create a new invitation to try again.';this.ui.refresh();}
    }
    if(link===this.server) {
      this.s.peers.clear();
      this.server=null;
      this.guest=this.connected=false;
      if(this.backup) decode(this.s,this.backup);
      this.s.remoteWarp=undefined;
      this.timer=0;this.input={};
      this.backup=null;
      if(!silent) this.ui.left('Crew closed. Your solo save is ready.');
    } else if(this.links.delete(link.id)) {
      this.s.leave(link.id);
      this.connected=this.links.size>0;
      if(!this.connected) {this.s.surface.onTake=null;this.deltas=[];}
      this.ui.changed();
      if(!silent) this.s.notice('info','Pilot left. Collect held cargo at a relay.');
    }
    link.channel?.close();
    link.pc.close();
  }
  cancel() {
    this.drop(this.pending,true);
    this.error=this.code='';
    this.page='pick';
  }
  close() {
    this.cancel();
    if(this.server) this.drop(this.server,true);
    for(const l of this.links.values()) this.drop(l,true);
  }
}
