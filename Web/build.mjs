import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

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
const guide=await Bun.build({
  entrypoints:['guide.js','reader.js'].map(name=>resolve(import.meta.dir,'guide',name)),
  target:'browser',format:'iife',minify:true,outdir:resolve(outdir,'../guide'),
  banner:'/*! SUNSKIM field guide | Reader includes Three.js, copyright 2010-2025 Three.js authors. See ../play/THREE-LICENSE.txt */'
});
if(!guide.success) throw new AggregateError(guide.logs,'Field guide build failed');
