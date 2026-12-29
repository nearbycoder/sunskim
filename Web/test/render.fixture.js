// Offscreen art direction checks. Bundled separately from the public game.
import { DefaultLoadingManager } from 'three';
import { Shift } from '../src/shift.js';
import { Stage } from '../src/stage.js';
import { loadArt } from '../src/art.js';

const report=msg=>document.querySelector('output').textContent=String(msg);
window.addEventListener('error',e=>report(e.message));
window.addEventListener('unhandledrejection',e=>report(e.reason));
async function capture() {
  const args=new URLSearchParams(location.search);
  const s=new Shift();
  const {assets}=window;
  if (assets) DefaultLoadingManager.setURLModifier(url=>assets[url]||url);
  const art=await loadArt();
  const prefs={scale:args.get('scale')||'high',motion:true};
  const stage=new Stage(document.querySelector('canvas'),art,prefs);
  s.gear.tools=3;
  s.gear.glider=s.gear.rover=1;
  s.gear.tank=4;
  if (args.has('sector')) s.travelTo(Number(args.get('sector')));
  if (args.has('dock')) s.recall();
  s.equip(Number(args.get('vehicle')),Number(args.get('tool')));
  s.view=Number(args.get('view'));
  s.altView=s.view===2;
  if (args.has('pitch')) s.pitch=Number(args.get('pitch'));
  if (args.has('yaw')) s.front.applyAxisAngle(s.up,-Number(args.get('yaw')));
  const duration=Number(args.get('time'));
  for (let i=0;i<duration*60;i++) s.advance({fire:true,y:1},1/60);
  if (args.has('ship')) {s.recall();s.ship();s.launch=4.7-Number(args.get('ship'));}
  if (args.has('scan')) {s.scan();s.scanTime=9.55;}
  stage.draw(s,duration||.016);
  console.log('CAPTURE',stage.renderer.info.render.calls,stage.renderer.info.render.triangles,
    'cargo',s.load,'world',s.surface.total);
  report('');
}
capture();
