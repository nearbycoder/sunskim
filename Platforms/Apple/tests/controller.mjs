import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../Controller.js', import.meta.url), 'utf8');
const inject = new Function('location', 'navigator', 'window', source);
const win = new EventTarget();
const nav = { getGamepads() { throw Error('WebKit restricted API'); } };
const events = [];
for (const type of ['gamepadconnected', 'gamepaddisconnected']) {
  win.addEventListener(type, e => events.push([type, e.gamepad.connected]));
}
inject({protocol:'https:', host:'game'}, nav, win);
inject({protocol:'sunskim:', host:'elsewhere'}, nav, win);
assert.equal(win.__sunskimController, undefined);
inject({protocol:'sunskim:', host:'game'}, nav, win);
assert.deepEqual(nav.getGamepads(), []);
win.closest = () => ({ protocol:'https:', hasAttribute:() => false });
assert.equal(win.dispatchEvent(new Event('click', { cancelable:true })), false);
win.closest = () => ({ protocol:'blob:', hasAttribute:name => name === 'download' });
assert.equal(win.dispatchEvent(new Event('click', { cancelable:true })), true);
delete win.closest;
const sample = [0.125, -0.9, 1, -1, ...Array(16).fill(0)];
sample[4] = 1;    // A
sample[11] = 0.4; // Right trigger
sample[16] = 1;   // D-pad up
win.__sunskimController(sample);
const pad = nav.getGamepads()[0];
assert.equal(pad.mapping, 'standard');
assert.equal(pad.vibrationActuator, undefined);
assert.equal(pad.index, 0);
assert.deepEqual(pad.axes, sample.slice(0,4));
assert.equal(pad.buttons.length, 16);
assert.equal(pad.buttons[0].pressed, true);
assert.deepEqual(pad.buttons[7], { value:0.4, pressed:false, touched:true });
assert.equal(pad.buttons[12].pressed, true);
win.__sunskimController(Array(20).fill(0));
assert.equal(nav.getGamepads()[0].buttons[0].pressed, false);
win.__sunskimController(null);
win.__sunskimController(null);
assert.deepEqual(nav.getGamepads(), []);
assert.deepEqual(events, [['gamepadconnected', true], ['gamepaddisconnected', false]]);
const actuator = { playEffect() {} };
const supported = { getGamepads: () => [{ connected:true, mapping:'standard', vibrationActuator:actuator }] };
const win2 = new EventTarget();
inject({protocol:'sunskim:', host:'game'}, supported, win2);
win2.__sunskimController(sample);
assert.equal(supported.getGamepads()[0].vibrationActuator, actuator);
console.log('PASS standard controller mapping, native fallback and disconnect');
