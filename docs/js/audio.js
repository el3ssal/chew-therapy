"use strict";
// Synthesized chewing sounds via WebAudio: filtered noise bursts.
// Overlap-capped and gain-limited for hearing safety.
class AudioEngine {
  constructor(){ this.volume=.7; this.muted=false; this.ctx=null; this.active=0; this.maxOverlap=3; }
  init(){ if(!this.ctx){ try{ this.ctx=new (window.AudioContext||window.webkitAudioContext)();
    this.master=this.ctx.createGain(); this.master.gain.value=.9;
    const comp=this.ctx.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(this.ctx.destination);
  }catch(e){ console.warn("Audio unavailable",e); } } }
  setVolume(v){ this.volume=Math.max(0,Math.min(1,Number(v)||0)); }
  setMuted(m){ this.muted=!!m; }
  play(kind){
    if(this.muted) return; this.init(); if(!this.ctx) return;
    if(this.ctx.state==="suspended") this.ctx.resume();
    if(this.active>=this.maxOverlap) return;
    const presets={soft:[500,.16,.5],crunch:[1800,.12,.8],apple:[1200,.14,.7],carrot:[900,.15,.65],gum:[300,.22,.45]};
    const [freq,dur,level]=presets[kind]||presets.soft;
    const now=this.ctx.currentTime, len=Math.floor(this.ctx.sampleRate*dur);
    const buf=this.ctx.createBuffer(1,len,this.ctx.sampleRate), d=buf.getChannelData(0);
    for(let i=0;i<len;i++){ const t=i/len; d[i]=(Math.random()*2-1)*Math.pow(1-t,2)*(0.6+0.4*Math.sin(t*Math.PI*6)); }
    const src=this.ctx.createBufferSource(); src.buffer=buf;
    const filter=this.ctx.createBiquadFilter(); filter.type="bandpass"; filter.frequency.value=freq; filter.Q.value=.8;
    const gain=this.ctx.createGain(); gain.gain.setValueAtTime(this.volume*level*.6,now);
    gain.gain.exponentialRampToValueAtTime(.001,now+dur);
    src.connect(filter); filter.connect(gain); gain.connect(this.master);
    this.active++; src.onended=()=>{ this.active=Math.max(0,this.active-1); };
    src.start(now);
  }
}
window.AudioEngine=AudioEngine;
