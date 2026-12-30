// The outer page survives every offline reload. Count its animation callbacks
// without wrapping the game loop, reading WebGL pixels or changing the clock.
// Report tenths of milliseconds, the precision of this browser's timestamps.
function measureShift() {
  let mode='sweep',previous='',stamp=null,request,canvas,origin;
  const phases=new Map();
  const playing=p=>p==='sweep'||p==='delivery';
  function observe(now) {
    if(stamp!==null) {
      // Keep the interval entering a menu and the one leaving it with the menu.
      // Count shuttle starts and stops with deliveries at both boundaries.
      const phase=playing(mode)&&!playing(previous)?previous:
                  mode==='sweep'&&previous==='delivery'?'delivery':mode;
      let record=phases.get(phase);
      if(!record) {
        record={ticks:{},minWidth:0,maxWidth:0,slowest:[]};
        phases.set(phase,record);
      }
      const gap=Math.round((now-stamp)*10);
      assert(gap>0,'Animation clock stopped');
      record.ticks[gap]=(record.ticks[gap]||0)+1;
      if(gap>250) {
        // Keep timestamps for up to three of the longest gaps per phase.
        const slow=record.slowest;
        slow.push([gap,Math.round(stamp-origin)]);
        slow.sort((a,b)=>b[0]-a[0]);
        if(slow.length>3) slow.pop();
      }
      if(playing(phase)) {
        if(!canvas?.isConnected||canvas.ownerDocument!==doc()) canvas=q('#world');
        const width=canvas.width;
        record.minWidth=Math.min(record.minWidth||width,width);
        record.maxWidth=Math.max(record.maxWidth,width);
      }
    }
    stamp=now;previous=mode;
    request=requestAnimationFrame(observe);
  }
  return {
    phase(name) {mode=name;},
    begin() {
      assert(win().innerWidth===1920&&win().innerHeight===1080,'Unexpected game viewport');
      origin=performance.now();
      request=requestAnimationFrame(observe);
    },
    flush(grade,done) {
      if(done) cancelAnimationFrame(request);
      for(const [phase,row] of phases) report('event',{kind:'frames',grade,phase,...row});
      phases.clear();
    }
  };
}
