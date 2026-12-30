// Use a second connection from the test page, without patching the game
// or changing its data. Keep reads ahead of the pending writer for long
// enough to try a second selection, Back, and an immediate offline reload.
async function replacementRoute() {
  const db=await new Promise((resolve,reject)=>{
    const request=indexedDB.open('sunskim:web:2');
    request.onupgradeneeded=()=>request.transaction.abort();
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
  const pick=name=>click('[data-act="'+name+'"]');
  async function replace(name,page,success) {
    const blocked=db.transaction('campaign','readonly'),store=blocked.objectStore('campaign');
    let release=false,reads=0;
    const deadline=performance.now()+8000;
    function block() {
      if(release||performance.now()>deadline) return;
      store.count().onsuccess=()=>{reads++;block();};
    }
    block();
    try {
      await until(()=>reads>0,'queued read');
      pick(name);
      await wait(300);
      assert(screenIs(page)&&q('#shade').getAttribute('aria-busy')==='true',
        name+' returned before the storage commit');
      assert(text('toast').includes('Saving on this device'),'Missing progress');
      press('Escape');
      pick(name);
      assert(screenIs(page)&&!text('toast').includes(success)&&performance.now()<deadline,
        name+' navigated while saving');
    } finally {
      release=true;
    }
    await until(()=>screenIs('game'),'release after '+name);
    assert(!q('#shade').hasAttribute('aria-busy')&&text('toast')===success,'Missing save confirmation');
    // Do not give the page an extra frame for storage to catch up.
    await load(true);
    click('.start');
    await until(()=>screenIs('game'),'offline startup');
    console.log('SUNTEST CHECKPOINT '+name+' committed before reload after '+reads+' held reads');
  }
  try {
    press('KeyP');pick('files');
    const source=await exportFile();
    const {data,terrain}=JSON.parse(source);
    assert(data.cleaned>0&&data.credits>0,'Need progress for the reset test');
    press('Escape');pick('reset');
    await replace('restart','reset','New shift started');
    assert(number('load')===0&&number('credits')===0,'Reset was not saved');
    press('KeyP');pick('files');
    chooseFile(source);
    await until(()=>screenIs('accept'),'import confirmation');
    await replace('accept','accept','Campaign imported');
    assert(number('credits')===data.credits&&number('load')===data.load,'Imported shift lost after reload');
    press('KeyP');pick('files');
    const saved=JSON.parse(await exportFile());
    for(const k of ['cleaned','credits','load','sent','trips','grade','ranks','found','fees','lines','relays'])
      assert(JSON.stringify(saved.data[k])===JSON.stringify(data[k]),'Campaign changed '+k);
    assert(JSON.stringify(saved.terrain)===JSON.stringify(terrain),'Restored glass changed');
    press('Escape');press('Escape');
    assert(screenIs('game'),'Did not return to the shift');
  } finally {
    db.close();
  }
}
