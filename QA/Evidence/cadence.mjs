// Evaluate the public planner on real-time, rendered solo campaigns. These
// checkpoints are separate from the simulated routes used to build the guide.
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {GRADES, gradeFor} from '../../Campaign/rules.js';
import {clocks} from '../../Web/guide/routes.mjs';
import {schedule} from '../../Web/guide/shift-plan.js';

const dir=import.meta.dir;
const read=file=>readFileSync(join(dir,file),'utf8').replaceAll('\r\n','\n');
function checkpoints(file) {
  // These reduced tables contain only numbers and comma-free equipment names.
  const [header,...records]=read(file).trimEnd().split('\n');
  const keys=header.split(',');
  const native=keys.includes('restored'), total=native?18312665:18368263;
  const route=[{total,grade:0,cleaned:0,wall:0}];
  for(const line of records) {
    const values=line.split(',');
    const number=key=>{
      const value=values[keys.indexOf(key)];
      if(!value || !Number.isFinite(Number(value))) throw Error('Missing '+key+' in '+file);
      return Number(value);
    };
    const grade=number('grade'), cleaned=number(native?'restored':'cleaned'), wall=number('wall');
    if(values.length!==keys.length || !Number.isSafeInteger(cleaned) || cleaned>total ||
       grade!==route.length || grade!==gradeFor(total,cleaned) || !(wall>route.at(-1).wall) ||
       Math.abs(wall-route.at(-1).wall-number('wallInterval'))>.1)
      throw Error('Invalid checkpoint in '+file+' at grade '+grade);
    route.push({total,grade,cleaned,wall});
  }
  if(route.length!==GRADES+1 || route.at(-1).cleaned!==total) throw Error('Incomplete route in '+file);
  return {route,series:native?clocks.unreal:clocks.web};
}

const rows=[];
for(const file of readdirSync(dir).sort()) {
  // Only compare releases, with an observed grade clock. Mixed and freight
  // pilots have a simulation clock for each grade and no rendered frames.
  const match=/^WallClock(Unreal|Plans|PlansSolo|Rendered|Touch|Display213|(?:Radar|Controller|TouchHUD)(?:212|213)?)Grades\.csv$/.exec(file);
  if(!match) continue;
  const {route,series}=checkpoints(file);
  for(const minutes of [10,20,30,60]) {
    let fewer=0, same=0, more=0;
    const errors=[];
    for(const start of route.slice(0,-1)) {
      // Remote shipping is a separate unlock, so it adds no blueprint.
      const stops=schedule(start,minutes,series).filter(e=>e.grade!==null);
      if(!stops.length || stops[0].grade!==start.grade+1) throw Error('No next blueprint at '+start.grade);
      const actual=route.filter(row=>row.grade>start.grade && row.wall-start.wall<=60*minutes);
      if(actual.length<stops.length) fewer++;
      else if(actual.length>stops.length) more++;
      else same++;
      const last=stops.at(-1);
      errors.push(Math.abs(route[last.grade].wall-start.wall-last.seconds));
    }
    errors.sort((a,b)=>a-b);
    const median=(errors[GRADES/2-1]+errors[GRADES/2])/2;
    rows.push([match[1],minutes,GRADES,fewer,same,more,median.toFixed(1),
               errors[Math.ceil(.9*GRADES)-1].toFixed(1)].join(','));
  }
}
if(!rows.length) throw Error('No completed real-time solo campaigns');
const csv=['run,minutes,starts,fewerBlueprints,sameBlueprints,moreBlueprints,medianAbsoluteSeconds,p90AbsoluteSeconds',
           ...rows,''].join('\n');
if(process.argv[2]==='--write') writeFileSync(join(dir,'ShiftTiming.csv'),csv);
else if(process.argv[2]==='--check') {
  if(read('ShiftTiming.csv')!==csv) throw Error('Refresh ShiftTiming.csv with --write');
  console.log('PASS',rows.length*GRADES,'shift plans against',rows.length/4,'real-time campaigns');
} else process.stdout.write(csv);
