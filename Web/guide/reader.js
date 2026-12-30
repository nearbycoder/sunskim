import {readSave,terrain} from './read-save.js';

// This is the static terrain shared by every Windows game. Bundle the mask
// so opening a local file never needs a request for a sector or a build.
const native=typeof DecompressionStream==='undefined'?undefined:
  ()=>terrain(Uint8Array.from(atob(SUNSKIM_NATIVE_SURFACE),v=>v.charCodeAt(0)));

self.onmessage=async event=>{
  try {
    const save=await readSave(event.data,{map:true,native});
    self.postMessage({save},save.chart?[save.chart.buffer]:[]);
  } catch(e) {
    self.postMessage({error:e.message==='Unsupported compression'
      ?'Use a browser that supports DecompressionStream to read this Windows save.'
      :'This file could not be read. Choose a complete SUNSKIM 2.x save no larger than 4 MiB.'});
  }
};
