let ctx, bus;
export function audioOn(enabled){
  if(!ctx && enabled){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    ctx=new Audio();bus=ctx.createGain();bus.connect(ctx.destination);
  }
  if(ctx){bus.gain.value=enabled?.36:0;if(enabled)ctx.resume().catch(()=>{});}
}
function note(hz,to,dur,level,type='sine',delay=0){
  if(!ctx||ctx.state!=='running')return;
  const osc=ctx.createOscillator(), gain=ctx.createGain(),t=ctx.currentTime+delay;
  osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(to,t+dur);
  gain.gain.setValueAtTime(level,t);gain.gain.exponentialRampToValueAtTime(.001,t+dur);
  osc.connect(gain);gain.connect(bus);osc.start(t);osc.stop(t+dur);
}
// Filtered noise and a pair of pitched distant voices make a short crowd swell.
let noise;
function cheer(level,seconds){
 if(!ctx||ctx.state!=='running'||!bus.gain.value)return;
 if(!noise){
  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
  const d=noise.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 }
 const source=ctx.createBufferSource(),band=ctx.createBiquadFilter(),gain=ctx.createGain();
 const t=ctx.currentTime;
 source.buffer=noise;
 band.type='bandpass';band.Q.value=1.4;
 band.frequency.setValueAtTime(460,t);
 band.frequency.linearRampToValueAtTime(1100,t+.13);
 band.frequency.linearRampToValueAtTime(590,t+seconds);
 gain.gain.setValueAtTime(.001,t);
 gain.gain.linearRampToValueAtTime(level,t+.125);
 gain.gain.exponentialRampToValueAtTime(.001,t+seconds);
 source.connect(band);band.connect(gain);gain.connect(bus);
 source.start(t);source.stop(t+seconds);
 note(385,548,seconds*.63,level*.052,'triangle',.1);
 note(517,609,seconds*.7,level*.042,'triangle',.15);
}
export function crowd(kind,b){
 if(kind==='down')cheer(.76,1.95);
 else if(kind==='perfect'||kind==='counter')cheer(.37,.82);
 else if(kind==='smash'||kind==='punch'&&b.chain>=2)cheer(.51,1.1);
 else if((kind==='hurt'||kind==='punch')&&Math.min(b.hp,b.rival)<=22)cheer(.32,.85);
}
export function sound(kind){
  switch(kind){
    case 'perfect':note(1040,1560,.25,.31);note(1560,2080,.32,.29,'sine',.08);break;
    case 'counter':note(430,160,.18,.4,'square');break;
    case 'pressure':note(112,72,.32,.38,'triangle');note(112,72,.3,.38,'triangle',.14);break;
    case 'select':note(440,880,.11,.25,'square');break;
    case 'cringe':note(1860,100,.35,.19,'sawtooth');note(845,60,.45,.24,'triangle');break;
    case 'sympathy':note(1100,120,.17,.2,'sawtooth');note(350,185,.32,.3,'square',.12);break;
    case 'warn':note(370,600,.14,.16,'square');break;
    case 'swing':case 'miss':note(290,49,.13,.18,'sawtooth');break;
    case 'block':note(124,58,.15,.33,'triangle');break;
    case 'punch':case 'hurt':case 'smash':case 'down':
      note(kind==='hurt'?97:185,30,kind==='punch'?.2:.4,.9);
      note(620,40,.13,.33,'sawtooth');break;
    case 'bell':note(830,828,1,.5);note(1245,1240,.7,.28);note(1860,1858,.75,.16);break;
    case 'victory':case 'loss':
      (kind==='victory'?[330,415,494,659,990]:[360,270,180,90]).forEach((hz,i)=>note(hz,hz,.45,.2,'square',i*.125));break;
  }
}

// Short arcade foley for the post-fight scenes. All route through the game mixer.
export function filmSound(cue){
 const chirp=(a,b,d=.12,v=.13,w='triangle',delay=0)=>note(a,b,d,v,w,delay);
 switch(cue){
  case 'flight':chirp(215,1800,.62,.15,'sawtooth');chirp(1600,80,1.4,.15,'triangle',.55);break;
  case 'crash':
   chirp(168,28,.54,.72,'triangle');chirp(348,44,.31,.35,'sawtooth');
   [1220,716,493,285,829,414].forEach((n,i)=>chirp(n,n*.26,.13,.12,'square',i*.09));break;
  case 'shutter':chirp(1600,160,.06,.12,'square');chirp(840,100,.08,.1,'square',.08);break;
  case 'mic':chirp(810,1220,.24,.09);break;
  case 'mute':chirp(480,55,.32,.18,'square');break;
  case 'cash':case 'message':case 'chime':case 'rise':
   [660,880,1320].forEach((n,i)=>chirp(n,n,.27,.15,'triangle',i*.09));break;
  case 'run':case 'club':
   (cue==='club'?[110,220,165,220]:[330,392,440,523])
    .forEach((n,i)=>chirp(n,n*1.02,.32,.16,'square',i*(cue==='run'?.16:.3)));break;
  case 'siren':chirp(490,820,.65);chirp(820,490,.65,.13,'triangle',.48);break;
  case 'bars':case 'click':case 'catch':
   [135,390,707].forEach(n=>chirp(n,n*.7,cue==='bars'?.46:.14,.15,'square'));break;
  case 'toss':chirp(110,710,.35,.12,'sawtooth');break;
  case 'splat':chirp(170,45,.2,.45);chirp(350,90,.09,.13,'sawtooth');break;
  case 'puff':case 'radio':chirp(740,210,.2,.1,'sawtooth');break;
  case 'laugh':
   // Three short falling notes with a quieter overtone for an arcade chuckle.
   [310,278,225].forEach((pitch,i)=>{
    chirp(pitch,pitch*.48,.16,.28,'triangle',i*.18);
    chirp(pitch*3,pitch*1.6,.12,.1,'sine',i*.18);
   });break;
  case 'jet':chirp(70,390,1.9,.21,'sawtooth');chirp(95,455,2,.17,'triangle',.2);break;
 }
}

// Ending songs: an MP3 per Expert Circuit bout, keyed by roster id. They play under
// the foley at a low level through the same mixer, so the sound toggle mutes them.
const songs={6:'clavicular',7:'tate',8:'fuentes',9:'sneako'};
const SONG_LEVEL=.55,FADE=.5;
const tracks=new Map();
let current=null;
function track(id){
 const name=songs[id];
 if(!name)return null;
 if(!tracks.has(id)){
  const el=new Audio('./assets/music/'+name+'.mp3');
  el.preload='auto';el.loop=false;
  tracks.set(id,{el,gain:null});
 }
 return tracks.get(id);
}
export function songLoad(id){track(id)}
export function songPlay(id){
 songStop(true);
 const t=track(id);
 if(!t||!ctx||!bus)return;
 if(!t.gain){
  try{t.gain=ctx.createGain();ctx.createMediaElementSource(t.el).connect(t.gain);t.gain.connect(bus)}
  catch{t.gain=null;return}
 }
 t.el.currentTime=0;
 t.gain.gain.cancelScheduledValues(ctx.currentTime);
 t.gain.gain.setValueAtTime(0,ctx.currentTime);
 t.gain.gain.linearRampToValueAtTime(SONG_LEVEL,ctx.currentTime+FADE);
 current=t;
 t.el.play().catch(()=>{});
}
export function songPause(paused){
 if(!current)return;
 if(paused)current.el.pause();else current.el.play().catch(()=>{});
}
export function songStop(immediate=false){
 const t=current;
 if(!t)return;
 current=null;
 if(immediate||!ctx||!t.gain){t.el.pause();return}
 const now=ctx.currentTime;
 t.gain.gain.cancelScheduledValues(now);
 t.gain.gain.setValueAtTime(t.gain.gain.value,now);
 t.gain.gain.linearRampToValueAtTime(0,now+FADE);
 setTimeout(()=>{if(current!==t)t.el.pause()},FADE*1000+60);
}
