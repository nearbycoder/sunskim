// Wall-clock campaign and IndexedDB journal. Loaded only by endurance.py in
// a throwaway profile. Use the same pilot and simulation as drive.mjs.
import {Shift} from '../src/shift.js';
import {Profile,encode} from '../src/save.js';
import {readDatabase,readJournal} from '../src/storage.js';
import {drive} from '../simulation/pilot.js';

const config=new URLSearchParams(location.search);
const realtime=!config.has('fast');
const seed=Number(config.get('seed'))||34;
const assert=(ok,reason)=>{if(!ok) throw Error(reason);};
const report=(name,value)=>console.log('VESPER '+name+' '+encodeURIComponent(JSON.stringify(value)));
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const wait=async ms=>{if(ms>0) await delay(Math.ceil(ms));};
const rounded=n=>Math.round(n*1000)/1000;
const stateKey='sunskim-test-reload';
async function run() {
  const previous=sessionStorage.getItem(stateKey);
  let profile=new Profile();
  const initial=new Shift(),saved=await profile.open(initial);
  assert(profile.db,'IndexedDB unavailable');
  if(previous) {
    const summary=JSON.parse(previous);
    assert(saved&&!profile.recovered&&initial.done&&initial.grade===72,'Final reload failed');
    assert(initial.surface.remaining===0&&initial.purchased===2304,'Final progress changed');
    assert(initial.sent===summary.shipped&&initial.credits===summary.credits&&initial.held===summary.held&&
           initial.lines.length===summary.belts&&initial.depots.length===6+summary.stations,'Gear or cargo lost after reload');
    report('PASS',{...summary,finalReload:true});
    return;
  }
  assert(!saved,'Fixture began with an existing save');
  const started=new Date().toISOString(),start=performance.now();
  let last=-100,saves=0,peakBytes=0,transactions=0,packed=0,peakExport=0,freightReads=0;
  const cost=[];
  const wall=()=>performance.now()-start;
  const pace=async s=>{if(realtime) await wait(s.elapsed*1000-wall());};
  const commit=async s=>{
    const before=performance.now();
    assert(profile.save(s)&&await profile.pending&&profile.db&&!profile.failedWrite&&!profile.conflict,'Journal transaction failed');
    cost.push(performance.now()-before);
    last=s.elapsed;
    saves++;
    if(saves===1||saves%25===0||s.done) {
      const db=await readDatabase(profile.db),current=readJournal(db,'active');
      assert(current?.data.cleaned===s.surface.cleaned&&current.data.sent===s.sent&&current.data.credits===s.credits,'Journal diverged');
      if(saves>1) assert(readJournal(db,'previous'),'Missing previous generation');
      const bytes=Array.from(db.values()).reduce((a,b)=>a+b.length,0);
      peakBytes=Math.max(peakBytes,bytes);
      report('sample',{active:rounded(s.elapsed),seconds:rounded(wall()/1000),grade:s.grade,
                       cleaned:s.surface.cleaned,saves,bytes,lines:s.lines.length});
    }
  };
  async function tick(s) {
    await pace(s);
    // Capture a newly dispatched load before it reaches the next relay.
    const shipment=s.freight>0&&s.lines.length>packed;
    if(shipment||s.elapsed-last>=12) await commit(s);
    if(shipment) {
      const other=new Profile(),r=new Shift();
      assert(await other.open(r)&&other.db&&!other.recovered&&r.freight===s.freight&&
             r.credits===s.credits&&r.sent===s.sent,'In-flight reload lost the shipment');
      other.db.close();
      freightReads++;
      packed=s.lines.length;
    }
    if(s.trips>transactions) transactions=s.trips;
  }
  async function resume(s,next) {
    await pace(s);
    await commit(s);
    profile.db.close();
    profile=new Profile();
    const restored=new Shift();
    assert(await profile.open(restored)&&profile.db&&!profile.recovered,'Persistent restore failed');
    const copy=encode(restored),wanted=encode(next);
    peakExport=Math.max(peakExport,copy.length);
    assert(copy===wanted,'Persistent and exported saves diverged at grade '+s.grade);
  }
  report('start',{seed,realtime,started});
  const {data,shift}=await drive({seed,style:'freight',onStep:tick,onResume:resume,
    onGrade:record=>report('grade',record)});
  await pace(shift);
  await commit(shift);
  const seconds=rounded(wall()/1000);
  assert(!realtime||seconds+.01>=data.elapsed,'Finished ahead of the real clock');
  assert(data.grade===72&&data.cleared===data.total&&data.purchases===2304&&data.saveCount===12,'Incomplete campaign');
  assert(data.fastest>=5&&data.slowest<=10&&data.elapsed>=28800,'Campaign pacing');
  assert(freightReads>25&&data.beltLoads>25&&data.stations>10,'Too few conveyor loads');
  cost.sort((a,b)=>a-b);
  delete data.records;
  profile.db.close();
  const summary={...data,realtime,started,finished:new Date().toISOString(),seconds,saves,peakBytes,peakExport,
    credits:shift.credits,freightReads,transactions,writeP50ms:rounded(cost[Math.floor(.5*cost.length)]),
    writeP99ms:rounded(cost[Math.floor(.99*cost.length)]),writeMaxMs:rounded(cost.at(-1))};
  sessionStorage.setItem(stateKey,JSON.stringify(summary));
  location.reload();
}
run().catch(e=>report('FAIL',{error:String(e?.message||e),stack:e?.stack?.split('\n').slice(0,2).join(' ')}));
