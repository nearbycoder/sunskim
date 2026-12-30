import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { clamp } from './src/planet.js';

const outdir=resolve(import.meta.dir,'../docs/play');
await mkdir(outdir,{recursive:true});
const result=await Bun.build({
  entrypoints:[resolve(import.meta.dir,'src/main.js')],
  target:'browser', format:'iife',minify:true, outdir, naming:'game.js',
  define:{SUNSKIM_TEST:'false'},
  banner:'/*! SUNSKIM | Includes Three.js, copyright 2010-2025 Three.js authors. See THREE-LICENSE.txt */'
});
if (!result.success) {
  console.error(result.logs);
  process.exit(1);
}
await copyFile(resolve(import.meta.dir,'node_modules/three/LICENSE'),resolve(outdir,'THREE-LICENSE.txt'));
for (const file of result.outputs) console.log(file.path,file.size,'bytes');
await import('./offline.mjs');
await import('./equipment.mjs');
const viewer=await Bun.build({
  entrypoints:[resolve(import.meta.dir,'src/showroom.js')],
  target:'browser',format:'esm',minify:true,outdir:resolve(outdir,'..'),naming:'showroom.js',
  banner:'/*! SUNSKIM 3D garage | Includes Three.js, copyright 2010-2025 Three.js authors. See play/THREE-LICENSE.txt */'
});
if(!viewer.success) throw new AggregateError(viewer.logs,'Showroom build failed');
const controller=await Bun.build({
  entrypoints:[resolve(import.meta.dir,'controller.js')],
  target:'browser',format:'esm',minify:true,outdir:resolve(outdir,'..'),naming:'controller.js',
  banner:'/*! SUNSKIM controller check */',
  // The input reader uses one pure numeric helper from the planet module.
  // Supply that same function at build time, without starting the 3D world.
  plugins:[{name:'controller-math',setup(build) {
    build.onLoad({filter:/[/\\]world\.js$/},()=>({
      contents:'export const clamp='+clamp.toString()+';',loader:'js'
    }));
  }}]
});
if(!controller.success) throw new AggregateError(controller.logs,'Controller check build failed');
await import('./guide/build.mjs');
