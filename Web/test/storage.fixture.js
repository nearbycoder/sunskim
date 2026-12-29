// Real browser transactions, independent database connections and a page reload.
// loopback.py always gives this fixture its own throwaway storage partition.
import {Shift} from '../src/shift.js';
import {Profile,encode,inspect} from '../src/save.js';
import {KEY,readDatabase,readJournal,writeDatabase,readLocal} from '../src/storage.js';

const check=(ok,msg)=>{if(!ok) throw Error(msg);};
const advance=(s,n=24)=>{for(let i=0;i<n;i++) s.advance({y:1,fire:true},.1);};
const start=async()=>{
  const profile=new Profile(),s=new Shift(),saved=await profile.open(s);
  check(profile.db,'IndexedDB unavailable');
  return {profile,s,saved};
};
async function run() {
  if(sessionStorage.getItem('expect')) {
    const {profile,s,saved}=await start();
    check(saved&&!profile.recovered&&s.load===+sessionStorage.getItem('expect'),'Reload did not resume the latest save');
    check(localStorage.getItem('sunskim:web:1')==='keep old moon','First moon was overwritten');
    check(inspect(s,encode(s))?.d.cleaned===s.load,'Portable export after reload failed');
    console.log('SUNTEST PASS IndexedDB | 24 queued writes | stale connection rejected | previous generation recovered | interrupted write restored from localStorage | page reload, cargo '+s.load);
    return;
  }
  localStorage.setItem('sunskim:web:1','keep old moon');
  const a=await start(),b=await start(),{s,profile}=a;
  check(!a.saved&&!b.saved,'Fixture did not get a clean partition');
  const commits=[];
  let before;
  for(let i=0;i<24;i++) {
    before=s.load;
    advance(s,14);
    check(profile.save(s),'Unable to queue save');
    commits.push(profile.pending);
  }
  check((await Promise.all(commits)).every(Boolean),'Interrupted transaction chain');
  const db=await readDatabase(profile.db);
  check(readJournal(db,'active').data.load===s.load&&readJournal(db,'previous').data.load===before,'Incorrect checkpoint pair');
  check(s.load>before&&before>0,'No distinct cargo checkpoints');
  advance(b.s);
  b.profile.save(b.s);
  b.profile.save(b.s);
  check(!(await b.profile.pending)&&b.profile.conflict,'Stale database overwrote an active campaign');
  check(!readLocal(localStorage).has('active'),'Conflict was incorrectly treated as a quota failure');
  check(readJournal(await readDatabase(profile.db),'active').data.load===s.load,'Stale writer changed the saved cargo');
  await writeDatabase(profile.db,[['active','invalid']]);
  const r=await start();
  check(r.saved&&r.profile.recovered&&r.s.load===before,'No recovery after damaged manifest');
  advance(r.s,5);
  check(r.profile.save(r.s)&&await r.profile.pending,'Failed to commit recovered save');
  r.profile.db.close();
  advance(r.s,48);
  const checkpoint=r.s.load;
  check(r.profile.save(r.s),'Interrupted transaction was not queued');
  r.s.restart();
  check(await r.profile.pending&&!r.profile.db,'Local fallback failed');
  const q=await start();
  check(q.saved&&q.s.load===checkpoint,'Lost the newer fallback checkpoint');
  check(await q.profile.pending,'Could not migrate back to IndexedDB');
  advance(q.s);
  check(q.profile.save(q.s)&&await q.profile.pending,'Subsequent database save failed');
  sessionStorage.setItem('expect',String(q.s.load));
  location.reload();
}
run().catch(e=>console.error('SUNTEST FAIL '+e.message+' '+(e.stack||'').slice(0,200)));
