// Test harness injected by test.py only. It substitutes the file picker and
// catches the fallback download so no operating-system dialogs are opened.
(async function test() {
  const mode = location.search.slice(1);
  const el = id => document.getElementById('transfer-'+id);
  const expect = (ok, why) => { if (!ok) throw Error(why); };
  const wait = t => new Promise(done => setTimeout(done, t));
  async function until(pred) {
    const start = performance.now();
    while (!pred()) {
      if (performance.now()-start > 115000) throw Error('Timeout, '+el('status').textContent);
      await wait(30);
    }
  }
  await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, {once:true}));
  const link = document.querySelector('[data-build="unreal"]');
  const base = new URL('.', document.querySelector('script[src$="download.js"]').src);
  const pack = await (await fetch(new URL('manifest.json',base))).json();
  let clicks=0, aborts=0, closes=0, byteCount=0, completed, picked=false;
  const parts=[];
  Object.defineProperty(window,'showSaveFilePicker',{value:mode==='blob'?undefined:async opts=>{
    picked=true;
    expect(opts.suggestedName===pack.name,'File picker name mismatch');
    return {async createWritable(){
      return {
        async write(block){
          byteCount+=block.byteLength;
          if(mode==='stream') parts.push(block);
        },
        async close(){closes++;completed=new Blob(parts);},
        async abort(){aborts++;}
      };
    }};
  }});
  document.addEventListener('click',event=>{
    if(event.target.id!=='transfer-save') return;
    event.preventDefault();
    const save=event.target;
    expect(save.download===pack.name&&save.href.startsWith('blob:'),'Unexpected download');
    clicks++;
    fetch(save.href).then(r=>r.blob()).then(b=>completed=b);
  },true);
  link.click();
  const dialog=document.getElementById('transfer');
  expect(dialog.open,'Transfer dialog did not open');
  await document.fonts.ready;
  expect(dialog.scrollWidth<=dialog.clientWidth+1,'Dialog overflow');
  if(mode==='cancel'){
    await until(()=>el('meter').value>0);
    el('dismiss').click();
    await until(()=>aborts===1);
    expect(!dialog.open&&!clicks&&!closes,'Cancelled download committed');
  } else if(mode==='corrupt'){
    await until(()=>!el('retry').hidden&&aborts===1);
    expect(el('save').hidden&&picked&&!clicks&&!closes&&byteCount===pack.parts[0].size,'Corrupt block written');
    expect(el('title').textContent==='Download interrupted','Missing readable error');
  } else {
    await until(()=>completed||!el('retry').hidden);
    expect(completed?.size===pack.size,'Wrong output size');
    expect(el('meter').value===pack.size&&el('amount').textContent.includes(' MB'),'Missing progress');
    expect(mode==='blob'?(!picked&&clicks===1&&!closes):(picked&&closes===1&&!clicks),'Wrong output mode');
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await completed.arrayBuffer())),
      b=>b.toString(16).padStart(2,'0')).join('');
    expect(hash===pack.sha256,'ZIP SHA-256 mismatch');
    console.log('ZIP HASH '+mode+' '+hash);
  }
  console.log('ZIP PASS '+mode);
})().catch(e=>console.log('ZIP FAIL '+String(e)));
