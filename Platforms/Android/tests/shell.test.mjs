// Run with Bun or Node. No browser, packages or physical controller required.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source = readFileSync(new URL('../res/raw/shell.js', import.meta.url), 'utf8');
const calls = [];
const window = new EventTarget();
const document = new EventTarget();
const original = [{id:'WebView pad'}];
const navigator = {getGamepads: () => original};
const dataset = {screen:'title'};
const overrides = new Map();
document.body = {dataset, style: {
  setProperty: (key, value) => overrides.set(key, value),
  removeProperty: key => overrides.delete(key)
}};
window.devicePixelRatio = 2;
let margin = 'max(12px, 0px)';
const getComputedStyle = () => ({getPropertyValue: () => margin});
document.querySelector = selector => ({
  click: () => calls.push(selector.match(/"([^"]+)"/)[1])
});
window.addEventListener('blur', () => calls.push('blur'));
window.addEventListener('gamepaddisconnected', event => calls.push('removed:' + event.gamepad.index));
document.addEventListener('keydown', event => calls.push(event.code));
const context = {window, document, performance, navigator, Event, getComputedStyle};
runInNewContext(source, context);
const host = window.sunskimAndroid;
runInNewContext(source, context);
assert.equal(window.sunskimAndroid, host, 'idempotent onPageFinished');
assert.equal(navigator.getGamepads(), original);
host.insets(0, 39, 0, 56);
assert.deepEqual([...overrides], [['--top','max(max(12px, 0px), 20px)'],
                                  ['--bottom','max(max(12px, 0px), 28px)']]);
margin = '18px';
window.devicePixelRatio = 3;
window.dispatchEvent(new Event('resize'));
assert.equal(overrides.get('--top'), 'max(18px, 13px)');
host.insets(0, 0, 0, 0);
assert.equal(overrides.size, 0, 'no stale gesture areas after rotation');
assert.equal(host.back(), false, 'title exits');
for (const screen of ['game','pause','shop','help','reset','win']) {
  dataset.screen = screen;
  assert.equal(host.back(), true);
}
assert.deepEqual(calls.splice(0), ['pause','back','back','back','back','back']);
const neutral = [0,0,0,0,0,0];
host.pad(1, [1000,-500,0,750,0,0]);
host.pad(0, neutral);
const first = navigator.getGamepads()[0];
assert.equal(first.index, 0);
assert.equal(first.mapping, 'standard');
assert.equal(first.connected, true);
assert.deepEqual(Array.from(first.axes), [1,-.5,0,.75]);
assert.equal(first.buttons.length, 16);
assert.equal(first.buttons[0].pressed, true, 'short tap survives one poll');
assert.equal(navigator.getGamepads()[0].buttons[0].pressed, false);
host.pad(1 << 13, [0,0,0,0,164,826]);
const pad = navigator.getGamepads()[0];
assert.equal(pad.buttons[13].pressed, true);
assert.equal(pad.buttons[6].value, .164);
assert.equal(pad.buttons[7].value, .826);
assert.deepEqual(calls.splice(0), [], 'no synthetic keyboard events');
host.suspend();
assert.deepEqual(calls.splice(0), ['blur']);
assert.equal(navigator.getGamepads().length, 0, 'no stale browser input on resume');
host.pad(1 << 7, neutral);
assert.equal(navigator.getGamepads()[0].buttons[7].value, 1);
host.disconnect();
assert.deepEqual(calls.splice(0), ['removed:0']);
assert.equal(host.exportCampaign('{}'), false, 'cannot export before the private channel is ready');
const transfer = new Event('message');
transfer.data = 'sunskim:export';
transfer.ports = [{postMessage: text => calls.push(text)}];
window.dispatchEvent(transfer);
const json = JSON.stringify({game:'sunskim',version:2});
assert.equal(host.exportCampaign(json), true);
assert.equal(host.exportCampaign({}), false);
assert.deepEqual(calls, [json]);
console.log('Passed Android inset, Back, blur, controller, disconnect and export-channel checks.');
