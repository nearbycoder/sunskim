import {expect,test} from 'bun:test';
import {RestTest,zones} from '../controller.js';
import {Pad} from '../src/input.js';

function sample(axes) {
  const test=new RestTest(0);
  let result;
  for(let i=0;i<=3750;i+=50) result=test.measure(i,axes);
  return result;
}

test('rest check examines both radial offsets and recommends an available dead zone',()=>{
  for(const [movement,expected] of [[0,8],[.06,8],[.07,12],[.10,12],[.11,16],[.15,20],[.19,24],[.23,30],[.28,30]]) {
    for(const axes of [[movement,0,0,0],[0,0,0,-movement]]) {
      const {choice}=sample(axes);
      expect(choice).toBe(expected);
      expect(zones).toContain(choice);
      const pad=new Pad({deadzone:choice/100});
      pad.update({index:0,axes,buttons:[]},true,0,()=>{},()=>{});
      expect([pad.x,pad.y,pad.yaw,pad.pitch]).toEqual([0,0,0,0]);
    }
  }
  expect(sample([.08,-.08,0,0]).choice).toBe(16);
  expect(sample([0,0,.18,-.09]).choice).toBe(24);
});

test('a brief warm-up is ignored and the highest later reading is retained',()=>{
  const test=new RestTest(0);
  for(let now=0;now<750;now+=50) test.measure(now,[1,0,0,0]);
  for(let now=750;now<3750;now+=50)
    test.measure(now,[0,0,0,now===2150?-.16:.01]);
  expect(test.measure(3750,[0,0,0,0])).toEqual({choice:20,peak:.16});
});

test('an invalid or interrupted rest check never recommends a setting',()=>{
  for(const axes of [[.29,0,0,0],[0,0,0,1],[0,0,NaN,0],[.15,0]]) {
    expect(sample(axes).error).toBeTruthy();
  }
  expect(new RestTest(0).measure(1800,[0,0,0,0]).error).toBeTruthy();
  const sparse=new RestTest(0);
  let result;
  for(let ms=0;ms<=4000;ms+=500) result=sparse.measure(ms,[0,0,0,0]);
  expect(result.error).toBeTruthy();
});
