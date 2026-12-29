// Invite two pilots, play through a shipment and recover both solo worlds.
import {Shift} from '../src/shift.js';
import {assert,delay,waitUntil,player,pair} from './peers.js';
import {encode,decode,inspect} from '../src/save.js';
import {V,distance} from '../src/world.js';

async function run() {
  const host=player(),guest=player(),second=player(),s=host.s,g=guest.s;
  for(let i=0;i<260;i++) s.advance({y:1,fire:true},.1);
  assert(s.load>2000,'No initial host cargo');
  g.travelTo(19);
  for(let i=0;i<12;i++) g.advance({y:1,fire:true},.1);
  const solo=encode(g),initial=s.load;
  await pair(host,guest);
  assert(g.load===0&&g.peers.get(0)?.load===initial,'First render borrowed the host tank');
  const firstId=guest.crew.server.id,p=s.peers.get(firstId);
  const tick=async (count=1,input={})=>{
    for(let i=0;i<count;i++) {
      guest.crew.advance(input,.08);
      if(second.crew.guest) second.crew.advance({},.08);
      await delay(11);
      host.crew.advance({},.08);
      await delay(14);
      assert(guest.crew.guest&&host.crew.connected,'Frame rejected');
    }
  };
  const request=async (name,expected=true,n=0,amount=1)=>{
    guest.commands.length=0;
    guest.crew.request(name,n,amount);
    for(let j=0;j<24&&!guest.commands.length;j++) await tick();
    const [cmd,ok]=guest.commands[0]||[];
    assert(cmd===name&&ok===expected,'Command '+name+' returned '+ok);
  };
  await tick(2);
  assert(g.load===0&&g.peers.get(0)?.load===initial,'Pilot cargo was copied');
  assert(g.surface.cleaned===s.surface.cleaned&&g.peers.size===1,'Initial guest moon mismatch');
  await request('travel',true,9);
  await tick(14,{y:1,fire:true,run:true});
  assert(p.load>50&&s.load===initial&&distance(g.up,p.up)<3,'Guest controls failed');
  guest.commands.length=0;
  guest.crew.request('remote');
  guest.crew.request('travel',3);
  await waitUntil(()=>guest.crew.server.results.length>=2,'No batched command responses');
  await tick(2);
  assert(guest.commands.map(q=>q[0]).join(',')==='remote,travel'&&guest.commands.every(q=>!q[1]),'Dropped a simultaneous input');
  await request('remote',false);
  await request('travel',false,3);
  await request('gear',false,12);
  await request('buy',false,4,-1);
  await request('unknown',false);
  await request('home');
  for(let i=0;i<180&&p.flight;i++) await tick();
  await tick(3);
  assert(g.near&&p.near&&g.load>0,'Guest recall or handoff failed');
  const delivered=p.load;
  await request('interact');
  assert(g.load===0&&s.credits===delivered&&s.sent===delivered&&g.credits===delivered,'Shared shipment failed');
  await request('home');
  await tick(10,{y:1,fire:true});
  await pair(host,second);
  await tick(3);
  assert(second.s.peers.size===2&&g.peers.size===2&&s.peers.size===2,'Third pilot missing');
  const before=p.load;
  assert(before>0&&s.surface.cleaned===g.surface.cleaned&&second.s.surface.cleaned===s.surface.cleaned,'Terrain delta mismatch');
  const checkpoint=encode(s),resumed=new Shift();
  assert(decode(resumed,checkpoint)&&resumed.locker===before,'Guest cargo missing at host recovery');
  guest.crew.close();
  await waitUntil(()=>s.peers.size===1,'Host did not release guest');
  assert(s.locker===before&&s.held===initial+before,'Guest departure lost cargo');
  const back=inspect(g,solo);
  assert(back&&g.load===back.d.load&&g.surface.cleaned===back.d.cleaned&&distance(g.up,V().fromArray(back.d.up))<.0001,'Guest solo restore failed');
  host.crew.close();
  await waitUntil(()=>!second.crew.guest,'Host departure did not release guest');
  assert(second.s.surface.cleaned===0&&second.s.load===0&&second.events.some(([k])=>k==='left'),'Host exit corrupted solo');
  console.log('SUNTEST PASS WebRTC | 3 pilots in loopback | host cargo '+initial+' | guest delivered '+delivered+' | held '+before+' | solo restored');
}
run().catch(e=>console.error('SUNTEST FAIL '+e.message+' '+(e.stack||'').slice(0,200)));
