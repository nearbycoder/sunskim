// Offscreen art direction checks. Bundled separately from the public game.
import { DefaultLoadingManager } from 'three';
import { Shift } from '../src/shift.js';
import {landing,V,forward,home,offset,rocks,cores,axes,sites} from '../src/world.js';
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
  s.grade=Number(args.get('grade')||Math.max(...[0,7*(args.has('vehicle')||args.has('tool'))]));
  if(args.has('vehicle')||args.has('tool')) s.grade=Number(args.get('grade')||63);
  s.syncLevel();
  if(args.has('sector')) s.travelTo(Number(args.get('sector')));
  if(args.has('x')) s.warp(landing(Number(args.get('x')),Number(args.get('y'))),V(1,0,0));
  if(args.has('core')||args.has('rock')) {
    const point=args.has('core')?cores[Number(args.get('core'))]:rocks[Number(args.get('rock'))].n;
    const n=offset(point,forward(point).applyAxisAngle(point,Number(args.get('arc'))),Number(args.get('meters')||4));
    s.warp(n,point);
  }
  if(args.has('garden')) {
    const axis=axes[Number(args.get('garden'))];
    const target=sites.find(k=>k.mesh==='tower'&&k.n.dot(axis)>.995);
    s.warp(offset(target.n,target.f,Number(args.get('meters')||12)),target.n);
    s.pitch=.2;
  }
  if(args.has('dock')) {s.recall();while(s.flight) s.advance({},.1);}
  if(args.has('belt')) {
    s.warp(landing(-24,3),V(-1));
    s.build('belt');
    s.warp(landing(-31,8),V(1,.24,-.18));
    if(s.lines.length) s.packets.push({at:0,amount:5000,meters:8});
  }
  s.equip(Number(args.get('vehicle')),Number(args.get('tool')));
  s.view=Number(args.get('view'));
  s.altView=s.view===2;
  if (args.has('pitch')) s.pitch=Number(args.get('pitch'));
  if (args.has('yaw')) s.front.applyAxisAngle(s.up,-Number(args.get('yaw')));
  const duration=Number(args.get('time'));
  for (let i=0;i<duration*60;i++) s.advance({fire:true,y:1},1/60);
  if (args.has('ship')) {s.recall();while(s.flight) s.advance({},.1);s.ship();s.launch=4.7-Number(args.get('ship'));}
  if (args.has('scan')) {s.scan();s.scanAge=.51;}
  s.aim();
  if(args.has('check-update')) {
    stage.draw(s,.016);
    for(let i=0;i<45;i++) s.advance({y:1,fire:true},1/60);
  }
  stage.draw(s,.016);
  console.log('CAPTURE',stage.renderer.info.render.calls,stage.renderer.info.render.triangles,
    'cargo',s.load,'world',s.surface.total);
  report('');
}
capture();
