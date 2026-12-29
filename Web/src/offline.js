// Built into sw.js with a digest of every game file. Only files declared
// by this release are served. Saves live outside Cache Storage.
const prefix='sunskim-vesper-';
const cacheName=prefix+BUILD_ID;
const resolve=name=>new URL(name,self.registration.scope).href;
const names=new Map(FILES.map(([name,hash])=>[resolve(name),hash]));
const index=resolve('./index.html');

async function download(url,expected) {
  const address=url+'?v='+expected.slice(0,16);
  for(let attempt=0;attempt<2;attempt++) {
    let response,bytes;
    try {
      response=await fetch(address,{cache:'reload',credentials:'omit',redirect:'error'});
      if(response.status===200) bytes=await response.clone().arrayBuffer();
    } catch(error) {
      // The connection can drop while reading a large mesh, after the headers.
      if(attempt) throw error;
      response=null;
    }
    if(bytes) {
      const hash=await crypto.subtle.digest('SHA-256',bytes);
      const actual=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
      if(actual!==expected) throw Error('Campaign file changed while installing');
      return response;
    }
    if(attempt||response&&![408,502,503,504].includes(response.status)) throw Error('Missing campaign file');
    await new Promise(resolve=>setTimeout(resolve,350));
  }
}

async function install() {
  const cache=await caches.open(cacheName);
  // Modest parallelism avoids overwhelming phones or metered connections.
  const entries=[...names];
  async function copy() {
    while(entries.length) {
      const [url,expected]=entries.pop();
      await cache.put(url,await download(url,expected));
    }
  }
  try {await Promise.all([copy(),copy(),copy(),copy()]);}
  catch(error) {
    entries.length=0;
    await caches.delete(cacheName);
    throw error;
  }
}
self.addEventListener('install',event=>event.waitUntil(install()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  // Do not skip waiting. Every open shift finishes against the version
  // it started with before the new game and its matching meshes take over.
  const obsolete=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==cacheName);
  await Promise.all(obsolete.map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
function ranged(response,range) {
  const parts=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!parts||(!parts[1]&&!parts[2])) return response;
  return response.arrayBuffer().then(bytes=>{
    const n=bytes.byteLength;
    const start=parts[1]?Number(parts[1]):Math.max(0,n-Number(parts[2]));
    const end=parts[1]&&parts[2]?Math.min(n-1,Number(parts[2])):n-1;
    if(start>end||start>=n) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
    return new Response(bytes.slice(start,end+1),{status:206,headers:{
      'Content-Range':'bytes '+start+'-'+end+'/'+n,'Accept-Ranges':'bytes','Content-Length':String(end-start+1),
      'Content-Type':response.headers.get('Content-Type')||'application/octet-stream'
    }});
  });
}
self.addEventListener('fetch',event=>{
  const {request}=event;
  if(request.method!=='GET') return;
  const u=new URL(request.url);
  u.search='';u.hash='';
  const key=u.href===self.registration.scope?index:u.href;
  if(!names.has(key)) return;
  event.respondWith((async()=>{
    const saved=await (await caches.open(cacheName)).match(key);
    if(!saved) return fetch(request);
    const range=request.headers.get('Range');
    return range?ranged(saved,range):saved;
  })());
});
