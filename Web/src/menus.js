import { axes, sectors, V, forward, cellAt, PI, cores, plotCenter } from './world.js';
import {course} from './circuits.js';
import { digits,formatTime } from './shift.js';
import {card,row,icon,workshop,blueprints,garage,paintShop,construction,chart,settings,files,confirmLoad} from './panels.js';
export {pct} from './panels.js';

export const $ = s=>document.querySelector(s);
export const $$ = s=>Array.from(document.querySelectorAll(s));
export const rankCount=n=>digits(n)+(n===1?' rank':' ranks');
export function key(value) {
  const face=typeof value==='string'&&'ABXY'.includes(value)&&value.length===1;
  value=String(value||'');
  if(value.startsWith('D-pad ')&&value.length>6) {
    const direction={'up':'↑','down':'↓','left':'←','right':'→'}[value.slice(6)]||value.slice(6);
    return '<kbd class="cross"><span>✚</span>'+direction+'</kbd>';
  }
  const pict={Menu:'xboxmenu',View:'xboxview'}[value];
  return `<kbd class="${face?'face '+value:pict?'pad-icon':value.includes('stick')?'stick-key':''}">${pict?icon(pict):value}</kbd>`;
}
export function hints(device,menu=false) {
  if (device==='touch') {
    if(!menu) return '';
    return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 10a6 6 0 1 1 11-1M9 16V7a1.7 1.7 0 0 1 3.4 0v5l3.2-1 4.4 3v4l-2 4h-8l-5-6q-1-2 1-2Z"/></svg>Tap to select '+
      '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v18M6 9l6-6 6 6M6 15l6 6 6-6"/></svg>Swipe to scroll';
  }
  const pad=device==='pad';
  return key(pad?'A':'Enter')+' Select '+key(pad?'D-pad':'↑ ↓')+' Navigate '+
    (menu?key(pad?'B':'Esc')+' Back':'');
}

const actions=['Move','Look','Sweep','Auto sweep','Sprint or boost','Jump or fly','Return to relay','Ship or collect','Build line or relay','Remote shipment','Workshop','Garage','Change gear','Camera','Travel map','Scan','Pause'];
const controls={
  keys:['WASD','Mouse or arrow keys','Hold left click or Z','Right click or T','Hold Shift','Space','H','E','G','V','Q','R','Wheel, [ ] or 1–8','C','M or Tab','F','Esc or P'],
  pad:['Left stick','Right stick','RT','LT','Left stick click','A','B','X','D-pad left','Right stick click','Y','D-pad down','LB / RB','D-pad right','View','D-pad up','Menu'],
  touch:['Drag the pad','Swipe open space','Tap the brush','Tap again to stop','Runner','Chevrons','House','Arrow','Antenna','Rocket','Store','Vehicle','Two arrows','Eye','Globe','Radar','Pause']
};
export function panel(name,s,prefs,device,available,tab,ui={}) {
  const {amount=1,crew,prepared}=ui;
  if(name==='settings') return settings(prefs);
  if(name==='shop') return workshop(s,amount,ui.priority);
  if(name==='blueprints') return blueprints(s,tab);
  if(name==='map') return chart(s,tab,prefs,device==='touch'?'':key(device==='pad'?'Y':'T'));
  if(name==='garage') return garage(s,prefs);
  if(name==='paint') return paintShop(s,prefs);
  if(name==='build') return construction(s);
  if(name==='files') return files(s,available);
  if(name==='accept') return confirmLoad(prepared.d);
  if(name==='crew') return crew.panel();
  if (name==='help') {
    const use=tab||device;
    const tabs=Object.entries({keys:'Keyboard',pad:'Xbox',touch:'Touch'}).map(([k,v])=>card('scheme:'+k,v,use===k?'chosen':'')).join('');
    const list=actions.map((a,i)=>`<div><dt>${a}</dt><dd>${use==='pad'?key(controls[use][i]):controls[use][i]}</dd></div>`).join('');
    const extra={keys:'Click the moon to capture the mouse. Press Esc to release it. You can also drag to look or turn with the arrow keys.',
      touch:'Move on one side and swipe to look on the other. Try holding jump while you steer. Switch sides in Settings.',
      pad:'Press a button to connect a standard gamepad. Use the D-pad to move through menus, A to select and B to go back.'}[use];
    return ['How to play','Pilot handbook',`
      <p>Sweep the rose dust to uncover solar glass. Use the shuttle and hand over your first load at a relay, then return to your strip. New blueprints unlock as you clean. Spend delivery credits to tune the equipment.</p>
      <div class="switches">${tabs}</div>
      <dl class="guide">${list}</dl>
      <p>${extra}</p>
      <p>In the workshop, choose a plan to preview which ranks your credits can buy. Fit the plan once or pick individual tracks. Turn on Auto-fit for ongoing balanced upgrades.</p>
      <p>Scan for fresh dust and sun cores. Each core pays 12,500 credits. Find six cores in a sector to earn its paint in Garage → Paint shop. The map has 72 worksites. Unload before travelling.</p>
      <p>Mark a survey route under the globe. Cross 12 arches and return to the first one, on foot or in any vehicle. You can keep sweeping. Travel resets the lap. Personal bests stay on this device.</p>
      <p>Build a conveyor to the nearest station. Drop dust at the intake and follow the moving load. Credits arrive when it reaches a relay. Remote shipping opens at 97% and pays 80%. The orbital array clears the final 1%.</p>`];
  }
  if (name==='pause') {
    return [crew?.connected?'Crew active':'Shift paused','Vesper  /  '+formatTime(s.elapsed),`
      <div class="list">
        ${row('resume','play','Resume shift','gold')}
        ${row('help','book','How to play')}
        ${row('settings','options','Settings')}
        ${row('blueprints','upgrade','Blueprints')}
        ${!crew?.guest?row('save','save','Save shift')+(!crew?.connected?row('files','pack','Campaign saves'):''):''}
        ${crew?.supported?row('crew','globe','Play co-op'):''}
        ${crew?.connected?row('disconnect','home',crew.guest?'Leave crew':'Close crew'):row('title','home','Return to title')+row('reset','restart','Restart moon','warn')}
      </div><p class="footnote">${crew?.connected?'The crew keeps playing while menus are open. The host owns the save.':available?'Progress saves here automatically.':'Storage unavailable. Export a backup before leaving.'}</p>`];
  }
  if (name==='reset') return ['Restart moon?','New shift',`
    <p>Restarting replaces the save on this device. All restored panels, credits and equipment will be lost.</p>
    <div class="list">${row('back','back','Keep this shift','gold')}${row('restart','restart','Restart moon','warn')}</div>`];
  if (name==='win') return ['Vesper restored','100% clean',`
    <img class="prize" src="../assets/emblem.png" alt="">
    <p>All six sectors are shining. The orbital array swept up the last specks of dust.</p>
    <div class="stats"><span>${formatTime(s.completedAt)}<small>Playing time</small></span>
      <span>${s.trips}<small>Shipments</small></span><span>${s.coreCount}/72<small>Sun cores</small></span></div>
    <div class="list">${row('resume','play','Keep exploring','gold')}
      ${row('blueprints','upgrade',rankCount(s.purchased)+' fitted')}
      ${crew?.connected?row('disconnect','home','Close session'):row('title','home','Return to title')}</div>`];
  throw Error('Unknown menu');
}

// Keep one hemisphere per surface and redraw the markers on top. Sweeps,
// crew updates and imports change the revision even within the same sector.
const globeLayers=new WeakMap();
export function globeLayer(g,surface,face) {
  const W=g.canvas.width;
  const last=globeLayers.get(surface);
  if(last?.face===face&&last.revision===surface.revision&&last.image.width===W) return last;
  const C=W/2,R=C-20;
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
    const dust=surface.mask[i];
    const rim=(1-h)**3;
    pixels[j]=(dust?230:20)*light+rim*85;
    pixels[j+1]=(dust?181:138)*light+rim*135;
    pixels[j+2]=(dust?205:175)*light+rim*172;
    pixels[j+3]=255;
  }
  const layer={face,revision:surface.revision,image,n,up,right,C,R};
  globeLayers.set(surface,layer);
  return layer;
}

export function globe(s,face,plot=-1,preview=false) {
  const canvas=$('#globe');
  if (!canvas) return;
  const g=canvas.getContext('2d');
  const {image,n,up,right,C,R}=globeLayer(g,s.surface,face);
  g.putImageData(image,0,0);
  function dot(v,r,c) {
    if (v.dot(n)<0) return;
    g.beginPath();g.arc(C+v.dot(right)*R,C-v.dot(up)*R,r,0,PI*2);g.fillStyle=c;g.fill();
    g.lineWidth=4;g.strokeStyle='#06172d';g.stroke();
  }
  if(preview||s.circuit?.route?.sector===face) {
    const route=course(face);
    g.beginPath();
    for(const v of route.points) g.lineTo(C+v.dot(right)*R,C-v.dot(up)*R);
    g.closePath();
    g.lineJoin='round';
    g.lineWidth=7;g.strokeStyle='#0a2846';g.stroke();
    g.lineWidth=3;g.strokeStyle='#65ffdc';g.stroke();
    for(const v of route.points) dot(v,2.2,'#6affd8');
    dot(s.circuit?.route===route?s.circuit.target:route.points[0],6,'#fff');
  }
  for(const n of s.depots) dot(n,5.4,'#fff');
  for(const {n} of s.lines) dot(n,3.6,'#ff957d');
  cores.forEach((v,i)=>{if(!s.found[i]&&Math.floor(i/12)===face) dot(v,5.1,'#ffc34b');});
  if(plot>=0) dot(plotCenter(plot),10,'#fff2c1');
  dot(s.up,8,'#6affd8');
}

export function menuItems() {
  const root=$('#shade').hidden?$('#title'):$('#panel');
  const items=Array.from(root.querySelectorAll('button:not(:disabled),a[href],textarea')).filter(b=>b.getClientRects().length);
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
