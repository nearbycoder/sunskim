import {schedule} from './shift-plan.js';
import {sweepMap} from './sweep-map.js';
import {pct} from '../src/progress.js';
import {regions,tracks,equipment} from '../../Campaign/catalog.js';
import {finishes} from '../../Campaign/paint.js';
import circuits from '../../Campaign/circuits.json';
import {GRADES,PER_GRADE,RANK_CAP,RANKS,threshold,capacity} from '../../Campaign/rules.js';
import {art,blueprints,kitsAt,findBlueprints,plans,tuning,value,benefit,goals,balances,nextPass,route,worksites,
  digits,pad,totalOf} from './plan.js';

const $=id=>document.getElementById(id);
const set=(id,text)=>{$(id).textContent=text;};
const node=(tag,copy)=>{
  const item=document.createElement(tag);
  if(copy!==undefined) item.textContent=copy;
  return item;
};
const option=(key,text)=>new Option(text,String(key));
function facts(id,list) {
  $(id).replaceChildren(...list.map(([key,val])=>{
    const row=node('div');
    row.append(node('dt',key),node('dd',val));
    return row;
  }));
}
const jump=g=>{display(g);$('blueprint').scrollIntoView({block:'nearest'});};
const fmt=(left,initial)=>pct(100*(initial-left)/initial);
const slotOf=s=>s.vehicle?s.vehicle+7:s.tool;
let grade=7,save=null,suggested=null;
let kits=[],kit,accounts=[];
const artKeys=[...new Set([...art,...blueprints.map(b=>b.img)])];
// Request the same finite set of pictures for every visitor. Switching to a
// saved grade shows an existing picture without a per-save network request.
function gallery(parent,names) {
  const images=new Map();
  for(const name of names) {
    const img=node('img');
    img.alt='';
    const dir=['pack','drone','array','boots'].includes(name)?'.':'../assets';
    img.src=`${dir}/${name}.webp`;
    img.hidden=true;
    $(parent).append(img);
    images.set(name,img);
  }
  return key=>{for(const [name,img] of images) img.hidden=key!==name;};
}
const spotlight=gallery('cutouts',artKeys),previewKit=gallery('kit-art',art);

const advice={
  0:'Walk through fresh dust with the Whisk. At the relay, send your first load and spend the credits on brush span or cargo.',
  1:'Equip it in the garage and try sweeping around a crater. Let the outside bristles overlap the last strip of blue glass.',
  2:'Keep the broom low over the dust. Use short bursts to clear rocks, then land on the next strip.',
  3:'Look for a stretch far from a depot. Set a relay there, then extend your next belt toward fresh dust.',
  4:'Stand just off the glass and point across the dusty edge. The discs reach farther than the Split broom.',
  6:'Place your first hopper near a relay. Build away from it, linking the next inlet to the last one.',
  7:'Open the garage and take the first rover out. Keep moving as you steer and line up long, shallow turns.',
  9:'Sweep across a wide patch on foot. Bring the comb close enough to leave a solid trail of blue.',
  11:'Pass an isolated patch with the brush on. Firefly picks up loose dust inside its search radius.',
  13:'Face a dusty strip beyond an outcrop. Walk along its edge while the vacuum follows your aim.',
  15:'Use the trike to scout between deposits. Brake before turning into the next strip.',
  23:'Aim ahead of your feet to pull a distant band of dust toward the fans.',
  26:'Slide sideways to line up a new pass without turning. Climb past a ridge, then descend to sweep.',
  32:'Look along the edge of a crater. A beam reaches the far slope while you keep your footing.',
  36:'Take the long route without stopping. Deliver before swapping back to a tool with a smaller tank.',
  46:'Switch to the higher camera and make parallel passes. Keep the outer disc just over the last strip.',
  51:'Use the jet boots for a higher view and point the array at the last islands of dust.',
  60:'Strafe across a ridge to keep the rotors lined up. Descend over the far side to pick up the next band.',
  71:'Scan a sector with just a little dust left. At 97% restored, you can send a load from anywhere for 80% of its value.',
  72:'At 99% the orbital array finishes the surface. Check your core collection, complete your tuning or beat a survey lap.'
};
const hints={
  relay:'Choose ground near a fresh worksite. Keep a clear line from the station to your next hopper.',
  belts:'Build outward from a relay or an existing inlet. Drop off a load, then keep working while it travels.',
  length:'Start a line on a distant strip and aim for an open path back to the nearest inlet.',
  rollers:'Try a longer chain of conveyors. You receive the credits when the load reaches the relay.',
  hopper:'Fill the hopper, then start your next pass. Each shipment keeps moving while you sweep.',
  cargo:'Use the extra room for a longer loop. Come back along the other edge of your last pass.',
  width:'Space your passes a little farther apart. A narrow overlap keeps the glass clear between rows.',
  steer:'Try a tight turn between two rows and brake before a hopper to hand off your load.',
  jet:'Hold jump to cross a ridge. Land when the gauge runs low, then launch again from fresh ground.',
  regen:'Use short hops to cross a rough patch, landing between them to recharge.',
  boost:'Boost on the way back to a relay. Slow down when you reach the next patch of dust.',
  drones:'Watch the edges of a pass. The drones work while you sweep and share your filter and cargo space.',
  scan:'Scan before leaving a worksite. Follow the marker toward any remaining dust or an unclaimed core.',
  droneRange:'Fly low alongside scattered patches and let the drones search to either side.',
  reach:'Stand on clean glass and aim at the unbroken band of dust ahead.'
};

function display(target) {
  grade=target;
  const b=blueprints[grade],next=blueprints[grade+1];
  set('name',b.name);
  $('name').classList.toggle('long',b.name.length>=15);
  set('kind',`Grade ${pad(grade)}  ·  ${b.type}`);
  set('copy',b.copy);
  set('tip',advice[grade]||hints[b.kind]||'');
  spotlight(b.img);
  const unlock=threshold(1e8,grade)/1e6;
  facts('perks',[
    ['Unlock at',grade?Number(unlock.toFixed(2))+'%':'Start'],
    ['Ranks earned',digits(grade*PER_GRADE)],
    ['Gear unlocked',kitsAt(grade).length+' / 14']
  ]);
  set('number',pad(grade));
  $('grade').value=grade;
  $('grade').style.setProperty('--percent',grade/GRADES*100+'%');
  $('grade').setAttribute('aria-valuetext',`Grade ${grade}, ${b.name}`);
  $('back').disabled=!grade;
  $('forward').disabled=!next;
  $('forward').querySelector('small').textContent=next?'Up next':'Final grade';
  set('up-next',next?.name||'Complete');
  for(const btn of document.querySelectorAll('[data-grade]')) {
    btn.setAttribute('aria-pressed',Number(btn.dataset.grade)===grade);
  }
  kits=kitsAt(grade);
  kit=save?.grade===grade?kits.find(k=>k.slot===slotOf(save)):kits.at(-1);
  $('kit').replaceChildren(...kits.map(k=>option(k.slot,k.name)));
  $('kit').value=kit.slot;
  accounts=save?.grade===grade?balances(save):[];
  $('accounts').hidden=accounts.length<2;
  $('funding').replaceChildren(...accounts.map(({state,name},i)=>option(i,name+' · '+digits(state.credits))));
  if(save) {
    const home=save.grade===grade;
    $('resume').hidden=home&&grade===GRADES;
    set('resume',home?'See next grade →':`Back to grade ${pad(save.grade)}`);
  }
  renderPlan();
}
$('back').onclick=()=>display(Math.max(0,grade-1));
$('forward').onclick=()=>display(Math.min(GRADES,grade+1));
$('grade').oninput=e=>display(e.target.valueAsNumber);
for(const btn of document.querySelectorAll('[data-grade]')) btn.onclick=()=>display(Number(btn.dataset.grade));
$('resume').onclick=()=>jump(grade===save.grade?Math.min(GRADES,grade+1):save.grade);

$('strategy').replaceChildren(...plans.map(([name],i)=>option(i,name)));
$('strategy').onchange=()=>renderPlan();
$('funding').onchange=()=>renderPlan();
$('kit').onchange=()=>{
  kit=kits.find(k=>k.slot===Number($('kit').value));
  renderPlan();
};
const rows=tracks.map(([name,copy])=>{
  const detail=node('details'),summary=node('summary'),head=node('div'),bar=node('div');
  const stat=node('strong'),count=node('span'),more=node('p'),fill=node('i');
  head.append(node('b',name),count);
  bar.className='level';bar.append(fill);
  summary.append(head,bar,stat);
  detail.append(summary,node('p',copy),more);
  $('tracks').append(detail);
  return {stat,count,fill,more};
});
function renderPass(state,levels) {
  const total=save?.total??SUNSKIM_SURFACE_TOTAL;
  const start={grade,total,cleaned:threshold(total,grade),load:0};
  const pass=nextPass(state||start,levels,kit);
  $('pass').hidden=!pass;
  if(!pass) {
    for(const k of ['destination','pace','rank-goal','pace-note']) set(k,'');
    return;
  }
  const {seconds,stops,rank,untilRank,remaining,name,unload}=pass;
  const time=seconds<60?seconds+' s':Math.floor(seconds/60)+'m '+pad(seconds%60)+'s';
  set('destination',digits(remaining)+' dust to '+name);
  facts('pace',[['Sweep time',time],['Drop-offs',stops]]);
  set('rank-goal',digits(untilRank)+' dust to earn rank '+digits(rank)+'.');
  const condition=unload?'Empty your tank before switching. ':'';
  set('pace-note',condition+'Estimate for a steady sweep over fresh dust. Allow extra time for travel and unloading.');
}
function renderPlan() {
  const focus=Number($('strategy').value);
  const selected=Number($('funding').value);
  const state=accounts[selected]?.state;
  const {live,initial,levels,paid,earned,price,canFit,cost}=tuning(grade,focus,state);
  let note='';
  if(accounts.length>1) {
    note=selected?'Delivery adds '+digits(state.credits-save.credits)+' credits.':'Compare your credits before and after delivery.';
    if(selected&&state.locker) note+=' Send the locker cargo separately at a relay.';
    if(selected&&save.autoFit) note+=' For a custom plan, switch off Auto-fit before delivery.';
    if(save.transit) note+=' Pending conveyor payments excluded.';
  }
  set('settlement',note);
  const count=totalOf(levels);
  const show=count!==RANKS&&(!live||canFit>0);
  $('strategy').disabled=!show||!count;
  previewKit(kit.img);
  facts('spec',benefit(grade,levels,kit));
  renderPass(state,levels);
  set('tuning-grade',`Grade ${pad(grade)}  ·  ${live?'Your save':'Preview'}`);
  set('plan-total',`${digits(count)} / ${digits(RANKS)} ranks`);
  const fleet=equipment[grade];
  const line=`${fleet.belts} conveyor${fleet.belts===1?'':'s'} · ${fleet.relay} field relay${fleet.relay===1?'':'s'} · ${fleet.drones} drone${fleet.drones===1?'':'s'}`;
  set('recommend',show&&count?plans[focus][1]:line);
  let label='Preview with all ranks fitted at the start of this grade. Change equipment or priority to compare builds.';
  if(!count&&!live) label='Starting equipment. Sweep fresh dust, then deliver your first tank to pay for tuning.';
  if(!live&&count===RANKS) label='All tracks are fully tuned. Compare equipment using the finished fleet.';
  if(live) {
    if(canFit) label=`You can fit ${digits(canFit)} of ${digits(earned-paid)} available ranks for ${digits(cost)} credits. The numbers below include those suggested purchases.`;
    else if(paid===RANKS) label='Every track is fully tuned. Switch equipment to compare the finished fleet.';
    else if(earned===paid) label=`All earned ranks fitted. Keep sweeping to unlock the next one. It costs ${digits(price)} credits.`;
    else label=`${digits(earned-paid)} ranks available. Deliver ${digits(price-state.credits)} more dust at full value to buy the next one.`;
    if(grade===GRADES&&state.load>capacity(grade,levels,kit.vehicle)) label+=' Deliver cargo before switching to this tank.';
  }
  set('estimate',label);
  for(const [i,row] of rows.entries()) {
    const fitted=levels[i],delta=live?fitted-initial[i]:0;
    row.stat.textContent=value(i,grade,levels,kit);
    row.count.textContent=delta?`${initial[i]} + ${delta}`:`${fitted} / ${RANK_CAP}`;
    row.fill.style.width=100*fitted/RANK_CAP+'%';
    const next=levels.slice();
    next[i]++;
    const current=delta?`Saved value ${value(i,grade,initial,kit)}. `:'';
    let note=fitted===RANK_CAP?'Maximum rank.':`Next rank → ${value(i,grade,next,kit)}`;
    if(i===0&&save?.edition==='Windows Unreal') note+=' · The Unreal workshop shows the radius, half the span.';
    if(i===11&&!fleet.drones) note+=' · First drone at grade 11.';
    if(i===4||i===5) {
      if(grade<2) note+=' · Jet boots at grade 2.';
      if(kit.vehicle&&kit.vehicle!==2&&kit.vehicle!==6) note+=' · Flight is available on foot, in Manta or in Aurora.';
    }
    row.more.textContent=current+note;
  }
}

// Keep the selection next to the chart on small screens. Only one copy
// announces the current worksite to screen readers.
const narrow=matchMedia('(max-width:880px)');
function placeDetails() {
  const anchor=narrow.matches?$('chart'):$('site-key').parentElement;
  anchor.after($('selected-site'));
}
narrow.addEventListener('change',placeDetails);
placeDetails();
let chooseSite;
const chart=sweepMap($('chart'),i=>chooseSite(i));
$('sector').replaceChildren(...regions.map((r,i)=>option(i,r)));
$('sector').onchange=e=>survey(Number(e.target.value));
$('locate').onclick=()=>survey(suggested.sector);
function survey(index) {
  $('sector').value=index;
  const sites=worksites(save,index),pick=suggested?.sector===index?suggested:null;
  const paint=finishes.find(p=>p.goal==='Sector'&&p.sector===index);
  const found=sites.filter(a=>a.found).length;
  $('swatch').style.background=`linear-gradient(112deg,#${paint.panels[0]} 48%,#${paint.panels[1]} 48% 69%,#${paint.panels[2]} 69% 82%,#${paint.panels[3]} 82%)`;
  set('paint',paint.name);
  set('reward',found>=paint.count?'Paint unlocked':`Find ${paint.count-found} ${found?'more ':''}core${paint.count-found===1?'':'s'} here to unlock`);
  set('circuit',`For a timed lap, mark ${circuits[index].name} on your map and pass through all 12 gates.`);
  $('locate').hidden=!suggested||!!pick;
  set('advice',!save?'Read a save to see which strips still need sweeping and which cores you missed.':
    pick?`Try ${pick.name} next. ${pick.left?digits(pick.left)+' dust left.':'The glass is clear.'} ${pick.found?'Core collected.':'The sun core is still here.'}`:
    suggested?`Next stop · ${regions[suggested.sector]}, ${suggested.name}.`:'All 72 worksites restored and every core recovered.');
  const left=totalOf(sites.map(site=>site.left||0));
  set('site-key',save?`${digits(left)} dust left  ·  ${found} of 12 cores found`:'12 worksites  ·  One sun core at each');
  const mapped=!!save?.chart;
  $('map-open').hidden=!!save;
  $('survey-body').classList.toggle('mapped',mapped);
  $('survey').classList.toggle('has-choice',mapped&&!!suggested);
  $('selected-site').hidden=$('see-map').hidden=!mapped;
  set('map-link',mapped?'See sweep map':'');
  chart.show(save,index,sites);
  chooseSite=()=>{
    for(const key of ['site-number','site-name','site-dust']) set(key,'');
  };
  $('sites').replaceChildren(...sites.map((site,i)=>{
    const item=node('li'),body=mapped?node('button'):item;
    if(mapped) {
      item.append(body);
      body.type='button';
      body.onclick=()=>chooseSite(i);
    } else if(site.index===pick?.index) item.className='picked';
    const detail=save?fmt(site.left,site.initial)+' clear':'Site '+pad(site.index+1);
    body.append(node('small',(mapped?pad(site.index+1)+' · ':'')+detail),node('strong',site.name));
    if(save) {
      const status=node('span',site.found?'◆ Found':'◇ Core here');
      if(!site.found) status.className='missing';
      body.append(status);
    }
    return item;
  }));
  if(mapped) {
    const labels=Array.from($('sites').querySelectorAll('button'));
    chooseSite=i=>{
      const selected=sites[i];
      const isPick=selected.index===suggested?.index;
      $('locate').hidden=!suggested||isPick;
      labels.forEach((b,k)=>{
        b.setAttribute('aria-pressed',String(i===k));
        b.parentElement.classList.toggle('picked',i===k);
      });
      chart.select(i);
      set('site-number',(isPick?'Suggested stop':'Worksite')+' '+pad(selected.index+1)+'  ·  '+regions[index]);
      set('site-name',selected.name);
      set('site-dust',(selected.left?digits(selected.left)+' dust left':'Glass fully restored')+
        '  ·  '+(selected.found?'Core collected':'Core available'));
    };
    set('advice','Choose a worksite by number or name, then find it on the travel map in the game.');
    const active=pick||sites.reduce((best,site)=>site.left>best.left||site.left===best.left&&!site.found&&best.found?site:best);
    chooseSite(active.index%12);
  } else chooseSite();
}

function modal(id) {
  const dialog=$(id);
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog) return;
    const box=dialog.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) dialog.close();
  });
  return dialog;
}
const library=modal('library'),importer=modal('import');
function search() {
  const matches=findBlueprints($('search').value);
  set('count',matches.length?matches.length+' '+(matches.length===1?'result':'results'):'No match. Try a number from 0 to 72 or a word like “belt”.');
  $('library-items').replaceChildren(...matches.map(b=>{
    const bttn=node('button'),info=node('span');
    bttn.append(node('b',pad(b.grade)),info);
    info.append(node('strong',b.name),node('small',b.copy));
    if(b.grade===grade) bttn.setAttribute('aria-current','true');
    bttn.onclick=()=>{library.close();jump(b.grade);};
    return bttn;
  }));
  $('library-items').scrollTop=0;
}
$('search').oninput=search;
$('search').onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing) $('library-items').firstElementChild?.click();
};
$('browse').onclick=()=>{
  $('search').value='';
  search();
  library.showModal();
  $('search').focus();
};

// Planning is independent of the blueprint preview. Opening a result leaves
// the original start point in place so the player can compare several stops.
const routes=SUNSKIM_ROUTES;
const origin=$('plan-origin'),durations=Array.from($('plan-time').querySelectorAll('button'));
let minutes=30;
function startPoint() {
  const choices=blueprints.map(b=>option(b.grade,b.grade?'Grade '+pad(b.grade)+' · '+b.name:'First shift'));
  if(save) choices.unshift(option('save','Your save · Grade '+pad(save.grade)));
  origin.replaceChildren(...choices);
  origin.value=save?'save':String(hasGrade?start:0);
  $('plan-file').querySelector('span').textContent=save?'Change save':'Plan from a save';
  showPlan();
}
function showPlan() {
  const native=save?.edition==='Windows Unreal',series=native?routes.unreal:routes.web;
  const total=save?.total??SUNSKIM_SURFACE_TOTAL,g=origin.value==='save'?save.grade:Number(origin.value);
  const point=origin.value==='save'?save:{total,grade:g,cleaned:threshold(total,g)};
  const stops=schedule(point,minutes,series);
  const last=stops.at(-1),count=stops.filter(stop=>stop.grade!==null).length;
  const from=origin.value==='save'?'Your save':g?'Grade '+pad(g):'First shift';
  const finished=point.grade===GRADES;
  const duration=minutes===60?'1 hour':minutes+' min';
  set('plan-summary',from+' · '+(finished?'Restored':duration+' · '+count+(count===1?' blueprint':' blueprints')));
  $('plan-survey').hidden=!finished;
  $('plan-time').hidden=finished;
  set('pace-source',finished?'Choose an earlier grade to plan another shift.':
    'Based on '+series.length+' simulated '+(native?'Unreal':'browser')+
    ' campaigns, including deliveries. Your route and equipment affect timing.');
  let result;
  if(finished) {
    const missing=origin.value==='save'?save.found.length-totalOf(save.found):0;
    const unfitted=origin.value==='save'?RANKS-totalOf(save.ranks):0;
    result=missing?'Vesper restored. Find '+(missing===1?'the last sun core.':digits(missing)+' more sun cores.'):
      unfitted?'Vesper restored. Fit '+(unfitted===1?'the last rank.':digits(unfitted)+' remaining ranks.'):
      'Vesper restored. Try a survey lap in each sector.';
  }
  else if(last) {
    const goal=last.grade===null?'remote delivery':last.grade===GRADES?'restore Vesper':blueprints[last.grade].name;
    result=digits(last.dust)+' dust to '+goal+' · '+last.ranks+(last.ranks===1?' new rank':' new ranks');
  } else result='Try more time to reach the next blueprint.';
  set('plan-result',result);
  $('plan-stops').replaceChildren(...stops.map(stop=>{
    const item=node('li'),b=stop.grade===null?null:blueprints[stop.grade];
    const row=node(b?'button':'div'),desc=node('span');
    const time=stop.seconds<60?'<1 min':Math.round(stop.seconds/60)+' min';
    row.className='shift-stop';
    desc.append(node('strong',b?b.name:'Remote delivery'),node('small',b?b.copy:'Ship your tank from anywhere for 80% of its value.'));
    row.append(node('b',time),desc,node('em',b?'Grade '+pad(b.grade):'97%'));
    if(b) {
      row.type='button';
      row.dataset.stop=b.grade;
      row.onclick=()=>{
        display(b.grade);
        $('grade').focus({preventScroll:true});
        $('blueprint').scrollIntoView({block:'start'});
      };
    }
    item.append(row);
    return item;
  }));
}
origin.onchange=()=>{
  display(origin.value==='save'?save.grade:Number(origin.value));
  showPlan();
};
for(const button of durations) button.onclick=()=>{
  minutes=Number(button.value);
  for(const b of durations) b.setAttribute('aria-pressed',b===button);
  showPlan();
};

function preview(s) {
  save=s;
  startPoint();
  suggested=s?route(s):null;
  $('shift').hidden=$('clear').hidden=!s;
  $('open').querySelector('span').textContent=s?'Change save':'Read a save';
  $('strategy').value='0';
  if(s) {
    const {next,remaining,direct,needed}=goals(s);
    set('edition',`${s.edition}  ·  Read only`);
    set('current',`Grade ${pad(s.grade)} · ${fmt(s.total-s.cleaned,s.total)} clear`);
    facts('figures',[['Credits',digits(s.credits)],['Cores',totalOf(s.found)+' / 72'],
      ['Belts',s.lines],['Relays',s.relays]]);
    set('goal',next===null?'Vesper restored':`${digits(remaining)} dust to ${blueprints[next].name}`);
    const send=direct?'Remote delivery unlocked at 80% value.':`${digits(needed)} dust until remote delivery at 97%.`;
    const locker=s.locker?` · ${digits(s.locker)} in the crew locker at the relay`:'';
    set('shipment',`${digits(s.load)} carried${locker} · ${digits(s.transit)} in transit. ${send}`);
  } else {
    for(const k of ['shipment','figures','current','goal','edition','resume']) set(k,'');
  }
  display(s?.grade??start);
  survey(suggested?.sector??0);
}
let opener;
$('open').onclick=$('map-open').onclick=$('plan-file').onclick=e=>{
  opener=e.currentTarget;
  importer.showModal();
};
$('choose').onclick=()=>$('file').click();
$('clear').onclick=()=>{
  preview(null);
  set('feedback','Save preview cleared.');
  $('open').focus();
};
$('file').onchange=async event=>{
  const file=event.target.files[0];
  if(!file) return;
  event.target.value='';
  importer.close();
  $('plan-file').disabled=$('map-open').disabled=$('open').disabled=$('clear').disabled=true;
  set('feedback','Reading this campaign on your device…');
  let worker,timeout,loaded=false;
  try {
    const result=await new Promise((resolve,reject)=>{
      worker=new Worker('./reader.js?v=212');
      timeout=setTimeout(()=>reject(Error('timeout')),30000);
      worker.onmessage=e=>resolve(e.data);
      worker.onerror=reject;
      worker.onmessageerror=reject;
      worker.postMessage(file);
    });
    if(result.error) set('feedback',result.error);
    else {
      preview(result.save);
      loaded=true;
      set('feedback',`Read grade ${save.grade} locally. ${suggested?'Suggested worksite · '+suggested.name+'.':''}`);
    }
  } catch {
    set('feedback','Unable to preview this file. Try again in a current browser.');
  } finally {
    clearTimeout(timeout);
    worker?.terminate();
    $('plan-file').disabled=$('map-open').disabled=$('open').disabled=$('clear').disabled=false;
    if(opener===$('plan-file')&&loaded) {
      $('plan').scrollIntoView({block:'start'});
      origin.focus({preventScroll:true});
    } else if(opener===$('map-open')&&loaded) {
      $('survey').scrollIntoView({block:'start'});
      $('sector').focus({preventScroll:true});
    } else $('open').focus();
  }
};
const requested=new URLSearchParams(location.search).get('grade');
const hasGrade=/^\d{1,2}$/.test(requested)&&Number(requested)<=GRADES;
const start=hasGrade?Number(requested):7;
preview(null);
$('interactive').hidden=false;
function openPlan() {
  if(location.hash!=='#plan') return;
  $('plan').open=true;
  $('plan').scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',openPlan);
openPlan();
