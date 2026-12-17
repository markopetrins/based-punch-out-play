// A storyboard beat is [sprite pose, speaker, caption]. All dialogue is fictional.
// End time, expression, speaker and line. The dialogue clock starts at contact.
const rationalize=[
 [2.1,4,'Asmongold','Wait. Wait, wait, wait. Time out.'],
 [4.8,5,'Asmongold','What the hell am I even doing here?'],
 [7.2,8,'Asmongold','Okay, so I hit you back. Then what?'],
 [8.9,9,'You','I hit you again.'],
 [12,6,'Asmongold','Right. So the better I do, the longer I have to be here.'],
 [14.6,7,'Asmongold','That’s literally pointless. I’m going home.']
];
export const roster = [
 ['Ryan Garcia','Speedster','Lightning Flurry','LRlRL',.92,10,1,[
  [0,'Ringside','The opening bell is still uploading. Ryan has already thrown three punches.'],
  [1,'Garcia','Can we run that back? My left hook was out of focus.'],
  [7,'Camera crew','We filmed at 240 frames a second. We got his elbow.']]],
 ['Sean Strickland','Brawler','Berserk Brawl','RLl+RL',.82,10,1,[
  [6,'Ringside','Sean has requested a microphone instead of a mouthguard.'],
  [0,'Strickland','Real quick, before we start, I have a couple of thoughts.'],
  [2,'Timekeeper','That was the longest three minutes of my life. Round one starts now.']]],
 ['Floyd Mayweather','The Defensive King','Check Hook Blitz','RrL+Rr',.76,11,1,[
  [0,'Ringside','Tonight\u2019s purse includes a small fee for every punch that misses.'],
  [6,'Mayweather','I take cash, card, and desperate swings.'],
  [1,'Your corner','Aim carefully. We parked in a paid lot.']]],
 ['Asmongold','The Streamer','Rationalize','',0,0,1,[
  [0,'Ringside','Asmongold has one question about tonight’s contract.'],
  [2,'Asmongold','Hold on. How am I supposed to use a mouse with these on?'],
  [1,'Your corner','His hands are down. Pick your shot.']],rationalize],
 ['Hasan Piker','The Livestreamer','Dog Zap','LrRL+lR',.75,11,2,[
  [0,'Ringside','A golden retriever has taken the best seat in the house.'],
  [6,'Piker','Chat, why is the remote in my glove?'],
  [7,'Your corner','Dog Zap hits you right in the feelings. Slip as shown to look away.']]],
 ['Jake Paul','The Problem Child','West Coast Overhand','rR+LlR',.70,13,2,[
  [6,'Ringside','A contract slides under the ropes. It has a thumbnail and a shocked face.'],
  [1,'Paul','Before we touch gloves, this round is sponsored by\u2026'],
  [7,'Referee','I\u2019m skipping this ad in five. Four. Three.']]],
 ['Clavicular','The Genetic Freak','Super Mog','F+RlfrL',.68,12,2,[
  [0,'Ringside','Clavicular has called a timeout to adjust the overhead lighting.'],
  [6,'Clavicular','Two degrees to the left. Now my jaw has home-field advantage.'],
  [7,'Your corner','He keeps checking himself in the trophy. Trust the slip cue when he fakes.']]],
 ['Andrew Tate','Top G','Cigar Puff','l+RFfR+Lr',.62,14,2,[
  [6,'Ringside','Tate has changed into a smoking robe. The fire marshal is warming up.'],
  [6,'Tate','The cigar is complimentary. Clean air is in the premium tier.'],
  [7,'Your corner','Watch the smoke ring. Slip when he exhales.']]],
 ['Nick Fuentes','The Rookie Agitator','Pepper Spray','fL+r+LRFl',.58,13,3,[
  [6,'Ringside','The referee has confiscated three microphones. He missed a pocket.'],
  [6,'Fuentes','Show me where the rules say I can\u2019t bring seasoning.'],
  [7,'Referee','That\u2019s pepper spray! Who signed off on this equipment check?']]],
 ['Sneako','The Speedy Rookie','Prayer Mat Sweep','F+R+lr+Lf+L+R',.55,15,3,[
  [6,'Ringside','Sneako steps into the ring in a white perahan tunban, carrying a rolled prayer mat.'],
  [6,'Sneako','Get the wide angle. I need the whole swing in the shot.'],
  [7,'Your corner','Watch the fringe. If he rolls his shoulder, get out of the way.']]]
].map(([name,title,special,pattern,wind,damage,lives,story,dialogue],id)=>({id,name,title,special,pattern,wind,damage,lives,story,dialogue}));

export const expertStart=roster.findIndex(r=>r.name==='Clavicular');
export function careerWins(saved){
 // Previous saves counted one additional win just before Expert.
 const wins=Number(saved.wins)|0;
 return Math.max(0,Math.min(roster.length,wins-Number(saved.careerVersion!==2&&wins>expertStart)));
}
