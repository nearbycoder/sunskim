// Two test checkpoints taken mid-sweep by the same ordinary freight pilot.
// Load a copy in a disposable profile. The release has no test saves.
import {drive} from '../simulation/pilot.js';
import {encode,decode} from '../src/save.js';
import {Shift} from '../src/shift.js';
import {GRADES,threshold} from '../../Campaign/rules.js';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const subdir=process.argv[2]||'';
if(subdir&&!/^[A-Za-z0-9_-]+$/.test(subdir)) throw Error('Use one output folder name under BuildLogs');
const dir=resolve(import.meta.dir,'../../BuildLogs',subdir);
mkdirSync(dir,{recursive:true});
const goals=[97,99];
await drive({style:'freight',seed:34,onStep(s) {
  if(!goals.length) return;
  const percent=goals[0];
  const goal=percent===99?threshold(s.surface.total,GRADES):Math.ceil(s.surface.total*percent/100);
  const left=goal-s.surface.cleaned;
  if(left>1900) return;
  if(left<1 || s.flight || s.done || !s.load || s.cap-s.load<1900) throw Error('Unexpected approach');
  const json=encode(s),pilot=new Shift();
  if(!decode(pilot,json) || pilot.remoteReady!==(percent===99)) throw Error('Checkpoint failed');
  console.log({percent,left,grade:s.grade,load:s.load,credits:s.credits,fees:s.fees,
    cleaned:s.surface.cleaned,kit:s.label,elapsed:s.elapsed,ranks:s.purchased,bytes:json.length});
  writeFileSync(resolve(dir,'Approach'+percent+'.sunskim'),json,{flag:'wx'});
  goals.shift();
}});
if(goals.length) throw Error('Missing checkpoint');
