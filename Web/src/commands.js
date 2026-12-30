import {fit} from './tuning.js';

// This allow-list is the only way a peer can request a change to the moon.
// The host recomputes ownership, prices, distance and cargo on every action.
export function command(s,action,n=0,amount=1) {
  if(!Number.isInteger(n)||!Number.isInteger(amount)||s.flight) return false;
  switch(action) {
    case 'buy': return n>=0&&n<12&&[1,8,2304].includes(amount)&&!!s.buy(n,amount);
    case 'fit':return fit(s,n,amount);
    case 'balance':return !!s.buy();
    case 'auto':s.toggleFit();return true;
    case 'gear':return s.choose(n);
    case 'tool':return s.equip(0,n);
    case 'place':return (n===0||n===1)&&s.build(n?'relay':'belt');
    case 'travel':return s.travelTo(n);
    case 'next':s.cycle();return true;
    case 'prev':s.cycle(-1);return true;
    case 'home':return s.recall();
    case 'remote':return !!s.ship(true);
    case 'interact':return s.interact();
    default:return false;
  }
}
