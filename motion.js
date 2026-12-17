import {pose} from './boxers.js';
const clip=t=>Math.max(0,Math.min(1,t));
export function ease(t){t=clip(t);return t*t*(3-2*t)}
// Poses are sampled on a 60 Hz grid. Force is the glove's travel to the target.
// Hold contact across multiple ticks before returning to the same guard.
export function key(t,points){
 for(let i=2;i<points.length;i+=2){
   if(t<=points[i])return points[i-1]+(points[i+1]-points[i-1])*ease((t-points[i-2])/(points[i]-points[i-2]));
 }
 return points.at(-1);
}
const jab=[0,0,2,0,4,.56,5,1,7,1,10,.53,14,0];
const upper=[0,0,5,0,8,.33,10,1,14,1,21,.42,26,0];
export function fighterMotion(b,still=false){
 const t=Math.floor(b.elapsed*60)/60,foe=b.foe.id;
 const a=pose(),h=pose(),osc=still?0:Math.sin(t*(6+foe%3*.56));
 const enemyDown=b.state==='knockdown'||b.state==='end'&&b.win;
 const playerDown=b.state==='floor'||b.state==='end'&&!b.win&&b.hp===0;
 const age=(b.duration-b.left);
 const wind=b.state==='wind',strike=b.state==='strike';
 const sign=b.fromLeft?-1:1;
 a.side=sign;
 a.pull=wind?ease(age/.16)*(1-ease((.13-b.left)/.13)):0;
 if(wind&&b.feint)a.pull*=1-ease((b.foe.wind*.77+.14-b.left)/.14);
 a.force=wind?key(.117-b.left,[0,0,.06,.21,.117,1]):
  strike?key(age,[0,1,.055,1,.14,.57,.23,0]):0;
 a.special=b.special;a.high=!b.low;a.hook=b.special||b.low;
 a.hurt=b.hit>0?key(b.hitTime-b.hit,[0,.38,.052,1,b.hitTime*.55,.84,b.hitTime,0]):0;
 a.dizzy=b.state==='open'?ease(age/.12)*ease(b.left/.15)*(1-a.hurt):0;
 a.block=Math.max(0,(b.parry||0)/.12);
 a.bob=osc*2.5;a.blink=t%3.15<.08;
 a.hip=osc*2+sign*(a.pull*12-a.force*7)+a.hurt*b.impactSide*5;
 a.step=a.pull*5-a.force*3;
 a.sink=2+osc*1.7+a.pull*8+a.force*(b.low?18:8)+a.dizzy*6;
 a.lean=sign*(.16*a.pull-.14*a.force)+a.hurt*b.impactSide*.13+a.dizzy*osc*.09;
 a.turn=sign*(a.pull-.85*a.force);
 a.tilt=-a.lean*.45+a.hurt*b.impactSide*.28+osc*a.dizzy*.17;
 a.nod=a.hurt*(b.lastHigh?-8:8)+a.dizzy*6;
 a.x=6+a.hip;a.y=189+a.sink;
 const swing=b.swing?Math.floor((b.swingTime-b.swing)*60+.0001):0;
 h.side=b.arm==='jab'?-1:1;
 h.power=b.arm==='power';h.high=b.high;h.hook=!b.high;
 h.force=key(swing,h.power?upper:jab);
 h.pull=key(swing,h.power?[0,0,4,1,9,0]:[0,0,2,.44,5,0]);
 h.hurt=b.hurt>0&&!b.blocked?key(.29-b.hurt,[0,.3,.055,1,.14,.81,.29,0]):0;
 h.block=b.blockDepth;
 h.hip=b.slip*18;h.step=3+Math.abs(b.slip)*4;
 h.bob=-osc*2;
 const slip=b.slip,duck=b.crouch;
 h.turn=.45-1.05*h.side*h.force+h.side*h.pull*.45;
 h.lean=slip*.36+.08-osc*.02+h.hurt*sign*.21-h.side*h.force*.12;
 h.tilt=-h.lean*.38+h.hurt*sign*.23;
 h.nod=duck*8+h.pull*4-h.force*6+h.hurt*6;
 h.x=-26+slip*42+Math.abs(slip)*21+osc*2+h.force*(21-h.side*18)-h.pull*8;
 h.y=305+duck*54+Math.abs(slip)*15-osc*2-h.force*(b.high?52:9)+h.pull*10+h.hurt*13;
 // Solve targets in the rotating ribcage's local coordinate system.
 function aim(p,x,y){
   const dx=x-p.x,dy=y-p.y;
   p.tx=dx*Math.cos(p.lean)+dy*Math.sin(p.lean);
   p.ty=-dx*Math.sin(p.lean)+dy*Math.cos(p.lean);
 }
 const target=[a.x+h.side*8, b.high?98:161];
 const incoming=[-15+sign*6,b.low?266:205];
 aim(h,...target);aim(a,...incoming);
 if(b.state==='knockdown')h.x-=ease(age/.32)*46;
 h.win=b.state==='end'&&b.win?ease(b.finishTime/.3):0;
 if(h.win){h.x=-25;h.lean=0;h.turn=0}
 if(enemyDown||playerDown){
   const fall=enemyDown?a:h;
   const time=b.state==='end'?3:age;
   const rise=enemyDown&&b.downs<b.foe.lives?ease((time-1.48)/.42):0;
   fall.down=ease((time-.08)/.43)*(1-rise);
   fall.x+=(enemyDown?24:-14)*fall.down;
   fall.y+=(enemyDown?87:7)*fall.down-18*Math.sin(fall.down*Math.PI);
   fall.hurt=1-fall.down;fall.hip=0;fall.sink=0;
   fall.lean*=1-fall.down;
   fall.side=1;fall.force=fall.pull=0;fall.dizzy=fall.down;
 }
 if(b.rise>0){
   h.down=ease(b.rise/.38);h.x-=14*h.down;h.y+=7*h.down;
   h.dizzy=h.down;h.hurt=h.down;
 }
 return {a,h,target,incoming};
}
