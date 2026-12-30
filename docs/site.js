'use strict';
const $ = (s, parent = document) => parent.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));

const toggle = $('.navtoggle');
const closeNav = () => toggle.setAttribute('aria-expanded', 'false');
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!open));
  if (!open && toggle.matches(':focus-visible')) $('nav a').focus();
});
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) closeNav();
});
document.addEventListener('focusin', e => {
  if (!e.target.closest('header')) closeNav();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeNav();
    toggle.focus();
  }
});

// A shared link should open directly at its section. Keep motion preferences
// for in-page navigation once the browser has positioned the document.
if (location.hash) {
  const root = document.documentElement;
  root.style.scrollBehavior = 'auto';
  window.addEventListener('load', () => requestAnimationFrame(() => {
    root.style.removeProperty('scroll-behavior');
  }), {once:true});
}

const install = $('#install');
function openInstall() {
  install.open = true;
}
for (const link of all('a[href="#install"]')) {
  link.addEventListener('click', e => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) openInstall();
  });
}
function followInstallLink() {
  if (location.hash === '#install') openInstall();
}
followInstallLink();
window.addEventListener('hashchange', followInstallLink);

const viewer = $('#viewer');
const movie = $('#movie');
const video = $('video');
const thumbs = all('.thumbs a');
let current = 0;
function show(index) {
  current = (index + thumbs.length) % thumbs.length;
  const link = thumbs[current];
  for (const item of thumbs) item.removeAttribute('aria-current');
  link.setAttribute('aria-current', 'true');
  for (const target of [$('#shot'), $('#full')]) {
    target.src = link.href;
    target.alt = link.dataset.description;
  }
  $('.count').textContent = String(current + 1).padStart(2, '0') + ' / ' + String(thumbs.length).padStart(2, '0');
  $('.reel figcaption').textContent = $('#label').textContent = link.dataset.caption;
}
thumbs.forEach((a, i) => a.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  show(i);
}));
for (const btn of all('.prev,.next')) {
  btn.addEventListener('click', () => show(current + (btn.matches('.next') ? 1 : -1)));
}
document.addEventListener('keydown', e => {
  if (!(viewer.open || e.target.closest('#gallery')) || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  show(current + (e.key === 'ArrowLeft' ? -1 : 1));
  if (thumbs.includes(e.target)) thumbs[current].focus({preventScroll:true});
});
let swipeUntil = 0;
for (const surface of [$('.screen'), $('#full')]) {
  let start = null;
  surface.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' && e.isPrimary) start = {id:e.pointerId, x:e.clientX, y:e.clientY};
  });
  surface.addEventListener('pointercancel', () => start = null);
  surface.addEventListener('pointerup', e => {
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    start = null;
    if (Math.abs(dx) > Math.max(32, Math.abs(dy) * 1.3)) {
      swipeUntil = performance.now() + 350;
      show(current + (dx < 0 ? 1 : -1));
    }
  });
}
$('.screen').addEventListener('click', e => {
  if (e.detail && performance.now() < swipeUntil) return;
  show(current);
  viewer.showModal();
});
$('[data-trailer]').addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || !movie.showModal) return;
  e.preventDefault();
  movie.showModal();
  video.play().catch(() => video.focus());
});
movie.addEventListener('close', () => {
  video.pause();
  video.currentTime = 0;
});
for (const dialog of [movie, viewer, $('#showroom'), $('#controller')]) {
  $('.close', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
      dialog.close();
  });
}

const padOpen = $('#pad-open');
const preview = $('#controller');
let controllerRequest = 0;
if (typeof preview.showModal === 'function') padOpen.hidden = false;
padOpen.addEventListener('click', async () => {
  if (preview.open) return;
  const request = ++controllerRequest;
  preview.showModal();
  preview.scrollTop = 0;
  const message = $('#pad-status');
  message.textContent = 'Loading controls…';
  try {
    const controls = await import('./controller.js?v=211');
    if (request === controllerRequest && preview.open) controls.begin(preview);
  } catch {
    if (request !== controllerRequest || !preview.open) return;
    message.textContent = 'Could not load the controller check. Reopen it while online to try again.';
  }
});

const schemes = {
  keys: ['WASD + mouse','Hold left click','Right click','Space','H','E','Q','R','G','F',
    'Hold Shift','Wheel or 1–8','Tab or M','C','V','P'],
  pad: ['Left + right sticks','Hold RT','LT','A','B','X','Y','D-pad down','D-pad left','D-pad up',
    'Click left stick','LB or RB','View','D-pad right','Click right stick','Menu'],
  touch: ['Drag pad + swipe','Tap brush','Tap again to stop','Chevrons','House','Arrow','Store','Vehicle','Antenna','Radar',
    'Runner','Two arrows','Globe','Eye','Rocket','Pause']
};
const hints = {
  keys: 'With a full tank, press H for the shuttle, E to ship and H again to return to the dust.',
  pad: 'Press B for the shuttle, X to ship and B again to return. Tune the sticks and vibration in Settings.',
  touch: 'Tap the house for the shuttle, the arrow to ship and the house again to return. Swap sides in Settings.'
};
const colors = {A:'#7cea83', B:'#ff7d75', X:'#7ec8ff', Y:'#ffcf55'};
const tabs = all('.mapping [role=tab]');
function selectTab(target) {
  const name = target.id;
  for (const tab of tabs) {
    tab.setAttribute('aria-selected', String(target === tab));
    tab.tabIndex = target === tab ? 0 : -1;
  }
  $('#guide').setAttribute('aria-labelledby', name);
  all('#guide dd').forEach((dd, i) => {
    const label = schemes[name][i];
    if (name === 'pad' && colors[label]) {
      const key = document.createElement('i');
      key.textContent = label;
      key.style.backgroundColor = colors[label];
      dd.replaceChildren(key);
    } else dd.textContent = label;
  });
  $('#hud').src = './assets/hud-' + name + '.webp';
  $('#hud').alt = 'Windows gameplay showing ' + target.textContent.trim() + ' controls.';
  $('#device-hint').textContent = hints[name];
}
tabs.forEach((tab,i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', e => {
    const index = {ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[e.key];
    if (index === undefined) return;
    e.preventDefault();
    const next = tabs[(index + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});

const types=all('.hangar [role=tab]');
const list=$('#catalog');
const selected={vehicles:'combine',tools:'tool0'};
function chooseKit(name,button) {
  const kit=sunskimKits[name].find(k=>k.img===button.dataset.item);
  selected[name]=kit.img;
  for(const item of list.children) item.setAttribute('aria-pressed',String(item===button));
  $('#kit-name').textContent=kit.name;
  $('#kit-guide').href='./guide/?grade='+kit.grade;
  $('#kit-text').textContent=kit.copy;
  $('#kit-grade').textContent=kit.grade?'Grade '+kit.grade:'Starting equipment';
  $('#kit-span').textContent=kit.span;
  $('#kit-stat').textContent=name==='vehicles'?'Base speed':'Reach';
  $('#kit-value').textContent=kit.value;
  const img=$('#kit-image');
  img.alt=kit.name;
  img.src='./assets/'+kit.img+'.webp';
}
function chooseType(tab) {
  for(const t of types) {
    t.setAttribute('aria-selected',String(t===tab));
    t.tabIndex=t===tab?0:-1;
  }
  const name=tab.id;
  $('#equipment').setAttribute('aria-labelledby',name);
  list.replaceChildren();
  for(const k of sunskimKits[name]) {
    const button=document.createElement('button');
    button.type='button';button.dataset.item=k.img;
    const img=document.createElement('img');
    img.alt='';img.loading='lazy';img.src='./assets/'+k.img+'.webp';
    button.append(img,document.createTextNode(k.name));
    button.addEventListener('click',()=>chooseKit(name,button));
    list.appendChild(button);
  }
  chooseKit(name,list.querySelector('[data-item="'+selected[name]+'"]'));
}
function directions(event,items) {
  const i=items.indexOf(event.target.closest('button'));
  if(i<0) return;
  const index={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:items.length-1}[event.key];
  if(index===undefined) return;
  event.preventDefault();
  const next=items[(index+items.length)%items.length];
  next.focus();next.click();
}
if(typeof sunskimKits!=='undefined') {
  for(const tab of types) {
    tab.addEventListener('click',()=>chooseType(tab));
    tab.addEventListener('keydown',e=>directions(e,types));
  }
  list.addEventListener('keydown',e=>directions(e,[...list.children]));
  chooseType(types[0]);
  const inspect=$('#inspect'),dialog=$('#showroom');
  let gallery;
  if(dialog.showModal) inspect.hidden=false;
  inspect.addEventListener('click',async()=>{
    const kit=selected[$('#equipment').getAttribute('aria-labelledby')];
    const status=$('#model-status');
    const toolbar=$('#model-toolbar');
    dialog.showModal();
    if(!gallery) {
      $('#model-name').textContent=$('#kit-name').textContent;
      status.hidden=false;
      status.textContent='Loading the model…';
      for(const id of ['model-next','model-prev']) $('#'+id).disabled=true;
      toolbar.hidden=true;
    }
    try {
      gallery??=import('./showroom.js?v=200').then(m=>m.showroom(dialog,[...sunskimKits.vehicles,...sunskimKits.tools]));
      const show=await gallery;
      if(dialog.open) {
        for(const id of ['model-next','model-prev']) $('#'+id).disabled=false;
        toolbar.hidden=false;
        show(kit);
      }
    } catch {
      gallery=null;
      status.hidden=false;
      status.textContent='3D view unavailable. Check your connection and WebGL 2 support, or close this window to browse the images.';
    }
  });
} else $('.hangar-head .tabs').hidden=true;
