import {resolve} from 'node:path';
import {verifiedSurface} from './native-surface.mjs';
import {clocks} from './routes.mjs';
import {Surface} from '../src/world.js';

// Get the exact playable area once at build time. Browsing the guide should
// never have to allocate the surface or fetch a second copy of the game.
const total=new Surface().total;
const native=await verifiedSurface();
const guide=await Bun.build({
  entrypoints:['guide.js','reader.js'].map(name=>resolve(import.meta.dir,name)),
  target:'browser',format:'iife',minify:true,outdir:resolve(import.meta.dir,'../../docs/guide'),
  define:{SUNSKIM_ROUTES:JSON.stringify(clocks),SUNSKIM_SURFACE_TOTAL:String(total),SUNSKIM_NATIVE_SURFACE:JSON.stringify(native.toString('base64'))},
  banner:'/*! SUNSKIM field guide | Reader includes Three.js, copyright 2010-2025 Three.js authors. See ../play/THREE-LICENSE.txt */'
});
if(!guide.success) throw new AggregateError(guide.logs,'Field guide build failed');
console.log('Guide built for',total,'playable cells and the supplied save editions');
