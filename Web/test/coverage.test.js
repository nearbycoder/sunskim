import {expect,test} from 'bun:test';
import {SIDE} from '../../Campaign/rules.js';
import {Shift} from '../src/shift.js';
import {encode} from '../src/save.js';
import {grid,portablePixels,tones,nativePixels,FACE_PIXELS,MAP_SIDE} from '../guide/coverage.js';
import {readSave} from '../guide/read-save.js';

test('map boundaries follow the two in-game worksite grids',()=>{
  expect(grid(false)).toEqual({cols:[440,440,440,440],rows:[587,587,586]});
  expect(grid(true)).toEqual({cols:[448,432,448,432],rows:[592,592,576]});
  for(const native of [true,false]) {
    const {cols,rows}=grid(native);
    const assign=(v,n)=>native?Math.floor(Math.floor(v/16)*n/(SIDE/16)):Math.floor(v*n/SIDE);
    for(const parts of [cols,rows]) {
      let start=0;
      for(const [i,width] of parts.entries()) {
        expect(assign(start,parts.length)).toBe(i);
        expect(assign(start+width-1,parts.length)).toBe(i);
        start+=width;
      }
      expect(start).toBe(SIDE);
    }
  }
});

test('dust, cleared glass and permanent rock use different colours on every face',()=>{
  const cells=SIDE*SIDE*6;
  const ground=new Uint8Array(cells).fill(255),after=ground.slice();
  const initial=new Uint8Array(cells/8).fill(255),swept=new Uint8Array(cells/8);
  const reference=new Uint8Array(6*FACE_PIXELS).fill(17);
  function mark(f,x,y,solid=false) {
    const i=(f*SIDE+y)*SIDE+x;
    if(solid) {
      ground[i]=0;
      initial[i>>3]&=~(1<<(i&7));
    } else swept[i>>3]|=1<<(i&7);
    after[i]=0;
  }
  for(let face=0;face<6;face++) {
    const p=FACE_PIXELS*face;
    for(let x=0;x<4;x++) for(let y=0;y<4;y++) {
      mark(face,x,y,true);
      mark(face,SIDE-1-x,SIDE-1-y);
      if(x<2) mark(face,x+4,y);
    }
    reference[p]=0;
    reference[p+FACE_PIXELS-1]=1;
    reference[p+1]=9;
    const y=36+face*16;
    mark(face,119,y+3);
    reference[p+(y/4)*MAP_SIDE+29]=16;
    mark(face,120,y,true);mark(face,121,y);
    reference[p+y/4*MAP_SIDE+30]=16;
  }
  const web=tones(portablePixels(ground),portablePixels(after));
  const unreal=nativePixels(initial,swept);
  expect(Buffer.compare(Buffer.from(web),Buffer.from(reference))).toBe(0);
  expect(Buffer.compare(Buffer.from(unreal),Buffer.from(reference))).toBe(0);
  expect(()=>nativePixels(initial,swept.slice(1))).toThrow();
  swept[0]|=1;
  expect(()=>nativePixels(initial,swept)).toThrow('fixed terrain');
});

test('the browser survey preserves exact worksite counts and only returns a compact chart',async()=>{
  const s=new Shift();
  for(let face=0;face<6;face++) {
    if(face) expect(s.travelTo(12*face)).toBeTrue();
    for(let i=0;i<50;i++) s.advance({y:1,fire:true},.1);
    if(face===5) break;
    s.recall();
    while(s.flight) s.advance({},.1);
    expect(s.ship()).toBeGreaterThan(0);
  }
  const source=encode(s),file=new Blob([source]),basic=await readSave(file);
  const {chart,...save}=await readSave(file,{map:true});
  expect(chart).toBeInstanceOf(Uint8Array);
  expect(chart.byteLength).toBe(6*440*440);
  expect({...save,chart:null}).toEqual(basic);
  expect(save.left).toEqual([...s.surface.plotLeft]);
  expect(await file.text()).toBe(source);
  for(let f=0;f<6;f++) {
    const region=chart.subarray(f*FACE_PIXELS,(f+1)*FACE_PIXELS);
    expect(region.includes(17)).toBeTrue();
    expect(region.includes(0)).toBeTrue();
    expect(region.some(v=>v>=1&&v<=16)).toBeTrue();
  }
});
