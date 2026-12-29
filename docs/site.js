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
for (const dialog of [movie, viewer]) {
  $('.close', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
      dialog.close();
  });
}

const schemes = {
  keys: ['WASD + mouse','Hold left click','Right click','Space','H','E','Q','R'],
  pad: ['Left + right sticks','Hold RT','LT','A','B','X','Y','D-pad down'],
  touch: ['Drag pad + swipe','Tap brush','Tap brush again to stop','Chevrons','House','Arrow','Store','Vehicle']
};
const hints = {
  keys: 'Mouse and keyboard prompts appear as soon as you use them.',
  pad: 'Xbox prompts follow your controller. Adjust dead zones and vibration in Settings.',
  touch: 'Drag to move and swipe to aim. Swap sides in Settings for left-handed play.'
};
const colors = {A:'#7cea83', B:'#ff7d75', X:'#7ec8ff', Y:'#ffcf55'};
const tabs = all('[role=tab]');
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
