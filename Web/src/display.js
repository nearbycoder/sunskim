// Schedule against the target cadence. Animate using only the time between
// actual draws. A late callback cannot spend the same time again next frame.
export class DrawClock {
  constructor() {this.reset(0,0);}
  reset(now,limit) {
    this.period=limit?1000/limit:0;
    this.painted=now;
    this.due=now+this.period;
  }
  advance(now) {
    const seconds=(now-this.painted)*.001;
    if(seconds<=0||now+.45<this.due) return 0;
    const late=now-this.due;
    // Match a nearly exact refresh interval (e.g. 59.94 Hz at a 30 cap).
    // Preserve fractional phase on other displays. After a missed frame
    // start fresh, without issuing a burst of catch-up draws.
    if(late<.45||late>=this.period-.45) this.due=now;
    this.due+=this.period;
    this.painted=now;
    return seconds;
  }
}

// Count completed draws in a short time window. This also measures unequal
// intervals, such as 90 draws per second on a 120 Hz screen.
export class FrameMeter {
  constructor() {this.reset();}
  reset() {this.frames=0;this.time=0;this.fps=0;}
  advance(seconds) {
    this.frames++;
    this.time+=seconds;
    if(this.time>=.5) {
      this.fps=this.frames/this.time;
      this.time=this.frames=0;
    }
    return this.fps;
  }
}

export function adaptiveScale(current,limit,fps,cap) {
  // A steady 30 fps at a player's 30 fps limit is meeting the budget.
  const target=Math.min(60,cap||60);
  if(fps<Math.min(44,target*.85)) return Math.max(.61,current-.14);
  if(fps>target*57/60) return Math.min(limit,current+.07);
  return current;
}
