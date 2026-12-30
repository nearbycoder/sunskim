import {expect,test} from 'bun:test';
import {HUD} from '../src/hud.js';
import {Shift} from '../src/shift.js';
import {rankCount} from '../src/menus.js';
import {firstRank} from '../src/progress.js';

function panel() {
  const nodes={load:{},fill:{style:{}},cargo:{classList:{toggle(){}}},'tank-hint':{}};
  return Object.assign(Object.create(HUD.prototype),{
    nodes,actions:{remote:{}},keys:{remote:'V',shop:'Q'},deviceName:'keys',cargoState:{}
  });
}

test('crew ranks and Auto-fit update the second pilot’s display while its own tank stays empty',()=>{
  const host=new Shift(),crew=new Shift(()=>{},host),hud=panel();
  const hint=()=>{hud.cargo(crew);return hud.nodes['tank-hint'].textContent;};
  expect(hint()).toBe('Sweep to earn tuning ranks');
  host.surface.remaining-=firstRank(host);
  expect(hint()).toBe('1 rank ready  ·  1,542 cr');
  host.toggleFit();
  expect(hint()).toBe('Auto-fit  ·  0 ranks');
  host.credits=host.price;
  host.buy(-1,1);
  expect(hint()).toBe('Auto-fit  ·  1 rank');
  host.toggleFit();
  expect(hint()).toBe('Sweep to earn tuning ranks');
  expect(crew.load).toBe(0);
  expect(rankCount(2304)).toBe('2,304 ranks');
});

test('each input change refreshes the remote button with the original tank and quote',()=>{
  const s=new Shift(),hud=panel();
  s.grade=71;
  s.surface.remaining=s.surface.total-Math.ceil(.97*s.surface.total);
  s.load=1409;
  expect(s.remoteReady).toBeTrue();
  for(const [device,label] of [['keys','V'],['pad','R stick'],['touch','Rocket'],['keys','V']]) {
    hud.deviceName=device;
    hud.keys.remote=label;
    hud.cargo(s);
    expect(hud.actions.remote.innerHTML).toContain('>'+label+'</kbd>Remote +1,127');
  }
  expect(s.load).toBe(1409);
  expect(s.trips).toBe(0);
});

test('the first belt shipment replaces the start hint through arrival',()=>{
  const s=new Shift(),hud=panel();
  expect(hud.goal(s,{})).toContain('WASD');
  s.packets.push({at:0,meters:0,amount:1210});
  hud.cargo(s);
  expect(hud.goal(s,{})).toBe('First load on the belt  ·  Paid on arrival');
  expect(hud.nodes['tank-hint'].textContent).toBe('1,210 dust in transit');
  s.packets.pop();
  s.payout(1210,'belt',0);
  hud.cargo(s);
  expect(hud.nodes['tank-hint'].textContent).not.toContain('in transit');
  expect(hud.goal(s,{})).not.toContain('WASD');
});
