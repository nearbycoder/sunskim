import { test,expect } from 'bun:test';
import { Pad,stick } from '../src/input.js';

function fixture() {
  const p=new Pad();
  const gamepad={index:2,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({value:0,pressed:false}))};
  const events=[];
  let active=0;
  return {p,gamepad,events,activity:()=>active,
    frame:(live=true,dt=1/60)=>p.update(gamepad,live,dt,c=>events.push(c),()=>active++),
    button:(i,v)=>{gamepad.buttons[i]={value:v,pressed:v>0};}
  };
}
test('radial dead zones remove drift while preserving a circular maximum',()=>{
  expect(stick(.05,.05,.16)).toEqual([0,0]);
  const [x,y]=stick(1,1,.17);
  expect(Math.hypot(x,y)).toBeCloseTo(1,8);
  const {gamepad,frame,activity,p}=fixture();
  gamepad.axes=[.071,-.12,-.091,.03];
  frame();
  expect(activity()).toBe(0);
  expect([p.x,p.y,p.yaw,p.pitch]).toEqual([0,0,0,0]);
});
test('analog Xbox triggers use hysteresis and do not repeat the sweep toggle',()=>{
  const {button,frame,events,p}=fixture();
  for (const v of [.1,.2,.27,.32,.39,.24,.23,.21,.28]) {button(6,v);button(7,v);frame();}
  expect(p.buttons[7]).toBeTrue();
  expect(events).toEqual(['toggle']);
  button(7,.11);frame();
  expect(p.buttons[7]).toBeFalse();
  p.update(null);
  expect(p.index).toBe(-1);
});
test('held navigation repeats, a purchase never repeats, and jumping uses the gameplay mapping',()=>{
  const {button,frame,events}=fixture();
  button(13,1);
  for (let i=0;i<60;i++) frame(false);
  expect(events.length).toBeGreaterThan(3);
  button(13,0);frame(false);
  events.length=0;
  button(0,1);
  for (let i=0;i<60;i++) frame(false);
  expect(events).toEqual(['confirm']);
  button(0,0);frame();button(0,1);frame();
  expect(events).toEqual(['confirm','jump']);
});
