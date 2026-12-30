import {plans} from '../../Campaign/plans.js';
import {quote} from './tuning.js';
import {pct,nextGoal} from './progress.js';
import {finishes,progress,owned,earned,worn} from '../../Campaign/paint.js';
import {course,lapClock} from './circuits.js';
import {sectors,cores} from './world.js';
import {tools,vehicles,toolGrade,vehicleGrade,tracks,formatTime,digits,siteNames,milestones} from './shift.js';
import {TRACKS,RANKS,RANK_CAP,GRADES,CORE_REWARD,rate,capacity,rankCost,width,speed,efficiency,
  jetTime,jetRegen,handling,scanTime,beltSpeed,beltLength,hopper,droneRange} from '../../Campaign/rules.js';

export const icon=name=>'<img alt="" src="./assets/'+name+'.png">';
export const cutout=name=>'<img alt="" class="cutout" src="../assets/'+name+'.webp">';
const kits=['tool0','tool1','tool2','tool3','tool4','tool5','tool6','tool7','rover','glider','scout','hauler','combine','skimmer'];
const symbols=['brush','upgrade','pack','ride','jump','next','switch','radar','relay','run','home','eye'];
export {pct};
export const card=(act,body,cls='')=>`<button data-act="${act}" class="${cls}">${body}</button>`;
export const row=(act,image,label,cls='')=>card(act,icon(image)+label,cls);
export const cost=n=>icon('coin')+digits(n);
const label=(name,value)=>`<div class="metric"><b>${value}</b><span>${name}</span></div>`;
const note=text=>`<p class="footnote">${text}</p>`;
const bar=value=>`<span class="bar"><i style="width:${100*value}%"></i></span>`;
const on=enabled=>enabled?'On':'Off';
export function reward(g) {
  const [, ,type,id]=milestones[g];
  if(type==='tool'||type==='rig') return cutout(kits[type==='rig'?id+7:id]);
  if(type==='relay'||type==='belts'||type==='hopper'||type==='length'||type==='rollers')
    return cutout(type==='relay'?'beacon':type==='hopper'?'hopper':'belt');
  return icon(({jet:'jump',width:'brush',cargo:'pack',scan:'radar',drones:'hover',steer:'switch',
    boost:'run',droneRange:'eye',regen:'upgrade',reach:'brush'})[type]||'core');
}
function tuned(s,i,r=s.ranks) {
  const v=s.vehicle,t=s.tool,g=s.grade;
  switch(i) {
    case 0:return (2*width(g,r,t,v)).toFixed(3)+' m';
    case 1:return (efficiency(g,r,t,v)*100).toFixed(3)+'%';
    case 2:return digits(capacity(g,r,v));
    case 3:return speed(g,r,v).toFixed(3)+' m/s';
    case 4:return jetTime(g,r,v).toFixed(3)+' s';
    case 5:return (jetRegen(g,r)*100).toFixed(2)+'%/s';
    case 6:return (handling(g,r)*100).toFixed(2)+'%';
    case 7:return scanTime(g,r).toFixed(1)+' s';
    case 8:return beltLength(g,r).toFixed(2)+' m';
    case 9:return beltSpeed(g,r).toFixed(3)+' m/s';
    case 10:return digits(hopper(g,r));
    case 11:return droneRange(g,r).toFixed(3)+' m';
  }
}
function offer(s,i,limit) {
  const left=s.available,paid=s.purchased,max=Math.min(limit,left,i<0?RANKS-paid:RANK_CAP-s.ranks[i]);
  let price=0,q=0;
  while(q<max) {
    const p=rankCost(s.surface.total,paid+q);
    if(price+p>s.credits) break;
    price+=p;q++;
  }
  return {price,q};
}
export function workshop(s,amount,priority=0) {
  const next=Math.min(s.grade+1,GRADES),[title,desc]=milestones[next];
  const plan=quote(s,priority),goal=nextGoal(s);
  const allocation=plan.levels.map((n,i)=>n>s.ranks[i]?tracks[i][0]+' +'+(n-s.ranks[i]):'').filter(Boolean);
  const planTabs=plans.map(([name],i)=>'<button data-act="priority:'+i+'" class="'+(priority===i?'chosen':'')+
    '" aria-pressed="'+(priority===i)+'">'+name+'</button>').join('');
  const fitLabel='Fit '+plan.canFit+(plan.canFit===1?' rank':' ranks')+'  ·  '+digits(plan.cost)+' cr';
  const feedback=s.purchased===RANKS?'All ranks fitted.':s.autoFit?'Auto-fit spends credits evenly. Switch it off to save up for a plan.':
    s.available?'Deliver '+digits(s.price-s.credits)+' more dust for a rank.':'Sweep to earn ranks. Deliver cargo to pay for them.';
  const purchases=[1,8,RANKS].map(n=>card('amount:'+n,n===RANKS?'Max':'×'+n,n===amount?'chosen':'')).join('');
  const list=s.offered.map(({id,title,level,max,copy})=>{
    const {price,q}=offer(s,id,amount);
    const r=[...s.ranks];
    r[id]+=q;
    return card('buy:'+id,`<span class="symbol">${icon(symbols[id])}</span>
      <span class="entry"><strong>${title} <em>${level} / ${RANK_CAP}</em></strong>
      <small>${copy}</small>${bar(level/RANK_CAP)}
      <span class="tune-value">${tuned(s,id)}${q?' → '+tuned(s,id,r):''}</span></span>
      <span class="buy-value">${max?icon('check'):q?'+'+q:'—'}<b class="price ${!q?'short':''}">${max?'Max':cost(price||s.price)}</b></span>`,'offer tune');
  }).join('');
  return ['Workshop',cost(s.credits)+' credits',`
    <div class="next-plan">
      <div class="picture">${reward(next)}</div>
      <div class="entry"><em>${s.done?'Final grade':'Grade '+next+'  /  '+pct(100*s.progress)}</em><strong>${title}</strong>
        <small>${desc}</small>${bar(s.progress)}
        ${s.done?'':'<small class="until">'+digits(goal.remaining)+' dust to '+(goal.name||title)+'</small>'}</div>
      ${row('blueprints','book','Blueprints')}
    </div>
    <div class="workbar">
      <div><strong>${digits(s.available)} ready</strong><small>${digits(s.purchased)} / 2,304 fitted</small></div>
      <div class="switches">${purchases}</div>
      ${card('auto','Auto-fit  '+on(s.autoFit),s.autoFit?'chosen':'')}
    </div>
    <div class="fit-plan">
      <div class="priorities" role="group" aria-label="One-time tuning priority">${planTabs}</div>
      <div class="fit-quote"><div><strong>${plans[priority][1]}</strong>
        <small aria-live="polite">${allocation.join('  ·  ')||feedback}</small></div>
        ${plan.canFit?card('fit:'+plan.order,fitLabel,'gold'):''}
      </div>
    </div>
    <div class="offers tuning">${list}</div>
    ${note('Sweeping earns ranks. Deliveries pay for fitting them. Choose a track or preview a one-time plan. Auto-fit always balances your lowest levels. Flight and drone tuning apply once the gear unlocks.')}`];
}
export function blueprints(s,tab='') {
  const chapter=tab===''?Math.min(5,Math.floor(s.grade/12)):Number(tab);
  const tabs=Array.from({length:6},(_,i)=>card('chapter:'+i,(i*12+1)+'–'+(i+1)*12,i===chapter?'chosen':'')).join('');
  const group=milestones.slice(chapter*12+1,chapter*12+13).map(([title,description,type,id],i)=>{
    const g=chapter*12+1+i,done=s.grade>=g,active=g===s.grade+1;
    const body=`<span class="picture">${reward(g)}</span><span class="entry">
      <em>${String(g).padStart(2,'0')}  /  ${done?'Unlocked':active?'Next · '+pct(s.progress*100):'Blueprint'}</em>
      <strong>${title}</strong><small>${description}</small></span>`;
    const cls='offer package'+(active?' equipped':'')+(done?' acquired':'');
    if(done&&(type==='tool'||type==='rig')) return card('gear:'+(type==='tool'?id:7+id),body+icon('next'),cls);
    return `<div class="${cls}">${body}${done?icon('check'):''}</div>`;
  }).join('');
  return ['Blueprints','Grade '+s.grade+' / 72',`<div class="switches pages">${tabs}</div><div class="offers plans">${group}</div>
    ${note('New equipment unlocks automatically as you uncover glass. Choose a tool or vehicle in the garage. Remote shipping becomes available at 97% restoration.')}`];
}
const visor=i=>`<span aria-hidden="true" class="visor" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*50}%"></span>`;
export function paintShop(s,prefs) {
  const active=worn(s,prefs.paint);
  const list=finishes.map((f,i)=>{
    const open=owned(s,i),value=progress(s,i);
    const count=f.count>1?digits(Math.min(f.count,value))+' / '+digits(f.count):'';
    const status=i===active?'Equipped':open?'Apply':count||'Locked';
    return card('finish:'+i,`${visor(i)}
      <span class="entry"><strong>${f.name}</strong><small>${f.label}</small>
        <b>${status}</b></span>`, 'paint-card '+(i===active?'equipped':open?'unlocked':'locked'));
  }).join('');
  return ['Paint shop',earned(s)+' / '+finishes.length+' unlocked',`
    <div class="paint-grid">${list}</div>
    ${note('One finish covers your suit, hand tools and vehicles. Swapping finishes is free. Your crew shares the unlocks and each pilot chooses their own colors.')}`];
}
export function garage(s,prefs) {
  const selected=worn(s,prefs.paint);
  const entries=kits.map((img,i)=>{
    const v=i<8?0:i-7,t=i<8?i:0,g=v?vehicleGrade[v]:toolGrade[t];
    return {v,t,g,name:v?vehicles[v]:tools[t],i,img};
  }).sort((a,b)=>a.g-b.g);
  const list=entries.map(({v,t,g,name,i,img})=>{
    const use=i===s.slot,owned=s.grade>=g;
    const r=width(s.grade,s.ranks,t,v);
    const description=i===0?'A light brush for precise first passes.':milestones[g][1];
    return card(owned?'gear:'+i:'locked:'+g,`
      <span class="picture">${cutout(img)}</span>
      <span class="entry"><em>${use?'Equipped':owned?'Ready':'Grade '+g}</em><strong>${name}</strong>
        <small>${description}</small><b>${(r*2).toFixed(1)} m span${v?'  ·  '+digits(capacity(s.grade,s.ranks,v))+' cargo':''}</b></span>
      ${icon(use?'check':owned?'next':'book')}`,'offer kit '+(use?'equipped':owned?'':'locked'));
  }).join('');
  return ['Garage',s.roster.length+' / 14 ready',`
      <button data-act="paint" class="paint-link">${visor(selected)}<span>Paint shop<small>${finishes[selected].name}  ·  ${earned(s)} / ${finishes.length} unlocked</small></span>${icon('next')}</button>
      <div class="offers inventory">${list}</div>
    ${note('Choose a hand tool to leave a vehicle. Wheels steer into turns. Manta and Aurora can strafe and lift off. Unload before changing to a smaller tank.')}`];
}
export function construction(s) {
  const {dest,max,count,belt,relay,target}=s.buildPlan;
  const item=(id,art,title,detail,reason)=>card('place:'+id,`<span class="picture">${cutout(art)}</span>
    <span class="entry"><em>${count[id]} ready</em><strong>${title}</strong><small>${detail}</small>
      <b>${reason||'Build here'}</b></span>${icon(reason?'next':'check')}`,'offer kit '+(reason?'locked':'equipped'));
  return ['Build','Field engineering',`
    <div class="metrics">
      ${label('Nearest connection',target)}${label('Distance',dest.distance.toFixed(1)+' m')}
      ${label('Max link',Math.floor(max)+' m')}${label('In transit',digits(s.freight))}
    </div>
    <div class="offers inventory">${item('belt','belt','Conveyor','Send dust to the closest station or chain it through an existing line.',belt)}
      ${item('relay','beacon','Field relay','Install a permanent launch point for deliveries and shuttles.',relay)}
    </div>
    <div class="logistics">
      <span class="picture">${cutout('hopper')}</span>
      <p>Aim at clear ground, at least 10 m from a station. Stand by the hopper and use the handoff control. Each line holds ${digits(hopper(s.grade,s.ranks))} dust and moves loads at ${beltSpeed(s.grade,s.ranks).toFixed(1)} m/s. The relay pays on arrival.</p>
    </div>
    ${note(s.lines.length+' conveyor lines  ·  '+s.depots.length+' relays  ·  You earn more kits through blueprints.')}`];
}
export function chart(s,tab,prefs,shortcut='') {
  const face=tab===''?s.face:Number(tab);
  const tabs=sectors.map((n,i)=>card('region:'+i,`<span>${n}</span><b>${pct(100*(1-s.surface.left[i]/s.surface.counts[i]))}</b>`,i===face?'chosen':'')).join('');
  const list=Array.from({length:12},(_,i)=>{
    const k=face*12+i,p=100*(1-s.surface.plotLeft[k]/s.surface.plots[k]);
    return card('travel:'+k,`<span class="stop">${String(k+1).padStart(2,'0')}</span>
      <span class="entry"><strong>${siteNames[k]}</strong><small>${k===s.plot?'Here  ·  ':''}${pct(p)} clean</small>${bar(p*.01)}</span>
      <span class="marker ${s.found[k]?'claimed':''}">${icon(s.found[k]?'check':'core')}</span>`,k===s.plot?'equipped':'');
  }).join('');
  const dock=s.load?row('home','home','Return with cargo','gold'):s.bookmark?row('travel:-1','home','Last strip','gold'):'';
  const route=course(face),marked=s.circuit?.route===route,best=prefs?.circuits?.[face];
  const activity=card('circuit:'+face,`<span class="entry"><strong>${marked?'End':'Mark'} ${route.name}</strong>
    <small>${route.length} m  ·  ${best?'Best '+lapClock(best,true):'12 gates'}</small></span>`+(shortcut||icon('run')),'survey'+(marked?' equipped':''));
  return ['Travel map',pct(s.surface.percent)+' restored',`
    <div class="zones">${tabs}</div>
    <div class="chart"><figure><canvas id="globe" width="368" height="368" aria-label="Clean glass in blue, dust in rose and cores in gold"></canvas>
      <figcaption>${digits(s.surface.left[face])} dust left</figcaption>${activity}${dock}</figure>
      <div class="sites">${list}</div></div>
    ${note(s.load?'Empty the tank at a relay or conveyor before travelling.':'Choose a worksite to land beside fresh dust. Each gold core earns '+digits(CORE_REWARD)+' credits.')}`];
}
export function settings(p) {
  const item=(k,label,v)=>card('pref:'+k,'<span>'+label+'</span><b>'+v+'</b>');
  return ['Settings','Flight deck',`<div class="list prefs">
    ${item('music','Music',on(p.music))}${item('sound','Sound effects',on(p.sound))}
    ${item('sensitivity','Look sensitivity',Math.round(p.sensitivity*100)+'%')}${item('invert','Invert vertical look',on(p.invert))}
    ${item('sprint','Keyboard sprint',p.sprint?'Toggle':'Hold')}${item('motion','Camera motion',on(p.motion))}
    ${item('scale','Render quality',{low:'Low',auto:'Auto',high:'High'}[p.scale])}${item('frameCap','Frame limit',p.frameCap||'Display')}
    ${item('fps','Frame meter',on(p.fps))}${item('contrast','High contrast HUD',on(p.contrast))}
    ${item('deadzone','Stick dead zone',Math.round(p.deadzone*100)+'%')}${item('curve','Look response',p.curve)}
    ${item('rumble','Controller vibration',on(p.rumble))}${item('touch','Touch buttons',p.touch==='on'?'Always':'Auto')}
    ${item('mirror','Move pad',p.mirror?'Right':'Left')}${item('fixed','Pad position',p.fixed?'Fixed':'Floating')}
    ${document.fullscreenEnabled?row('fullscreen','eye',document.fullscreenElement?'Exit full screen':'Full screen'):''}
  </div>${note('Select a setting to change it. Auto quality adapts the resolution to frame time.')}`];
}
export function files(s,available) {
  return ['Campaign saves','On this device',`
    <div class="metrics">${label('Restored',pct(s.surface.percent))}${label('Time',formatTime(s.elapsed))}${label('Grade',s.grade+' / 72')}</div>
    <div class="list">${row('export','save','Export campaign','gold')}${row('import','pack','Import campaign')}</div>
    ${note('Your .sunskim file includes the moon, equipment, cargo and conveyor network. Use it in the browser or any portable edition. The Unreal edition has its own save format.')}
    ${note(available?'Progress saves automatically here. Keep an exported copy before removing the app or clearing site data.':'Storage unavailable. Export your campaign before leaving.')}`];
}
export function confirmLoad(d) {
  return ['Import campaign?','Replace current progress',`<p>This will replace your local campaign with the imported save. Export your current run first if you want to keep it.</p>
    <div class="metrics">${label('Restored',pct(100*d.cleaned/d.total))}${label('Time',formatTime(d.elapsed))}${label('Grade',d.grade+' / 72')}</div>
    <div class="list">${row('back','back','Keep current progress','gold')}${row('accept','pack','Replace and play','warn')}</div>`];
}
