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
// Array position determines career progress. IDs stay with fighter art, moves and endings.
export const roster = [
 [0,'Ryan Garcia','Pocket Egg Enjoyer','Lightning Flurry','LRlRL',.92,10,1,[
  [0,'Ringside','The opening bell is still uploading. Ryan has already thrown three punches.'],
  [1,'Garcia','Can we run that back? My left hook was out of focus.'],
  [7,'Camera crew','We filmed at 240 frames a second. We got his elbow.']]],
 [1,'Sean Strickland','Based','Berserk Brawl','RLl+RL',.82,10,1,[
  [6,'Ringside','Sean has requested a microphone instead of a mouthguard.'],
  [0,'Strickland','Real quick, before we start, I have a couple of thoughts.'],
  [2,'Timekeeper','That was the longest three minutes of my life. Round one starts now.']]],
 [5,'Jake Paul','The Less Famous Paul','West Coast Overhand','rR+LlR',.70,13,2,[
  [6,'Ringside','A contract slides under the ropes. It has a thumbnail and a shocked face.'],
  [1,'Paul','Before we touch gloves, this round is sponsored by\u2026'],
  [7,'Referee','I\u2019m skipping this ad in five. Four. Three.']]],
 [2,'Jshock','The Timekeeper','Shock O Clock','LRr',.78,1,1,[
  [0,'Jshock','Hold up. Can the camera see my wrist?'],
  [6,'Jshock','You know what time it is?'],
  [7,'Your corner','His jabs barely hurt. Take one hit from the cringe rays to unlock your punch.']]],
 [3,'Asmongold','Roach King','Rationalize','',0,0,1,[
  [0,'Ringside','Asmongold has one question about tonight’s contract.'],
  [2,'Asmongold','Hold on. How am I supposed to use a mouse with these on?'],
  [1,'Your corner','His hands are down. Pick your shot.']],rationalize],
 [4,'Hasan Piker','Terrorist Sympathizer','Dog Zap','LrRL+lR',.75,11,2,[
  [0,'Ringside','A golden retriever has taken the best seat in the house.'],
  [6,'Piker','Chat, why is the remote in my glove?'],
  [7,'Your corner','Dog Zap hits you right in the feelings. Slip as shown to look away.']]],
 [6,'Clavicular','Groyper General','Super Mog','F+RlfrL',.68,12,2,[
  [0,'Ringside','Clavicular has called a timeout to adjust the overhead lighting.'],
  [6,'Clavicular','Two degrees to the left. Now my jaw has home-field advantage.'],
  [7,'Your corner','He keeps checking himself in the trophy. Trust the slip cue when he fakes.']]],
 [7,'Andrew Tate','Top G','Cigar Puff','l+RFfR+Lr',.62,14,2,[
  [6,'Ringside','Tate has changed into a smoking robe. The fire marshal is warming up.'],
  [6,'Tate','The cigar is complimentary. Clean air is in the premium tier.'],
  [7,'Your corner','Watch the smoke ring. Slip when he exhales.']]],
 [8,'Nick Fuentes','WANGHAF','Pepper Spray','fL+r+LRFl',.58,13,3,[
  [6,'Ringside','The referee has confiscated three microphones. He missed a pocket.'],
  [6,'Fuentes','Show me where the rules say I can\u2019t bring seasoning.'],
  [7,'Referee','That\u2019s pepper spray! Who signed off on this equipment check?']]],
 [9,'Sneako','Grifting Professional','Prayer Mat Sweep','F+R+lr+Lf+L+R',.55,15,3,[
  [6,'Ringside','Sneako steps into the ring in a white perahan tunban, carrying a rolled prayer mat.'],
  [6,'Sneako','Get the wide angle. I need the whole swing in the shot.'],
  [7,'Your corner','Watch the fringe. If he rolls his shoulder, get out of the way.']]]
].map(([id,name,title,special,pattern,wind,damage,lives,story,dialogue])=>({id,name,title,special,pattern,wind,damage,lives,story,dialogue}));

export const expertStart=roster.findIndex(r=>r.name==='Clavicular');
export function careerWins(saved){
 // Previous saves counted one additional win just before Expert.
 const wins=Number(saved.wins)|0;
 return Math.max(0,Math.min(roster.length,wins-Number(saved.careerVersion!==2&&wins>expertStart)));
}
