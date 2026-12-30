import {readFileSync} from 'node:fs';
import {GRADES,SECONDS} from '../../Campaign/rules.js';

// Each series is cumulative play time in centiseconds. Keep the actual routes
// separate so a typical time for a group of upgrades comes from whole runs.
function routes(file,expected) {
  const url=new URL('../../QA/Evidence/'+file+'.csv',import.meta.url);
  const [header,...rows]=readFileSync(url,'utf8').trim().split(/\r?\n/);
  const fields=header.split(','),runs=new Map();
  const run=fields.indexOf('run'),g=fields.indexOf('grade'),t=fields.indexOf('elapsed');
  if(Math.min(run,g,t)<0) throw Error('Missing route columns in '+file);
  for(const line of rows) {
    const record=line.split(','),name=record[run],grade=Number(record[g]);
    const stamp=Math.round(Number(record[t])*100);
    const times=runs.get(name)||[0];
    if(!name||record.length!==fields.length||grade!==times.length||!Number.isSafeInteger(stamp)||
      stamp-times.at(-1)<SECONDS*100-10) throw Error('Invalid route '+name+' in '+file);
    times.push(stamp);
    runs.set(name,times);
  }
  const clocks=Array.from(runs.values());
  if(clocks.length!==expected||clocks.some(r=>r.length!==GRADES+1)) throw Error('Incomplete routes in '+file);
  return clocks;
}

export const clocks={
  web:routes('BrowserGrades',12),
  unreal:routes('WorkshopUnrealGrades',3)
};
