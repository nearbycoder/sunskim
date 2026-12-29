// These recordings are the same original performances used by the PC edition.
// No network or audio work before the first user gesture.
// Decode only the current score cue. Four full stereo buffers at 48 kHz
// would cost over 185 MiB on a phone. Leave time between pieces for ambience.
export const score=['starwake','driftglass','railglow','umbra'];
export const quietInterval=(grade,trips)=>72+(grade*23+trips*7)%77;
export class Sound {
  constructor(prefs) {
    this.prefs=prefs;
    this.buffers=new Map();
    this.loops=new Map();
    this.dustTime=this.step=0;
    this.asleep=false;
    this.nextMusic=this.nextCue=0;
  }
  unlock() {
    if (!window.AudioContext || (!this.prefs.music&&!this.prefs.sound)) return;
    try {
      if (!this.context) {
        const ctx=this.context=new AudioContext();
        const limiter=ctx.createDynamicsCompressor();
        limiter.threshold.value=-11;
        limiter.knee.value=8;
        limiter.ratio.value=5;
        this.master=ctx.createGain();
        this.master.gain.value=.74;
        this.master.connect(limiter).connect(ctx.destination);
        for (const key of ['brush','motor','dust','step','launch','scan','prize','ok','tap','error','jump']) {
          fetch('./assets/'+key+'.mp3').then(x=>x.arrayBuffer()).then(data=>ctx.decodeAudioData(data))
            .then(buffer=>{
              this.buffers.set(key,buffer);
              if (['brush','motor'].includes(key)) this.loop(key);
            }).catch(()=>{});
        }
      }
      this.asleep=false;
      if (this.context.state==='suspended') this.context.resume().catch(()=>{});
    } catch {}
  }
  sleep() {
    this.asleep=true;
    this.context?.suspend().catch(()=>{});
  }
  channel(name,volume,loop) {
    const ctx=this.context;
    if (!ctx || !this.buffers.has(name)) return;
    const voice=ctx.createBufferSource(), gain=ctx.createGain();
    voice.buffer=this.buffers.get(name);
    voice.loop=loop;
    gain.gain.value=volume;
    voice.connect(gain).connect(this.master);
    voice.start();
    return {voice,gain};
  }
  loop(key) { this.loops.set(key,this.channel(key,0,true)); }
  play(key,volume=.62) {
    if (this.prefs.sound && !this.asleep) this.channel(key,volume,false);
  }
  async cue() {
    if(this.loading||this.song) return;
    this.loading=true;
    const ctx=this.context;
    const key=score[this.nextCue++%score.length];
    try {
      const response=await fetch('./assets/'+key+'.mp3');
      if(!response.ok) throw Error('Cue unavailable');
      const data=await ctx.decodeAudioData(await response.arrayBuffer());
      if(!this.prefs.music) return;
      this.buffers.set(key,data);
      const song=this.song=this.channel(key,0,false);
      this.buffers.delete(key);
      song.key=key;
      song.voice.onended=()=>{
        song.voice.disconnect();
        song.gain.disconnect();
        if(this.song===song) {
          this.song=null;
          this.nextMusic=ctx.currentTime+(this.breakTime||90);
        }
      };
    } catch {this.nextMusic=ctx.currentTime+20;}
    finally {this.loading=false;}
  }
  event(type) {
    if (type==='dust') {
      const now=performance.now();
      if (now>this.dustTime) {this.play('dust',.16);this.dustTime=now+125;}
      return;
    }
    const name={full:'tap',core:'prize',sector:'prize',win:'prize',travel:'scan',
      error:'error',buy:'ok',grade:'prize',build:'ok',belt:'ok',ship:'launch',equip:'tap',scan:'scan',jump:'jump'}[type];
    if (name) this.play(name);
  }
  update(s,live) {
    const ctx=this.context;
    if (!ctx || this.asleep) return;
    const fx=this.prefs.sound&&live;
    const gain=(name,v,speed=1)=>{
      const loop=this.loops.get(name);
      if (!loop) return;
      if (loop.volume!==v) loop.gain.gain.setTargetAtTime(v,ctx.currentTime,.075);
      if (Math.abs((loop.speed||1)-speed)>.025) {
        loop.voice.playbackRate.setTargetAtTime(speed,ctx.currentTime,.09);
        loop.speed=speed;
      }
      loop.volume=v;
    };
    this.breakTime=quietInterval(s.grade,s.trips);
    if(this.prefs.music&&!this.song&&ctx.currentTime>=this.nextMusic) this.cue();
    if(this.song) {
      const song=this.song;
      const volume=this.prefs.music?(live?s.launch>3?.14:s.working?.245:.29:.15):0;
      if(song.volume!==volume) {
        song.volume=volume;
        song.gain.gain.setTargetAtTime(volume,ctx.currentTime,volume?.39:.045);
      }
    }
    gain('brush',fx&&s.working?.32:0,.93+(s.slot%4)*.093);
    gain('motor',fx&&(s.vehicle||s.flying)?.35:0,.78+s.velocity.length()*.034);
    const step=Math.floor(s.travel/.91);
    if (step!==this.step && fx && !s.vehicle && s.lift-s.floor<.04) this.play('step',.27);
    this.step=step;
  }
}
