// Feed a SolarJourney -ExportSurvey log into this script after terrain changes.
// Only initial dust counts are exported. No player or machine data is copied.
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {CORE_COUNT,SIDE} from '../../Campaign/rules.js';

const arg=process.argv.slice(2).find(v=>!v.startsWith('--'));
if(!arg) throw Error('Usage: bun Web/guide/survey.mjs BuildLogs/Survey.log [--check]');
const raw=await readFile(resolve(arg));
const log=raw.toString(raw[0]===255?'utf16le':'utf8');
const data=/SUNTEST SURVEY total=(\d+) sites=\[([0-9,]+)\]/.exec(log);
if(!data||!log.includes('SUNTEST END failures=0')) throw Error('No successful terrain survey');
const counts=data[2].split(',').map(Number);
if(counts.length!==CORE_COUNT||counts.some(k=>!Number.isSafeInteger(k)||k<1||k>SIDE*SIDE)
  ||counts.reduce((a,b)=>a+b,0)!==Number(data[1])) throw Error('Bad worksite counts');
const dest=resolve(import.meta.dir,'native-sites.json');
const body='[\n  '+Array.from({length:6},(_,i)=>counts.slice(i*12,i*12+12).join(', ')).join(',\n  ')+'\n]\n';
if(process.argv.includes('--check')) {
  if((await readFile(dest,'utf8')).replaceAll('\r\n','\n')!==body) throw Error('Regenerate native-sites.json');
} else await writeFile(dest,body);
console.log('PASS',counts.length,'worksites with',data[1],'dust');
