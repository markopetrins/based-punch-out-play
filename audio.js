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
export function sound(kind){
  switch(kind){
    case 'select':note(440,880,.11,.25,'square');break;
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
