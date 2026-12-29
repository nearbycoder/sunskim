import {Shift} from '../src/shift.js';
import {Profile} from '../src/save.js';
import {drive} from './pilot.js';
import {writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
const until=Number(process.argv[2])||72;
const seed=Number(process.argv[3])||1;
const file=process.argv[4];
const style=process.argv[5]||'mixed';
const realtime=process.argv.includes('--realtime');
const disk=new Map(),session=new Profile({
  getItem:key=>disk.get(key)??null,
  setItem:(key,value)=>disk.set(key,value)
});
let saved=0,peakBytes=0,lastCheckpoint=-60;
const sources=['src/shift.js','src/world.js','src/planet.js','src/drive.js','src/navigation.js','src/freight.js',
  'src/save.js','src/storage.js','../Campaign/rules.js','../Campaign/catalog.js'];
const inputHashes=Object.fromEntries(sources.map(path=>[path,createHash('sha256').update(readFileSync(resolve(import.meta.dir,'..',path))).digest('hex')]));
const clock=performance.now();
const started=new Date().toISOString();
const samples=[];
async function pace(s) {
  // Flight and delivery can span several ticks. Pace the whole interval
  // before logging a checkpoint instead of counting idle time as play.
  const delay=s.elapsed*1000-(performance.now()-clock);
  if(delay>0) await new Promise(r=>setTimeout(r,Math.ceil(delay)));
  if(s.elapsed-lastCheckpoint>=12) {
    const previous=lastCheckpoint;
    if(!session.save(s)) throw Error('Long-session save failed');
    lastCheckpoint=s.elapsed;
    saved++;
    if(previous<0||saved%25===0) {
      const bytes=[...disk.values()].reduce((a,b)=>a+b.length,0);
      peakBytes=Math.max(peakBytes,bytes);
      samples.push({active:Math.round(s.elapsed),seconds:Math.round((performance.now()-clock)/1000),
        grade:s.grade,cleaned:s.surface.cleaned,saves:saved,bytes,rssMiB:Math.round(process.memoryUsage().rss/1048576)});
      console.log('CHECKPOINT',JSON.stringify(samples.at(-1)));
      if(file) writeFileSync(file+'.progress',JSON.stringify({started,style,seed,inputHashes,samples},null,2)+'\n');
    }
  }
}
function verifyResume(s,newGame) {
  if(!session.save(s)) throw Error('Checkpoint failed');
  const restored=new Shift();
  if(!new Profile(session.disk).load(restored)||restored.surface.cleaned!==newGame.surface.cleaned||
     restored.sent!==newGame.sent||restored.credits!==newGame.credits) throw Error('Journal recovery mismatch');
  saved++;
}
const {data,shift:s}=await drive({until,seed,style,traceGrade:process.env.TRACE_GRADE,
  onStep:realtime?pace:undefined,onResume:realtime?verifyResume:undefined,
  onGrade(record,s) {
    console.log(record.grade,record.minutes.toFixed(2)+'m',record.clean.toFixed(2)+'%',s.label,s.purchased+' ranks',s.trips+' shipments',Math.round(performance.now()-clock)+'ms');
  }
});
if(realtime) {
  await pace(s);
  const wall=(performance.now()-clock)*.001;
  if(wall<s.elapsed-.002) throw Error('Simulation ran faster than wall time');
  if(!session.save(s)) throw Error('Final save failed');
  const check=new Shift();
  if(!new Profile(session.disk).load(check)||check.surface.cleaned!==s.surface.cleaned||check.done!==s.done) throw Error('Final campaign recovery failed');
}
if(realtime) Object.assign(data,{started,finished:new Date().toISOString(),realtime:true,seconds:+((performance.now()-clock)*.001).toFixed(3),
  saves:saved+1,peakBytes,inputHashes,samples});
console.log('End',s.grade,s.done,s.elapsed/3600,'hours',data.saveCount,'restores',s.surface.cleaned,'of',s.surface.total);
if(file) writeFileSync(file,JSON.stringify(data,null,2)+'\n');
if(s.grade<until) process.exitCode=1;
