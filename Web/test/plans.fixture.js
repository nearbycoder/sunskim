// Two guests choose different plans against the same delivery. Only one
// should be billed, even if both press Fit before the next host frame.
import {assert,delay,waitUntil,player,pair} from './peers.js';
import {quote} from '../src/tuning.js';
import {encode,decode} from '../src/save.js';
import {Shift} from '../src/shift.js';

async function run() {
  const host=player(),a=player(),b=player(),s=host.s;
  for(let i=0;i<580;i++) s.advance({y:1,fire:true},.1);
  assert(s.full&&s.load===6200,'First load');
  s.recall();
  while(s.flight) s.advance({},.1);
  assert(s.ship()===6200,'First delivery');
  await pair(host,a);
  await pair(host,b);
  const guests=[a,b];
  async function sendFrame() {
    for(const g of guests) g.crew.advance({},.08);
    await delay(15);
    host.crew.advance({},.08);
    await delay(20);
    assert(guests.every(g=>g.crew.guest)&&host.crew.connected,'Disconnected');
  }
  const plans=guests.map((p,i)=>quote(p.s,i+1));
  assert(plans.every(p=>p.canFit===3&&p.cost===4626&&p.paid===0),'Wrong starting quote');
  for(const [i,p] of guests.entries()) p.crew.request('fit',i+1,plans[i].order);
  await waitUntil(()=>guests.every(p=>p.crew.server.results.length),'Missing workshop responses');
  await sendFrame();
  await waitUntil(()=>guests.every(p=>p.commands.length===1),'Missing workshop results');
  const winner=guests.findIndex(p=>p.commands[0][1]);
  assert(winner>=0&&guests.every((p,i)=>p.commands[0][0]==='fit'&&p.commands[0][1]===(i===winner)),'Double spend');
  const conserved=p=>p.credits===1574&&p.purchased===3&&String(p.ranks)===String(plans[winner].levels);
  assert([host,a,b].every(p=>conserved(p.s)),'Plan did not converge');
  a.crew.request('fit',1,plans[0].order);
  b.crew.request('fit',-1,1234);
  b.crew.request('fit',2,2305*3+1);
  await waitUntil(()=>a.crew.server.results.length===1&&b.crew.server.results.length===2,'Missing rejections');
  await sendFrame();
  await waitUntil(()=>a.commands.length===2&&b.commands.length===3,'Missing rejection ack');
  assert(guests.every(p=>p.commands.slice(1).every(([cmd,ok])=>cmd==='fit'&&!ok)),'Unexpected repeat purchase');
  const restored=new Shift();
  assert(decode(restored,encode(s))&&conserved(restored),'Save lost workshop state');
  host.crew.close();
  await waitUntil(()=>guests.every(p=>!p.crew.guest),'Guests still connected');
  assert(guests.every(p=>!p.s.purchased&&!p.s.credits&&!p.s.surface.cleaned),'Guest solo state changed');
  console.log('SUNTEST PASS plans | simultaneous guest orders, one 4,626 debit, same ranks, stale and malformed orders rejected, solo restored');
}
run().catch(e=>console.error('SUNTEST FAIL '+e.message+' '+(e.stack||'').slice(0,200)));
