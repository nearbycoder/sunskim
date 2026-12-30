// Extract only the original terrain mask from a verified, fully restored
// QA shift. Player, inventory, financial and timing data stay in the slot.
import {readFile,realpath,readdir,writeFile} from 'node:fs/promises';
import {dirname,join,resolve} from 'node:path';
import {deflateSync} from 'node:zlib';
import {readSave,terrain,crc} from './read-save.js';
import counts from './native-sites.json';

const path=join(import.meta.dir,'native-surface.bin');
const expected=counts.reduce((a,b)=>a+b,0);
// The packaged Unreal crew finale records this CRC of the playable cells.
const fingerprint=0x065c03f0;
export async function verifiedSurface() {
  const packed=await readFile(path);
  const surface=await terrain(packed);
  if(crc(surface)!==fingerprint) throw Error('Different terrain. Recheck the packaged Unreal finale.');
  return packed;
}

if(import.meta.main) {
  const [label,action]=process.argv.slice(2);
  if(!/^[A-Za-z0-9_-]+$/.test(label??'')||!['--write','--check'].includes(action))
    throw Error('Usage: bun Web/guide/native-surface.mjs <QA label> --write|--check');
  const qa=await realpath(resolve(import.meta.dir,'../../QA'));
  const dir=join(qa,label,'SaveGames');
  if(await realpath(dir)!==dir) throw Error('Expected a local test directory');
  const files=(await readdir(dir)).filter(name=>/^SunskimTest_[a-f0-9]+\.sun$/i.test(name));
  if(files.length!==1) throw Error('Supply a test label with one campaign');
  const slot=await realpath(join(dir,files[0]));
  if(dirname(slot)!==dir) throw Error('Unexpected test slot path');
  const bytes=await readFile(slot);
  const state=await readSave(new Blob([bytes]));
  if(state.edition!=='Windows Unreal'||state.total!==expected||state.cleaned!==expected||
    state.grade!==72||state.left.some(n=>n!==0)) throw Error('Expected a completed Unreal campaign');
  const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const n=offset=>d.getUint32(offset,true);
  const start=316+24*n(304)+56*n(308)+16*n(312);
  const ground=await terrain(bytes.subarray(start,-4));
  if(crc(ground)!==fingerprint) throw Error('Does not match packaged Unreal terrain');
  if(action==='--write') {
    const packed=Buffer.concat([Buffer.of(1),deflateSync(ground,{level:9})]);
    await writeFile(path,packed);
  }
  const canonical=await verifiedSurface();
  if(Buffer.compare(ground,await terrain(canonical))) throw Error('Regenerate native-surface.bin');
  console.log('PASS',state.total,'playable cells across',state.left.length,'worksites,',canonical.length,'bytes');
}
