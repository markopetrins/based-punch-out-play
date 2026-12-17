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
