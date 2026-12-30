import {test,expect} from 'bun:test';
import {Surface,cellAt} from '../src/world.js';
import {globeLayer} from '../src/menus.js';

function context(width) {
  return {canvas:{width},createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)})};
}

test('worksite overlays reuse one hemisphere and follow terrain changes in the same sector',()=>{
  const g=context(368),s=new Surface();
  // The centre pixel samples the camera normal, away from the outpost.
  const first=globeLayer(g,s,0);
  const cell=cellAt(first.n),i=4*(first.C+first.C*g.canvas.width);
  const pixel=layer=>Array.from(layer.image.data.subarray(i,i+4));
  const fresh=pixel(first);
  expect(s.mask[cell]).toBe(255);
  expect(fresh[0]).toBeGreaterThan(fresh[2]);
  for(let marker=0;marker<12;marker++) expect(globeLayer(g,s,0)).toBe(first);

  s.take(cell);
  const cleaned=globeLayer(g,s,0);
  expect(cleaned).not.toBe(first);
  expect(pixel(cleaned)[2]).toBeGreaterThan(pixel(cleaned)[0]);
  expect(pixel(first)).toEqual(fresh);
  const saved=s.bits.slice();
  s.reset();
  expect(pixel(globeLayer(g,s,0))).toEqual(fresh);
  expect(s.restore(saved)).toBe(true);
  expect(pixel(globeLayer(g,s,0))).toEqual(pixel(cleaned));
  s.reset();
  const before=globeLayer(g,s,0);
  s.finish();
  const finished=globeLayer(g,s,0);
  expect(finished).not.toBe(before);
  expect(pixel(finished)).toEqual(pixel(cleaned));
});

test('switching sectors, campaigns or texture sizes cannot reuse another projection',()=>{
  const g=context(84),a=new Surface(),b=new Surface();
  expect(a.revision).toEqual(b.revision);
  const first=globeLayer(g,a,0);
  expect(globeLayer(g,b,0)).not.toBe(first);
  for(let face=1;face<6;face++) {
    const layer=globeLayer(g,a,face);
    expect(layer.face).toBe(face);
    expect(layer.n.dot(first.n)).toBeLessThan(.5);
    expect(globeLayer(context(84),a,face)).toBe(layer);
  }
  const again=globeLayer(g,a,0);
  expect(again).not.toBe(first);
  expect(again.image.data).toEqual(first.image.data);
  const small=globeLayer(context(80),a,0);
  expect(small.image.width).toBe(80);
  expect(small.C).toBe(40);
  expect(small.R).toBe(20);
});
