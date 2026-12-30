// Outside the worker scope. The live release restores its first full delivery
// from IndexedDB with the server refusing all requests for game resources.
async function workshopPlans() {
  const viewport=[[320,568],[375,812],[390,844],[620,1024],[768,1024],[960,540],[1024,620],
    [1280,720],[1366,768],[1440,900],[1920,1080]];
  const width=player.width,height=player.height;
  const tick=()=>new Promise(done=>win().requestAnimationFrame(done));
  const byAction=act=>q('[data-act="'+act+'"]');
  let taps=0,panels=0;
  function hit(el) {
    assert(el&&!el.disabled,'Missing workshop action');
    el.scrollIntoView({block:'center',behavior:'instant'});
    const r=el.getBoundingClientRect(),x=r.left+r.width/2;
    assert(r.width>=44&&r.height>=44,'Small target '+el.dataset.act+' '+r.width+' x '+r.height);
    for(const y of [r.top+7,r.top+r.height/2,r.bottom-7]) {
      const target=doc().elementFromPoint(x,y)?.closest('button');
      assert(target===el,'Missed '+el.dataset.act+' at '+player.width+' x '+player.height+' on '+target?.dataset.act);
      taps++;
    }
    return el;
  }
  function limits(el) {
    assert(el.scrollWidth<=el.clientWidth+1,'Horizontal overflow at '+player.width+' on '+(el.id||el.className||el.textContent.slice(0,18))+' '+el.scrollWidth+' / '+el.clientWidth);
  }
  function checkQuote() {
    const fit=q('[data-act^="fit:"]');
    assert(fit?.textContent.includes('Fit 3 ranks')&&fit.textContent.includes('4,626'),'Unexpected fitted cost '+fit?.textContent);
    assert(q('.next-plan .until')?.textContent.includes('Split broom'),'Missing next blueprint distance');
    assert(q('.workbar strong')?.textContent.includes('3 ready'),'Preview spent ranks');
    assert(doc().querySelectorAll('.tune').length===12,'Missing track');
    return fit;
  }
  try {
    press('KeyQ');
    assert(screenIs('shop'),'Unable to open Workshop');
    await doc().fonts.ready;
    for(const [w,h] of viewport) {
      player.width=w;player.height=h;
      await tick();await tick();
      const allocations=new Set();
      for(let i=0;i<4;i++) {
        const id='priority:'+i;
        hit(byAction(id)).click();
        await tick();
        assert(byAction(id).getAttribute('aria-pressed')==='true','Priority not selected');
        const fit=checkQuote();
        allocations.add(q('.fit-quote small').textContent);
        for(const el of doc().querySelectorAll('#contents,.priorities,.priorities button,.next-plan,.fit-plan,.fit-quote,.fit-quote button,.tune,.workbar')) limits(el);
        hit(fit);panels++;
      }
      assert(allocations.size===4,'First three ranks must give four distinct previews');
      for(const item of doc().querySelectorAll('.tune,.workbar button')) hit(item);
    }
    player.width=width;player.height=height;await tick();await tick();
    hit(byAction('priority:1')).click();
    hit(checkQuote()).click();
    assert(!q('[data-act^="fit:"]')&&q('.workbar strong')?.textContent.includes('0 ready'),'Fit remains payable');
    press('Escape');await tick();
    assert(screenIs('game')&&number('credits')===1574,'Expected 1,574 credits after Wide passes');
    press('KeyP');click('[data-act="files"]');
    const {data}=JSON.parse(await exportFile());
    assert(data.credits===1574&&String(data.ranks)==='2,1,0,0,0,0,0,0,0,0,0,0','Exported plan allocation mismatch');
    press('Escape');press('Escape');
    console.log('SUNTEST CHECKPOINT workshop | '+panels+' previews, '+taps+' tap points, 4,626 credits spent, 1,574 saved');
  } finally {
    player.width=width;player.height=height;
  }
}
