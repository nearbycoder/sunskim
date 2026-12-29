// Data channels only, negotiated through the actual invitation UI paths.
import {Shift} from '../src/shift.js';
import {Crew} from '../src/crew.js';

export const assert=(ok,msg)=>{if(!ok) throw Error(msg);};
export const delay=ms=>new Promise(r=>setTimeout(r,ms));
export const waitUntil=async (test,msg,ms=5000)=>{
  const limit=performance.now()+ms;
  while(!test()) {
    if(performance.now()>limit) throw Error(msg);
    await delay(8);
  }
};
export function player() {
  const events=[],commands=[],s=new Shift((k,v)=>events.push([k,v]));
  const crew=new Crew(s,{refresh(){},changed(){},play(msg){events.push(['play',msg]);},
    left(msg){events.push(['left',msg]);},result(name,ok){commands.push([name,ok]);}});
  return {s,crew,events,commands};
}
const paste=text=>{document.querySelector('#pair-input').value=text;};
export async function pair(host,guest) {
  assert(host.crew.supported&&guest.crew.supported,'WebRTC unavailable');
  await guest.crew.action('join');
  paste('invalid');await guest.crew.action('answer');
  assert(guest.crew.error.length>0&&!guest.crew.pending,'Invalid invite accepted');
  await host.crew.action('host');
  assert(host.crew.code.startsWith('SUN2H-'),'Invitation failed');
  paste(host.crew.code);await guest.crew.action('answer');
  assert(guest.crew.code.startsWith('SUN2G-'),'Reply failed');
  paste(guest.crew.code);await host.crew.action('finish');
  await waitUntil(()=>host.crew.connected&&guest.crew.guest,'Connection failed',16000);
}
