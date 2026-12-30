import {Shift} from '../src/shift.js';
import {encode} from '../src/save.js';

// Keep test profiles out of the release. This crew produces two nonempty
// tanks, one of which returns to the host's locker when its pilot leaves.
export function cargoShift() {
  const s=new Shift(),guest=s.join(1,()=>{});
  if(!guest.travelTo(43)) throw Error('Could not spread crew');
  for(let i=0;i<1000&&!s.full;i++) {
    guest.input={fire:true,y:1};
    s.advance({y:1,fire:true},.1);
  }
  if(!guest.load||!s.load) throw Error('Missing cargo');
  s.leave(1);
  return s;
}

if(import.meta.main) process.stdout.write(encode(cargoShift()));
