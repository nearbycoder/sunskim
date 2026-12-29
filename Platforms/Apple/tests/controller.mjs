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
// Native samples can arrive faster than the WKWebView animation frame.
// A tap must still have a distinct down and up poll.
const send = (...buttons) => {
  const packet = Array(20).fill(0);
  for (const b of buttons) packet[4 + b] = 1;
  win.__sunskimController(packet);
};
const read = () => nav.getGamepads()[0];
send();
read();
send(7,9);
send(7);
send();
assert.equal(read().buttons[9].pressed, true);
assert.equal(read().buttons[7].pressed, true);
assert.equal(read().buttons[7].pressed, false);
assert.equal(read().buttons[9].pressed, false);
for(let i=0; i<=30; ++i) {
  const moved = Array(20).fill(0);
  moved[0] = i/30;
  win.__sunskimController(moved);
}
assert.equal(read().axes[0], 1);
for (const value of [.33,.22,.12]) {
  const partial = Array(20).fill(0);
  partial[11] = value;
  win.__sunskimController(partial);
}
assert.equal(read().buttons[7].value, .33);
assert.equal(read().buttons[7].value, .22);
assert.equal(read().buttons[7].value, .12);
for(let i=0; i<50; i++) {send(0);send();}
send(1);
for(let i=0;i<11;i++) read();
assert.equal(read().buttons[1].pressed, true);
send(9);
send();
win.__sunskimController(null);
assert.equal(read(), undefined);
send();
assert.equal(read().buttons[9].pressed, false);
console.log('PASS standard mapping, short taps, stick coalescing, trigger edges, queue bounds and disconnect');
