// Feed the two mobile adapters into the same Pad instance used during play.
// Run with Bun after installing the dependencies in Web.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Pad} from '../Web/src/input.js';

function bridge(android) {
  const window=new EventTarget(), navigator={};
  const file=android?'Android/res/raw/shell.js':'Apple/Controller.js';
  const source=readFileSync(new URL(file,import.meta.url),'utf8');
  new Function('window','navigator','location',source)(window,navigator,{protocol:'sunskim:',host:'game'});
  const input=new Pad(), actions=[];
  let removed=0;
  window.addEventListener('gamepaddisconnected',event=>{
    assert.equal(event.gamepad.index,input.index);
    input.update(null);
    removed++;
  });
  function send(keys=[],lt=0,rt=0,axes=[0,0,0,0]) {
    if(android) {
      const bits=keys.reduce((bits,index)=>bits|(1<<index),0);
      window.sunskimAndroid.pad(bits,[...axes,lt,rt]);
    } else {
      const buttons=Array(16).fill(0);
      for(const i of keys) buttons[i]=1;
      buttons[6]=Math.max(buttons[6],lt/1000);
      buttons[7]=Math.max(buttons[7],rt/1000);
      window.__sunskimController([...axes.map(x=>x/1000),...buttons]);
    }
  }
  function poll(playing=true) {
    const pad=navigator.getGamepads()[0];
    input.update(pad,playing,1/30,cmd=>actions.push(cmd),()=>{});
    return input.held(7);
  }
  function remove() {
    if(android) window.sunskimAndroid.disconnect();
    else window.__sunskimController(null);
    assert.equal(removed,1);
    assert.equal(input.index,-1);
    assert.equal(poll(),false);
  }
  return {send,poll,remove,input,actions};
}

for(const android of [false,true]) {
  const platform=android?'Android':'Apple';
  const {send,poll,input,actions,remove}=bridge(android);
  const buttons=['jump','home','interact','shop','prev','next','toggle',null,
    'map','pause','boost','remote','scan','garage','build','view'];
  for(const [i,command] of buttons.entries()) {
    send([i]);send();
    assert.equal(poll(),i===7);
    assert.equal(poll(),false);
    assert.deepEqual(actions.splice(0),command?[command]:[],platform+' button '+i);
  }
  send([7,9]);send([7]);send([7,13]);send();
  assert.equal(poll(),true);
  input.blockHeld();
  assert.equal(poll(false),false);
  poll(false);poll(false);
  assert.deepEqual(actions.splice(0),['pause','down']);
  for(let i=0;i<=1000;i+=10) send([],0,0,[i,0,0,-i]);
  poll();
  assert.deepEqual([input.x,input.pitch],[1,1]);
  // Release the trigger below 16%, then let it settle at 22% between
  // consecutive game polls. 22% alone would keep a held trigger engaged.
  for(const [i,trigger] of ['LT','RT'].entries()) {
    const analog=n=>send([],i?0:n,i?n:0);
    analog(710);
    assert.equal(poll(),!!i);
    analog(160);analog(220);
    assert.equal(poll(),false,platform+' '+trigger+' release');
    assert.equal(input.held(6+i),false,platform+' '+trigger+' release edge lost');
    poll();
    analog(290);poll();
    assert.equal(input.held(6+i),false);
    analog(291);poll();
    assert.equal(input.held(6+i),true);
    analog(161);poll();
    assert.equal(input.held(6+i),true);
    analog(0);poll();
    assert.equal(input.held(6+i),false);
    assert.deepEqual(actions.splice(0),i?[]:['toggle','toggle']);
  }
  send([7]);poll();send([3]);send();
  remove();
  send();poll();
  assert.equal(input.held(7),false);
  assert.deepEqual(actions,[]);
  console.log('PASS',platform,'adapter to game, 16 buttons, Menu + RT, stick motion, trigger edges, reconnect');
}
