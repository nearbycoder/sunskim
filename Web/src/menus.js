import { axes, sectors, V, forward, cellAt, PI, cores, home } from './world.js';
import { tools, vehicles, digits, formatTime } from './shift.js';

export const $ = s=>document.querySelector(s);
export const $$ = s=>Array.from(document.querySelectorAll(s));
export const icon = name=>' <img alt="" src="./assets/'+name+'.png">';
const cutout = name=>'<img alt="" class="cutout" src="../assets/'+name+'.webp">';
const art = name=>['jets','tank','fins'].includes(name) ? icon({jets:'jump',tank:'pack',fins:'upgrade'}[name]):cutout(name);
export const pct=n=>n>=100?'100%':(Math.min(99.99,n)).toFixed(n>0&&n<1?2:1)+'%';
const cost=n=>icon('coin')+digits(n);
const card=(action,body,cls='')=>`<button data-act="${action}" class="${cls}">${body}</button>`;
const row=(action,image,label,cls='')=>card(action,icon(image)+label,cls);
export function key(value) {
  const face='ABXY'.includes(value)&&value.length===1;
  const pict={Menu:'xboxmenu',View:'xboxview'}[value];
  return `<kbd class="${face?'face '+value:pict?'pad-icon':value.includes('stick')?'stick-key':''}">${pict?icon(pict):value}</kbd>`;
}
export function hints(device,menu=false) {
  if (device==='touch') return '';
  const pad=device==='pad';
  return key(pad?'A':'Enter')+' Select '+key(pad?'D-pad':'↑ ↓')+' Navigate '+
    (menu?key(pad?'B':'Esc')+' Back':'');
}

const actions=['Move','Look','Sweep','Auto sweep','Sprint or boost','Jump or fly','Return to relay','Ship or collect','Remote shipment','Workshop','Garage','Change gear','Camera','Travel map','Scan','Pause'];
const controls={
  keys:['WASD','Mouse or arrow keys','Hold left click or Z','Right click or T','Hold Shift','Space','H','E','V','Q','R','Wheel or 1–4','C','M or Tab','F','Esc or P'],
  pad:['Left stick','Right stick','RT','LT','Left stick click','A','B','X','Right stick click','Y','D-pad down','LB / RB','D-pad right','View','D-pad up','Menu'],
  touch:['Drag the pad','Swipe open space','Tap the brush','Tap again to stop','Runner','Chevrons','House','Arrow','Rocket','Store','Vehicle','Two arrows','Eye','Globe','Radar','Pause']
};
export function panel(name,s,prefs,device,available,tab) {
  if (name==='help') {
    const use=tab||device;
    const tabs=Object.entries({keys:'Keyboard',pad:'Xbox',touch:'Touch'}).map(([k,v])=>card('scheme:'+k,v,use===k?'chosen':'')).join('');
    const list=actions.map((a,i)=>`<div><dt>${a}</dt><dd>${use==='pad'?key(controls[use][i]):controls[use][i]}</dd></div>`).join('');
    const extra={keys:'Click the moon to capture the mouse. Press Esc to release it. You can also drag to look or turn with the arrow keys.',
      touch:'Move on one side and swipe to look on the other. Try holding jump while you steer. Switch sides in Settings.',
      pad:'Press a button to connect a standard gamepad. Use the D-pad to move through menus, A to select and B to go back.'}[use];
    return ['How to play','Pilot handbook',`
      <p>Sweep pink dust to uncover solar glass. A full tank earns 220 credits at the relay. Buy the spin mop for 195, then upgrade your tank. Remote shipments pay 80%.</p>
      <div class="switches">${tabs}</div>
      <dl class="guide">${list}</dl>
      <p>${extra}</p>
      <p>Scan to find dust and sun cores. Each core earns 450 credits. Pick a sector on the map to jump to fresh ground. The orbital array clears the final 1%.</p>`];
  }
  if (name==='pause') {
    return ['Shift paused','Vesper  /  '+formatTime(s.elapsed),`
      <div class="list">
        ${row('resume','play','Resume shift','gold')}
        ${row('help','book','How to play')}
        ${row('settings','options','Settings')}
        ${row('save','save','Save shift')}
        ${row('title','home','Return to title')}
        ${row('reset','restart','Restart moon','warn')}
      </div><p class="footnote">${available?'Progress saves here automatically.':'Saving is unavailable. Keep this page open to retain progress.'}</p>`];
  }
  if (name==='reset') return ['Restart moon?','New shift',`
    <p>Restarting replaces the save in this browser. All restored panels, credits and equipment will be lost.</p>
    <div class="list">${row('back','back','Keep this shift','gold')}${row('restart','restart','Restart moon','warn')}</div>`];
  if (name==='settings') {
    const on=b=>b?'On':'Off';
    const item=(k,label,v)=>card('pref:'+k,'<span>'+label+'</span><b>'+v+'</b>');
    return ['Settings','Flight deck',`<div class="list prefs">
      ${item('music','Music',on(prefs.music))}
      ${item('sound','Sound effects',on(prefs.sound))}
      ${item('sensitivity','Look sensitivity',Math.round(prefs.sensitivity*100)+'%')}
      ${item('scale','Render quality',{low:'Low',auto:'Auto',high:'High'}[prefs.scale])}
      ${item('motion','Camera sway',on(prefs.motion))}
      ${item('touch','Touch buttons',prefs.touch==='on'?'Always':'Auto')}
      ${item('mirror','Move pad',prefs.mirror?'Right side':'Left side')}
      ${document.fullscreenEnabled?row('fullscreen','eye',document.fullscreenElement?'Exit full screen':'Full screen'):''}
    </div><p class="footnote">Select a setting to change it. Lower render quality can improve frame rate.</p>`];
  }
  if (name==='shop') {
    const offers=s.offers.map(o=>card('buy:'+o.key,`
      <span class="picture">${art(o.image)}</span><span class="entry"><strong>${o.title}</strong>
      <small>${o.max?'Fully equipped':o.copy}</small></span>
      <b class="price ${o.max?'owned':s.credits<o.cost?'short':''}">${o.max?icon('check'):cost(o.cost)}</b>`,'offer')).join('');
    return ['Workshop',cost(s.credits)+' available',`<div class="offers">${offers}${row('garage','ride','Open garage','switch-page')}</div>
      <p class="footnote">Purchases equip immediately. Change vehicles or hand tools in the garage.</p>`];
  }
  if (name==='garage') {
    const all=[...tools,...vehicles.slice(1)];
    const entries=all.map((n,i)=>{
      const owned=i<4?i<=s.gear.tools:i===4?s.gear.rover:s.gear.glider;
      const kit=i<4?'tool'+i:i===4?'rover':'glider';
      const use=i===s.slot;
      return card(owned?'gear:'+i:'shop',`<span class="picture">${cutout(kit)}</span>
        <span class="entry"><strong>${n}</strong><small>${use?'Equipped':owned?'Select to equip':'Visit the workshop'}</small></span>
        ${icon(use?'check':owned?'next':'shop')}`,'offer '+(use?'equipped':''));
    }).join('');
    return ['Garage','Gear and vehicles',`<div class="offers">${entries}</div><p class="footnote">The Bumble steers like a car. Hold jump to lift the Manta. Select any hand tool to go back on foot.</p>`];
  }
  if (name==='map') {
    const list=sectors.map((n,i)=>{
      const progress=100*(1-s.surface.left[i]/s.surface.counts[i]);
      return card('travel:'+i,`<span>${n}${i===s.face?'<small>You are here</small>':''}</span>
        <b>${pct(progress)}</b>`,i===s.face?'equipped':'');
    }).join('');
    return ['Travel map',pct(s.surface.percent)+' clean',`<div class="chart"><figure><canvas id="globe" width="480" height="480" aria-label="Vesper with clean glass in blue"></canvas>
      <figcaption>${digits(s.surface.remaining)} dust left</figcaption></figure>
      <div class="list">${list}</div></div><p class="footnote">Choose a sector to jump near fresh dust. Your cargo travels with you.</p>`];
  }
  if (name==='win') return ['Vesper restored','100% clean',`
    <img class="prize" src="../assets/emblem.png" alt="">
    <p>All six sectors are shining. The orbital array swept up the last specks of dust.</p>
    <div class="stats"><span>${formatTime(s.completedAt)}<small>Playing time</small></span>
      <span>${s.trips}<small>Shipments</small></span><span>${s.coreCount}/6<small>Sun cores</small></span></div>
    <div class="list">${row('resume','play','Keep exploring','gold')}
      <a class="button" href="https://github.com/nearbycoder/sunskim/releases/download/v1.0.0/Sunskim-Windows.zip">${icon('next')}Full game for Windows</a>
      ${row('title','home','Return to title')}</div>`];
  throw Error('Unknown menu');
}

export function globe(s,face) {
  const canvas=$('#globe');
  if (!canvas) return;
  const g=canvas.getContext('2d'), W=canvas.width, C=W/2, R=C-20;
  const image=g.createImageData(W,W), pixels=image.data;
  const n=axes[face].clone().addScaledVector(forward(axes[face]),-.12).normalize();
  const up=forward(axes[face]).projectOnPlane(n).normalize(), right=up.clone().cross(n);
  const d=V();
  for (let y=0;y<W;y++) for (let x=0;x<W;x++) {
    const a=(x-C)/R,b=(C-y)/R,q=1-a*a-b*b;
    if (q<0) continue;
    const h=Math.sqrt(q);
    d.copy(n).multiplyScalar(h).addScaledVector(right,a).addScaledVector(up,b);
    const i=cellAt(d),j=(x+W*y)*4;
    const light=Math.min(1.12,.32+h*.61+b*.29-a*.12+.09*Math.sin(i*3.4));
    const dust=s.surface.mask[i];
    const rim=(1-h)**3;
    pixels[j]=(dust?230:20)*light+rim*85;
    pixels[j+1]=(dust?181:138)*light+rim*135;
    pixels[j+2]=(dust?205:175)*light+rim*172;
    pixels[j+3]=255;
  }
  g.putImageData(image,0,0);
  function dot(v,r,c) {
    if (v.dot(n)<0) return;
    g.beginPath();g.arc(C+v.dot(right)*R,C-v.dot(up)*R,r,0,PI*2);g.fillStyle=c;g.fill();
    g.lineWidth=4;g.strokeStyle='#06172d';g.stroke();
  }
  dot(home,9,'#fff');
  cores.forEach((v,i)=>{if (!(s.found&(1<<i))) dot(v,10,'#ffc34b');});
  dot(s.up,12,'#6affd8');
}

export function menuItems() {
  const root=$('#shade').hidden?$('#title'):$('#panel');
  const items=Array.from(root.querySelectorAll('button:not(:disabled),a[href]')).filter(b=>b.getClientRects().length);
  return items.filter(b=>b.closest('#contents,#start-menu')).concat(items.filter(b=>!b.closest('#contents,#start-menu')));
}
export function focusItem(item) {
  item?.focus({preventScroll:true});
  item?.scrollIntoView({block:'nearest',inline:'nearest'});
}
export function navigate(dir) {
  const items=menuItems(), here=document.activeElement;
  if (!items.length) return;
  if (dir==='confirm') return (items.includes(here)?here:items[0]).click();
  if (!items.includes(here)) return focusItem(items[0]);
  const start=here.getBoundingClientRect();
  let next=null, cost=Infinity;
  const vertical=dir==='down'||dir==='up';
  for (const b of items) {
    if (b===here) continue;
    const r=b.getBoundingClientRect();
    const dx=(r.left+r.right-start.left-start.right)*.5;
    const dy=(r.top+r.bottom-start.top-start.bottom)*.5;
    const f=vertical?dy:dx,side=vertical?dx:dy;
    if ((dir==='down'||dir==='right'?f:-f)<5) continue;
    const score=Math.abs(f)+Math.abs(side)*2.5;
    if (score<cost) {cost=score;next=b;}
  }
  const fallback=['down','right'].includes(dir)?1:-1;
  focusItem(next||items[(items.indexOf(here)+items.length+fallback)%items.length]);
}
