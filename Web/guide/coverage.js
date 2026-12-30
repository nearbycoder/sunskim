// The guide needs one byte per 4 x 4 square. Keep complete terrain data in
// the short-lived reader, including the original positions of solid objects.
import {SIDE} from '../../Campaign/rules.js';

export const MAP_SIDE=SIDE/4, FACE_PIXELS=MAP_SIDE*MAP_SIDE;
const SIZE=6*FACE_PIXELS;
const nibble=Uint8Array.from({length:16},(_,i)=>(i&1)+(i>>1&1)+(i>>2&1)+(i>>3&1));

export function grid(unreal) {
  // Unreal assigns 16 x 16 bins to sites. The browser uses individual cells.
  const stride=unreal?16:1;
  const lengths=count=>{
    const edge=i=>Math.ceil(i*SIDE/stride/count)*stride;
    return Array.from({length:count},(_,i)=>edge(i+1)-edge(i));
  };
  return {cols:lengths(4),rows:lengths(3)};
}

// A restored Web surface has one byte per sample, with a value of 255 for
// remaining dust. The same routine measures the original clearable area.
export function portablePixels(mask) {
  if(mask.length!==6*SIDE*SIDE) throw Error('Unexpected surface');
  const out=new Uint8Array(SIZE);
  for(let y=0;y<6*SIDE;y++) {
    let p=(y>>2)*MAP_SIDE;
    for(let i=y*SIDE,end=i+SIDE;i<end;i+=4)
      out[p++]+=(mask[i]+mask[i+1]+mask[i+2]+mask[i+3])/255;
  }
  return out;
}

// Unreal saves one bit per cleaned cell, in increasing x order. Cleared
// ground must be a subset of the original playable area.
export function nativePixels(ground,cleaned) {
  if(ground.length!==6*SIDE*SIDE/8||ground.length!==cleaned.length)
    throw Error('Unexpected terrain length');
  const base=new Uint8Array(SIZE),left=new Uint8Array(SIZE);
  for(let y=0;y<6*SIDE;y++) {
    let p=(y>>2)*MAP_SIDE;
    for(let i=y*SIDE/8,end=i+SIDE/8;i<end;i++) {
      const b=ground[i],c=cleaned[i];
      if(c&~b) throw Error('Path crosses fixed terrain');
      const dust=b^c;
      base[p]+=nibble[b&15];left[p++]+=nibble[dust&15];
      base[p]+=nibble[b>>4];left[p++]+=nibble[dust>>4];
    }
  }
  return tones(base,left);
}

export function tones(base,left) {
  if(base.length!==SIZE||left.length!==SIZE) throw Error('Unexpected map size');
  // 0 denotes fixed terrain. 1 means every dust cell here is clear.
  // Higher values blend glass into rose dust, with 17 for untouched ground.
  for(let i=0;i<left.length;i++) {
    if(left[i]>base[i]||base[i]>16) throw Error('Incorrect coverage');
    left[i]=base[i]?1+Math.round(left[i]*16/base[i]):0;
  }
  return left;
}
