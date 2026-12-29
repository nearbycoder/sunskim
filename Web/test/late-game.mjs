// Generate a disposable late-game save with the same commands as a normal
// player. This file and the pilot stay out of the production bundle.
import {drive} from '../simulation/pilot.js';
import {encode} from '../src/save.js';
import {resolve} from 'node:path';
import {writeFileSync} from 'node:fs';

const out=resolve(import.meta.dir,'../../BuildLogs/FleetTest.sunskim');
const {shift:s}=await drive({seed:34,style:'freight',until:60});
if(s.grade!==60||s.roster.length!==14||s.lines.length<25) throw Error('Incomplete late-game setup');
while(s.flight) s.advance({},.1);
if(s.load) {
  if(!s.near) s.recall();
  while(s.flight) s.advance({},.1);
  if(!s.ship()) throw Error('Test cargo could not be unloaded');
}
while(s.freight>0) s.advance({},.1);
const fractions=Array.from(s.surface.plotLeft,(n,i)=>n/s.surface.plots[i]);
const site=fractions.indexOf(Math.max(...fractions));
if(!s.travelTo(site)||!s.choose(0)) throw Error('Cannot begin route');
writeFileSync(out,encode(s),{flag:'wx'});
console.log('Fleet ready, grade',s.grade,s.lines.length,'belts,',s.depots.length-6,'relays, site',site,
            s.surface.cleaned,'cleaned,',s.trips,'deliveries');
