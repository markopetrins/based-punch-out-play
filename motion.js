import {frames,pivots} from './frames.js?v=0.4.0';
const clip=t=>Math.max(0,Math.min(1,t));
export function ease(t){t=clip(t);return t*t*(3-2*t)}
function key(t,points){
 for(let i=2;i<points.length;i+=2){
  if(t<=points[i])return points[i-1]+(points[i+1]-points[i-1])*ease((t-points[i-2])/(points[i]-points[i-2]));
 }
 return points.at(-1);
}
const jab=[0,0,2,0,4,.56,5,1,7,1,10,.53,14,0];
const upper=[0,0,5,0,8,.33,10,1,14,1,21,.42,26,0];
// Glove centres measured from each player's source rectangle.
const knuckles={6:[204,75],7:[178,74],8:[168,71],9:[145,24],103:[149,24]};
export function gloveAt({id,x,y}){
 const [gx,gy]=knuckles[id];
 return [x+(gx-pivots[id])/4,y+(gy-frames[id][3])/4];
}
const round=value=>Math.round(value*4)/4;
// The first 112 frames belong to the base atlas. The second atlas has four
// guard poses per fighter, then four frames for each Expert signature.
export const guardFrame=(foe,high,impact)=>112+foe*4+(high?0:2)+Number(impact);
export const superFrame=(foe,phase)=>156+(foe-7)*4+phase;
export function storyFrame(foe,pose){
 return foe>=7&&pose>=6?superFrame(foe,pose===6?1:3):14+foe*8+pose;
}
export function fighterMotion(b,still=false){
 const tick=Math.floor(b.elapsed*60),foe=b.foe.id;
 const beat=still?0:Math.round(5*Math.sin(tick*Math.PI/(4*(5+foe%3))))/4;
 const sign=b.fromLeft?-1:1;
 const wind=b.state==='wind',strike=b.state==='strike',age=b.duration-b.left;
 const enemyDown=b.state==='knockdown'||b.state==='end'&&b.win;
 const playerDown=b.state==='floor'||b.state==='end'&&!b.win&&b.hp===0;
 const a={},h={};
 // Readable anticipation, quick extension, two held contact poses, recovery.
 const pull=wind?ease(age/.16)*ease(b.left/.13)*(b.feint?ease((b.left-b.foe.wind*.77)/.14):1):0;
 a.force=wind?key(.117-b.left,[0,0,.06,.21,.117,1]):
   strike?key(age,[0,1,.055,1,.14,.57,.23,0]):0;
 const hurt=b.hit>0?key(b.hitTime-b.hit,[0,.4,.052,1,b.hitTime*.55,.84,b.hitTime,0]):0;
 const dizzy=b.state==='open'&&b.left>.1;
 const attacking=a.force>.32;
 let frame=hurt?3:attacking?(b.special?7:2):pull>.18?(b.special?6:1):
   a.force>.07?1:dizzy?4:0;
 a.x=round(5+sign*(pull*5-a.force*6)+hurt*b.impactSide*4+(dizzy?beat:0));
 a.y=round(66+beat+pull*2+a.force*(b.low?14:10)+hurt*(b.lastHigh?-3:2)+(dizzy?2:0)-1.5*b.parry/.18);
 a.step=round(sign*(pull*2-a.force*3));
 a.floor=101+round(a.force*(b.low?12:9));
 // The straight extends right and specials lead with the opposite glove.
 const nativeLeft=frame===7;
 a.flip=(frame===1||frame===2||frame===7)&&(nativeLeft!==!!b.fromLeft);
 if(hurt)a.flip=b.impactSide<0;
 const swing=b.swing?Math.floor((b.swingTime-b.swing)*60+.0001):0;
 const power=b.arm==='power',left=b.arm==='jab';
 h.force=key(swing,power?upper:jab);
 const load=key(swing,power?[0,0,4,1,9,0]:[0,0,2,.44,5,0]);
 const slip=b.slip,duck=b.crouch;
 const stagger=b.hurt>0&&!b.blocked;
 // Distinct left/right frames for the full swing — not only the contact pose.
 // Body: 6 left, 7 right. Head: 9 left, 103 right.
 const punch=b.high?(left?9:103):left?6:7;
 const lowBlock=b.parry>0&&!b.blockHigh&&['guard','recover'].includes(b.state);
 // Cross (right) aims further across the body; jab stays tighter to the center line.
 const target=[a.x+(left?-3:4),a.y-(b.high?32:lowBlock?7:12)];
 const incoming=[-10+sign*4,b.low?97:71];
 let hx=-20+slip*24+Math.abs(slip)*15,hy=112-beat+duck*16+Math.abs(slip)*5;
 h.id=!still&&tick%84>=74?102:0;h.step=round(slip*3);
 if(stagger){
   h.id=b.hurt>.115?10:11;
   const recoil=key(.29-b.hurt,[0,.5,.055,1,.14,.75,.29,0]);
   hx+=sign*9*recoil;hy+=6*recoil;
 }else if(b.swing>0){
   const [gx,gy]=gloveAt({id:punch,x:0,y:0});
   const reach=h.force;
   hx+=(target[0]-gx-hx)*reach-2*load;
   hy+=(target[1]-gy-hy)*reach+4*load;
   // Show the correct arm as soon as the punch is clearly underway.
   // Previously both arms shared frame 8 for most of the swing, so the cross
   // looked identical to a right-hand jab until the final contact frame.
   if(reach>=.55)h.id=punch;
   else if(reach>.12)h.id=left?(b.high?9:6):(b.high?103:7);
   else h.id=5;
 }else if(Math.abs(slip)>.20){
   h.id=slip<0?1:2;
 }else if(duck>.18)h.id=3;
 else if(b.blockDepth>.35||b.blocked&&b.hurt>0)h.id=4;
 if(enemyDown){
   const time=b.state==='end'?3:age;
   const rise=b.downs<b.foe.lives?ease((time-1.48)/.42):0;
   const fall=ease((time-.06)/.39)*(1-rise);
   frame=fall>.58?5:fall>.14?4:3;
   a.x=round(5+fall*7);a.y=round(66+fall*34);
   a.floor=101;a.flip=false;
   hx-=round(15*ease(time/.37));h.step=0;
 }
 if(playerDown||b.rise>0){
   const fall=b.rise>0?ease(b.rise/.38):b.state==='end'?1:ease(age/.42);
   h.id=fall>.6?12:fall>.16?11:10;
   hx=-20+20*fall;hy=110+5*fall;
 }
 if(b.state==='end'&&b.win){h.id=13;hx=-23;hy=110}
 a.id=14+foe*8+frame;a.floorPose=frame===5;
 if(!hurt&&b.signature){
   const phase=strike?3:b.left<=.22?2:age<b.duration*.33?0:1;
   a.phase=phase;
   a.id=superFrame(foe,phase);
   // Props extend to screen right in the sheet. Aim them at the player's
   // starting lane on the left even if the warning switches direction.
   a.flip=foe!==7;
   a.x=round(5+sign*(pull*2-a.force*4));
   a.y=round(66+beat+a.force*4);
   a.floor=101+round(a.force*4);
 }else if(!hurt&&(b.state==='guard'||b.state==='recover')){
   const closed=!b.opening;
   const high=b.parry>0?b.blockHigh:closed?b.lastHigh!==false:b.opening==='body';
   a.id=guardFrame(foe,high,closed||b.parry>0);
   a.x+=round((left?1:-1)*b.parry*7);
 }
 h.x=round(hx);h.y=round(hy);h.floor=148;h.floorPose=h.id===12;
 return {a,h,target,incoming};
}
