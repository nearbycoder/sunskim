// Synthetic fragmentation forces a multi-megabyte late join. This test is
// about replication, and is intentionally separate from campaign timing.
import {assert,delay,waitUntil,player,pair} from './peers.js';
import {gradeFor,CORE_REWARD} from '../../Campaign/rules.js';
import {encode,inspect} from '../src/save.js';

function populate(s) {
  let seed=3313;
  for(let i=0;i<s.surface.mask.length;i++) {
    seed=Math.imul(seed,1664525)+1013904223|0;
    if(seed<0) s.surface.take(i);
  }
  const n=s.surface.cleaned;
  s.grade=gradeFor(s.surface.total,n);
  s.elapsed=7*3600;s.sent=n;s.credits=n;s.trips=191;
  s.found.fill(1,0,6);
  s.credits+=6*CORE_REWARD;
  s.paint=1;
  s.syncLevel();
  s.toggleFit();
  s.equip(5);
  s.travelTo(67);
  s.advance({y:1,fire:true},.12);
  const blob=encode(s);
  assert(blob.length>3000000&&inspect(s,blob),'Fragmented moon was invalid');
  return blob.length;
}

function restoredSolo(p) {
  // A warp normalizes two unit vectors again. Every other value, including
  // the terrain bytes and complete inventory, must be bit identical.
  const a=JSON.parse(p.saved),b=JSON.parse(encode(p.s));
  for(const key of ['up','front']) {
    if(!a.data[key].every((n,i)=>Math.abs(n-b.data[key][i])<1e-13)) return false;
    b.data[key]=a.data[key];
  }
  return JSON.stringify(a.data)===JSON.stringify(b.data)&&JSON.stringify(a.terrain)===JSON.stringify(b.terrain);
}
async function run() {
  const host=player(),pilots=[],s=host.s;
  const bytes=populate(s);
  const members=()=>pilots.every(p=>p.crew.guest&&p.s.peers.size===pilots.length);
  const current=()=>members()&&pilots.every(({s:g})=>g.surface.cleaned===s.surface.cleaned&&g.held===s.held);
  const send=async(count,sweep=true)=>{
    for(let t=0;t<count;t++) {
      for(const p of pilots) p.crew.advance({y:1,fire:sweep},.08);
      await delay(13);
      host.crew.advance({y:1,fire:sweep},.08);
      await delay(16);
    }
  };
  for(let n=0;n<15;n++) {
    const guest=player();
    guest.s.travelTo(n);
    guest.s.advance({fire:true,y:1},.09);
    guest.saved=encode(guest.s);
    // Existing pilots may still be moving as a late-join snapshot arrives.
    const paired=pair(host,guest);
    if(n) await send(4);
    await paired;
    // Try earned, locked and out-of-range choices from real guest sends.
    guest.s.paint=[2,11,255][n%3];
    pilots.push(guest);
    await send(1,false);
    await waitUntil(current,'Initial sync failed at '+(n+2));
    guest.crew.request('travel',n*4,1);
    await delay(16);
    await send(1);
    await waitUntil(()=>guest.commands.length,'Missing travel response');
    assert(guest.commands.at(-1)[1],'Travel before first input rejected');
  }
  await host.crew.action('host');
  assert(!host.crew.pending&&s.peers.size===15&&host.crew.links.size===15,'Server exceeded 16 players');
  const start=s.surface.cleaned;
  await send(85);
  await waitUntil(current,'High load frames diverged');
  const gained=s.surface.cleaned-start;
  assert(gained>3000&&pilots.every(p=>p.s.load>0),'Not every player collected dust');
  for(const [i,guest] of pilots.entries()) {
    const id=guest.crew.server.id,allowed=i%3===0?2:0;
    assert(s.peers.get(id).paint===allowed,'Server accepted an unearned finish on '+id);
    assert(guest.s.peers.get(0).paint===1,'Guest lost host finish');
    for(const other of pilots) if(other!==guest)
      assert(other.s.peers.get(id).paint===allowed,'Replicated wrong paint on '+id);
    assert(guest.s.load===s.peers.get(id).load,'Cargo misattributed at pilot '+id);
    assert(guest.s.peers.get(0).load===s.load,'Host absent from guest view');
  }
  const cargo=s.held,old=pilots.splice(3,1)[0],oldLoad=old.s.load;
  old.crew.close();
  await waitUntil(()=>s.peers.size===14,'Dropped pilot still registered');
  await send(2,false);
  await waitUntil(current,'Crew failed to remove peer');
  assert(s.locker===oldLoad&&cargo===s.held&&restoredSolo(old),'Disconnected cargo lost');
  await pair(host,old);
  pilots.push(old);
  await send(3,false);
  await waitUntil(current,'Returning pilot failed to resync');
  assert(old.s.load===0&&old.s.locker===oldLoad,'Returning pilot duplicated a load');
  const restored=inspect(s,encode(s));
  assert(restored?.d.locker===s.held-s.load,'Save is missing held cargo');
  host.crew.close();
  await waitUntil(()=>pilots.every(p=>!p.crew.guest),'Disconnect failed');
  assert(s.locker+s.load===cargo&&!s.peers.size,'Host lost cargo on disconnection');
  for(const p of pilots) assert(restoredSolo(p),'Failed to restore solo after host exit');
  console.log('SUNTEST PASS WebRTC | 16 pilots | '+bytes+' byte late join | '+gained+' live changes | held '+s.locker+' | paint validation, rejoin and 15 solo restores');
}
run().catch(e=>console.error('SUNTEST FAIL '+e.message+' '+(e.stack||'').slice(0,200)));
