// A storyboard beat is [sprite pose, speaker, caption]. All dialogue is fictional.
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
 ['Rocky Balboa','The Italian Stallion','Stallion Bolt','LrRL+lR',.75,11,2,[
  [0,'Ringside','Rocky took the stairs to the arena. The arena is on the ground floor.'],
  [6,'Balboa','So I went back up. Felt wrong to waste a good staircase.'],
  [7,'Your corner','He\u2019s on his third training montage. Finish this before the fourth.']]],
 ['Jake Paul','The Problem Child','West Coast Overhand','rR+LlR',.70,13,2,[
  [6,'Ringside','A contract slides under the ropes. It has a thumbnail and a shocked face.'],
  [1,'Paul','Before we touch gloves, this round is sponsored by\u2026'],
  [7,'Referee','I\u2019m skipping this ad in five. Four. Three.']]],
 ['Manny Pacquiao','The Southpaw Legend','Lightning Flurry','l+Rr+LLr',.64,11,2,[
  [0,'Ringside','Manny\u2019s corner wheels in a karaoke machine.'],
  [6,'Pacquiao','Pick a song. I\u2019ll take the high notes.'],
  [7,'Your corner','You\u2019re on percussion. Try to dodge the beat.']]],
 ['Canelo Alvarez','Pound for Pound','Iron Knockout','rLl+Rr+L',.63,14,2,[
  [1,'Ringside','The judges have been handed menus. Apparently this is a cookout.'],
  [0,'Canelo','How do you like your ribs?'],
  [7,'Your corner','Attached. Tell him attached.']]],
 ['Clavicular','The Genetic Freak','Super Mog','F+RlfrL',.68,12,2,[
  [0,'Ringside','Clavicular has called a timeout to adjust the overhead lighting.'],
  [6,'Clavicular','Two degrees to the left. Now my jaw has home-field advantage.'],
  [7,'Your corner','He keeps checking himself in the trophy. Watch for the switch.']]],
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
].map(([name,title,special,pattern,wind,damage,lives,story],id)=>({id,name,title,special,pattern,wind,damage,lives,story}));
