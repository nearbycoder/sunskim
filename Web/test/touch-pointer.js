// Test-only synthetic contacts. Each finger starts at an actual hit-tested
// point. The browser does not natively capture untrusted pointer IDs, so
// emulate capture for that contact only and keep subsequent moves on its target.
export const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve));
export function assert(condition,message) { if(!condition) throw Error(message); }
const center=element=>{
  const b=element.getBoundingClientRect();
  return [b.left+b.width/2,b.top+b.height/2];
};

export function hands(mirror,sensitivity) {
  const world=document.querySelector('#world'),stick=document.querySelector('#stick');
  let id=150,walk,look,jump;
  const stats={buttons:0,presses:0,walks:0,looks:0,swipes:0,jumps:0,scrolls:0,captures:0,concurrent:0};
  const active=new Set();
  function point(element,x,y) {
    const top=document.elementFromPoint(x,y);
    return top===element||element.contains(top);
  }
  function down(element,x,y,capture=false) {
    assert(point(element,x,y),'Finger missed '+(element.id||element.dataset.press||element.dataset.act));
    const pointerId=id++,primary=active.size===0;
    active.add(pointerId);
    stats.concurrent=Math.max(stats.concurrent,active.size);
    let reserved=false;
    function dispatch(type,px=x,py=y) {
      assert(px>=0&&px<innerWidth&&py>=0&&py<innerHeight,'Finger moved outside the viewport');
      x=px;y=py;
      const held=type==='pointerdown'||type==='pointermove';
      element.dispatchEvent(new PointerEvent(type,{pointerId,pointerType:'touch',isPrimary:primary,
        bubbles:true,cancelable:true,clientX:x,clientY:y,pressure:held?.5:0,buttons:+held,
        button:type==='pointermove'?-1:0,detail:type==='click'?1:0,view:window}));
    }
    const original=element.setPointerCapture;
    if(capture) element.setPointerCapture=function(n) {
      if(n!==pointerId) return original.call(this,n);
      reserved=true;
      stats.captures++;
    };
    try {dispatch('pointerdown');} finally {if(capture) delete element.setPointerCapture;}
    assert(!capture||reserved,'Touch control did not request capture '+(element.id||element.dataset.press));
    return {move:(x,y)=>dispatch('pointermove',x,y),lift(click=false) {
      dispatch('pointerup');active.delete(pointerId);
      if(click) dispatch('click');
    }};
  }
  async function tap(name) {
    for(let t=0;t<30;t++) {
      const element=[...document.querySelectorAll('button[data-act]')].find(
        el=>el.dataset.act===name&&!el.disabled&&el.getClientRects().length);
      if(element) {
        const [x,y]=center(element);
        if(point(element,x,y)) {
          down(element,x,y).lift(true);
          stats.buttons++;
          await tick();
          return;
        }
        if(t===0||t===10) {
          element.scrollIntoView({block:'center',behavior:'instant'});
          stats.scrolls++;
        }
      }
      await tick();
    }
    throw Error('No reachable '+name+' button on '+document.body.dataset.screen);
  }
  function press(name,hold=false) {
    const b=document.querySelector('[data-press="'+name+'"]');
    assert(b&&!b.disabled&&b.getClientRects().length,'Missing '+name);
    const p=down(b,...center(b),true);
    stats.presses++;
    if(!hold) p.lift();
    return p;
  }
  function openSpot(side) {
    const candidates=[.71,.64,.81,.57,.87];
    for(const h of [.49,.56,.41,.61,.33]) for(const w of candidates) {
      const x=innerWidth*(side?1-w:w),y=innerHeight*h;
      if(point(world,x,y)) return [x,y];
    }
    throw Error('No area to drag the camera');
  }
  function steer(throttle,angle,fly) {
    if(!walk) {
      const [x,y]=center(stick);
      assert(mirror?x>.56*innerWidth:x<.44*innerWidth,'Wrong movement side');
      walk={x,y,contact:down(world,x,y,true)};
      stats.walks++;
    }
    const radius=Math.max(32,stick.offsetWidth*.36);
    walk.contact.move(walk.x,walk.y-throttle*radius);
    stats.swipes++;
    if(Math.abs(angle)>.0005) {
      const dx=angle*Math.min(700,Math.max(320,Math.min(innerWidth,innerHeight)))/(2.28*sensitivity);
      let x=(look?.x||0)+dx;
      if(!look||x<5||x>=innerWidth-5) {
        look?.contact.lift();
        const [ox,oy]=openSpot(mirror);
        look={x:ox,y:oy,contact:down(world,ox,oy,true)};
        stats.looks++;
        x=ox+dx;
      }
      look.x=Math.min(innerWidth-3,Math.max(3,x));
      look.contact.move(look.x,look.y);
    }
    if(fly&&!jump) {jump=press('jump',true);stats.jumps++;}
    else if(!fly&&jump) {jump.lift();jump=null;}
  }
  function release() {
    walk?.contact.lift();look?.contact.lift();jump?.lift();
    walk=look=jump=null;
    assert(!active.size,'Unreleased finger');
  }
  return {tap,press,steer,release,stats};
}
