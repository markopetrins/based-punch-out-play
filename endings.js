// The jet clears the runway before the cut to Asmongold's stream.
export const streamCut=11;

// Seconds, speaker and caption. Times are also used for the reduced-motion cuts.
export const endings=[
 ['Camera ready',5.4,[
  [0,'Ringside','Garcia checks the slow-motion replay.'],
  [2.2,'Garcia','Good news. My hair stayed in focus.']]],
 ['Last word',5.6,[
  [0,'Strickland','Real quick, let me explain what happened.'],
  [2.6,'Timekeeper','That mic’s been off since round one.']]],
 ['Special delivery',9,[
  [0,'Ringside','Jshock has left the building.'],
  [2.25,'Cuffem','Chat, hold on. Y’all hear that?'],
  [3.75,'Ringside','He’s entered another one.'],
  [5.5,'Cuffem','you good my gangsta'],
  [7.6,'Jshock','…my watch.']]],
 ['Back on stream',12,[
  [0,'Asmongold','“Bro, you didn’t even fight.” Yeah. I know.'],
  [2.7,'Asmongold','Chat, what’s it called? An appearance fee.'],
  [5.3,'Asmongold','Did I appear?'],
  [6.9,'Asmongold','I appeared. They paid me.'],
  [9.1,'Asmongold','Now I’m getting paid to watch it. Play that back.']]],
 ['Chat, we’re airborne',streamCut+3.75,[
  [0,'Piker','Asmongold! Come get your mods!'],
  [2.2,'Ringside','A squad of cockroaches escorts Hasan out of the ring.'],
  [4.4,'Piker','Asmongold, how did they get badges?'],
  [6.6,'Gate agent','Deportation flight to Turkey. Last call for Mr. Piker.'],
  [8.7,'Piker','Asmongold! They gave me a middle seat!'],
  [streamCut,'Asmongold','A middle seat?'],
  [streamCut+1.375,'Asmongold','Ha! Dude, my mods got first class!']]],
 ['Paid promotion',5.4,[
  [0,'Paul','This knockout was brought to you by…'],
  [2.4,'Referee','Skip ad.']]],
 ['Second wind',11.8,[
  [0,'Ringside','You call for the medics and kneel beside Clavicular.'],
  [1.75,'Ringside','You give him Narcan.'],
  [3.6,'Clavicular','Thanks, man. You saved me.'],
  [5.85,'Ringside','Later, he heads out of the ring.'],
  [8.5,'Clavicular','Think they’ll let me in with gloves on?']]],
 ['The velvet rope',10.2,[
  [0,'Ringside','Two police officers pick Tate up off the canvas.'],
  [2.75,'Tate','Finally. My private escort.'],
  [5.3,'Officer','Right this way, sir.'],
  [7.35,'Ringside','The VIP room at the county jail has bars.']]],
 ['Ground round',10.5,[
  [0,'Ringside','Fuentes gets back on his feet.'],
  [2.3,'Fuentes','I thought we settled our beef.'],
  [4.7,'Your corner','You brought a whole pound of it.'],
  [7.65,'Ringside','One last delivery on his way out.']]],
 ['One-way ticket',12,[
  [0,'Ringside','Two ICE agents lift Sneako off the canvas.'],
  [2.8,'Sneako','Are we going to the post-fight interview?'],
  [5.6,'Agent','We’re going to the airport.'],
  [8.5,'Ringside','ICE deports Sneako. His livestream stays on.'],
  [10.4,'Live chat','Bro’s on airplane mode.']]]
].map(([title,duration,captions])=>({title,duration,captions}));

// One-shot sound events. The playback clock consumes each cue only once.
const cues=[
 [[2.2,'shutter'],[3.35,'shutter']],[[1.3,'mic'],[2.6,'mute']],
 [[.05,'flight'],[2.25,'message'],[3.75,'crash'],[4.35,'splat'],[7.65,'click']],[[.15,'message'],[5.95,'click'],[7.25,'cash'],[11.5,'click']],
 [[.4,'radio'],[2.2,'run'],[4.4,'run'],[6.6,'chime'],[8.7,'jet'],[streamCut,'click'],[streamCut+1.375,'laugh']],
 [[1,'cash'],[2.4,'mute']],
 [[1.9,'puff'],[3.6,'rise'],[8.5,'club'],[9.7,'club'],[10.9,'club']],
 [[.3,'siren'],[2.35,'click'],[5.3,'siren'],[8.4,'bars']],
 [[1.4,'rise'],[5.4,'toss'],[6.15,'splat'],[8,'toss'],[8.75,'splat']],
 [[.4,'radio'],[2.5,'click'],[5.6,'chime'],[8.5,'jet'],[10.4,'message']]
];
export function movieTime(id,t,reduced=false){
 const {duration,captions}=endings[id];
 let index=0;
 while(index+1<captions.length&&captions[index+1][0]<=t)index++;
 const [at,speaker,line]=captions[index];
 const until=captions[index+1]?.[0]??duration;
 return {index,speaker,line,frame:reduced?(at+until)/2:Math.floor(t*24)/24,done:t>=duration};
}
export function clock(id,reduced){
 let elapsed=0,next=0,frame=-1;
 return function advance(dt){
  elapsed+=dt;
  const state=movieTime(id,elapsed,reduced),sounds=[];
  while(next<cues[id].length&&cues[id][next][0]<=elapsed)sounds.push(cues[id][next++][1]);
  const changed=frame!==state.frame;
  frame=state.frame;
  return {...state,changed,sounds,progress:Math.min(1,elapsed/endings[id].duration)};
 };
}
