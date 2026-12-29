import {readSave} from './read-save.js';

self.onmessage=async event=>{
  try {
    self.postMessage({save:await readSave(event.data)});
  } catch(e) {
    self.postMessage({error:e.message==='Unsupported compression'
      ?'Use a browser that supports DecompressionStream to read this Windows save.'
      :'This file could not be read. Choose a complete SUNSKIM 2.0 save under 4 MB.'});
  }
};
