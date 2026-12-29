import {test,expect} from 'bun:test';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import inventory from '../runtime.json';

const scope='https://nearbycoder.github.io/sunskim/play/';
const url=name=>new URL(name,scope).href;
const dir=resolve(import.meta.dir,'../../docs/play');
const root=resolve(dir,'..');
const read=path=>readFileSync(resolve(dir,path));
const code=read('sw.js').toString('utf8');
const dig=data=>createHash('sha256').update(data).digest('hex');
function setup(fault,interrupt) {
  const handlers={},entries=new Map(),requests=[],calls=[];
  const self={registration:{scope},clients:{claim(){calls.push('claim');}},
    addEventListener:(kind,callback)=>handlers[kind]=callback};
  const caches={
    async keys() {return Array.from(entries.keys());},
    async open(name) {
      if(!entries.has(name)) entries.set(name,new Map());
      const store=entries.get(name);
      return {put(key,r) {store.set(key,r);},match(key){return store.get(key)?.clone();}};
    },
    async delete(k){return entries.delete(k);}
  };
  const network=async key=>{
    requests.push(key);
    if(typeof key!=='string'||!key.startsWith(url('../'))) throw Error('Unexpected request');
    const local=resolve(root,new URL(key).pathname.slice('/sunskim/'.length));
    expect(local.startsWith(root)).toBeTrue();
    if(interrupt) {
      const response=interrupt(key,requests.filter(v=>v===key).length);
      if(response) return response;
    }
    const bytes=fault&&key.includes(fault)?Buffer.of(0):readFileSync(local);
    return new Response(bytes,{status:200});
  };
  const result=new Function('self','caches','fetch','crypto',code+'\nreturn {FILES,BUILD_ID};')(self,caches,network,crypto);
  async function task(name) {
    let promise;
    handlers[name]({waitUntil:p=>{promise=p;}});
    return promise;
  }
  async function get(path,options={}) {
    let result;
    handlers.fetch({request:new Request(url(path),options),respondWith:p=>{result=p;}});
    return result;
  }
  return {...result,calls,entries,requests,task,get};
}

test('the manifest is installable, relative to the public subdirectory and has safe maskable art',()=>{
  const m=JSON.parse(read('manifest.webmanifest'));
  expect(url(m.scope)).toBe(scope);
  expect(url(m.start_url)).toBe(scope);
  expect(m.icons.map(i=>i.sizes)).toContain('192x192');
  expect(m.icons.some(i=>i.sizes==='512x512'&&i.purpose==='maskable')).toBeTrue();
  for(const icon of m.icons) {
    const raw=read(icon.src);
    expect(raw.readUInt32BE(16)+'x'+raw.readUInt32BE(20)).toBe(icon.sizes);
  }
});
test('the worker installs a byte-verified snapshot and serves the entire campaign offline',async()=>{
  const test=setup(),files=new Set(test.FILES.map(([p])=>p));
  for(const name of inventory.shared) expect(files.has('../assets/'+name)).toBeTrue();
  for(const name of inventory.play) expect(files.has('./'+name)).toBeTrue();
  test.entries.set('sunskim-vesper-obsolete',new Map());
  test.entries.set('another-project',new Map());
  await test.task('install');
  expect(test.calls).toBeEmpty();
  expect(test.entries.has('sunskim-vesper-obsolete')).toBeTrue();
  await test.task('activate');
  expect(test.entries.has('sunskim-vesper-obsolete')).toBeFalse();
  expect(test.entries.has('another-project')).toBeTrue();
  expect(test.calls).toEqual(['claim']);
  const count=test.requests.length;
  expect(count).toBe(files.size);
  for(const [path,hash] of test.FILES) {
    const r=await test.get(path+'?v=200');
    expect(r.status).toBe(200);
    expect(dig(Buffer.from(await r.arrayBuffer()))).toBe(hash);
  }
  expect(await (await test.get('./?homescreen=1')).text()).toBe(read('index.html').toString());
  const audio='./assets/driftglass.mp3';
  for(const [range,status,size] of [['bytes=5-12',206,8],['bytes=-29',206,29],['bytes=200000000-',416,0]]) {
    const partial=await test.get(audio,{headers:{Range:range}});
    expect(partial.status).toBe(status);
    expect((await partial.arrayBuffer()).byteLength).toBe(size);
  }
  expect(await test.get('../')).toBeUndefined();
  expect(await test.get('./game.js',{method:'POST'})).toBeUndefined();
  expect(test.requests.length).toBe(count);
});
test('a mismatched download cannot replace an older complete install',async()=>{
  const x=setup('/fleet.bin');
  x.entries.set('sunskim-vesper-live',new Map([['save','untouched']]));
  await expect(x.task('install')).rejects.toThrow('changed');
  expect(x.entries.get('sunskim-vesper-live').get('save')).toBe('untouched');
  expect(x.entries.has('sunskim-vesper-'+x.BUILD_ID)).toBeFalse();
  expect(x.calls).toBeEmpty();
  expect(x.requests.filter(key=>key.includes('/fleet.bin'))).toHaveLength(1);
});
test('a transient gateway error, a dropped request and a broken stream each retry one file',async()=>{
  const x=setup(null,(key,n)=>{
    if(n!==1) return;
    if(key.includes('game.js?')) return new Response('busy',{status:503});
    if(key.includes('fleet.bin?')) throw new TypeError('network');
    if(key.includes('game.css?')) return {status:200,clone(){return {async arrayBuffer(){throw Error('dropped');}};}};
  });
  await x.task('install');
  expect(x.requests.length).toBe(x.FILES.length+3);
  for(const file of ['game.js','fleet.bin','game.css']) {
    expect(x.requests.filter(key=>key.includes(file+'?'))).toHaveLength(2);
    const data=await (await x.get('./'+(file==='fleet.bin'?'assets/':'')+file)).arrayBuffer();
    const expected=read(file==='fleet.bin'?'assets/'+file:file);
    expect(dig(Buffer.from(data))).toBe(dig(expected));
  }
});
test('a persistent outage cannot promote an incomplete campaign',async()=>{
  const x=setup(null,key=>key.includes('game.js?')?new Response(null,{status:502}):undefined);
  x.entries.set('sunskim-vesper-live',new Map());
  await expect(x.task('install')).rejects.toThrow('Missing campaign file');
  expect(x.requests.filter(key=>key.includes('game.js?'))).toHaveLength(2);
  expect([...x.entries.keys()]).toEqual(['sunskim-vesper-live']);
  expect(x.calls).toBeEmpty();
});
