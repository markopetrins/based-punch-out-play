import {frames} from './frames.js';
import {pivots} from './boxers.js';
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
const knuckles={6:[55,21],7:[54,20],8:[45,17],9:[41,7]};
export function gloveAt({id,x,y}){
 const [gx,gy]=knuckles[id];
 return [x+gx-pivots[id],y+gy-frames[id][3]];
}
const round=Math.round;
export function fighterMotion(b,still=false){
 const tick=Math.floor(b.elapsed*60),foe=b.foe.id;
 const beat=still?0:[0,1,2,1,0,-1,-1,0][Math.floor(tick/(5+foe%3))%8];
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
 a.y=round(66+beat+pull*2+a.force*(b.low?14:10)+hurt*(b.lastHigh?-3:2)+(dizzy?2:0)-2*b.parry/.12);
 a.step=round(sign*(pull*2-a.force*3));
 a.floor=101+round(a.force*(b.low?12:9));
 // Standard southpaw entries punch toward screen left in the supplied sheet.
 const nativeLeft=frame===7?[1,8].includes(foe):[5,8].includes(foe);
 a.flip=(frame===1||frame===2||frame===7)&&(nativeLeft!==!!b.fromLeft);
 if(hurt)a.flip=b.impactSide<0;
 const swing=b.swing?Math.floor((b.swingTime-b.swing)*60+.0001):0;
 const power=b.arm==='power',left=b.arm==='jab';
 h.force=key(swing,power?upper:jab);
 const load=key(swing,power?[0,0,4,1,9,0]:[0,0,2,.44,5,0]);
 const slip=b.slip,duck=b.crouch;
 const stagger=b.hurt>0&&!b.blocked;
 const punch=b.high?9:left?6:7;
 const target=[a.x+(left?-3:2),a.y-(b.high?32:12)];
 const incoming=[-10+sign*4,b.low?97:71];
 let hx=-20+slip*24+Math.abs(slip)*15,hy=112-beat+duck*16+Math.abs(slip)*5;
 h.id=0;h.step=round(slip*3);
 if(stagger){
   h.id=b.hurt>.115?10:11;
   const recoil=key(.29-b.hurt,[0,.5,.055,1,.14,.75,.29,0]);
   hx+=sign*9*recoil;hy+=6*recoil;
 }else if(b.swing>0){
   const [gx,gy]=gloveAt({id:punch,x:0,y:0});
   const reach=h.force;
   hx+=(target[0]-gx-hx)*reach-2*load;
   hy+=(target[1]-gy-hy)*reach+4*load;
   h.id=reach>=.8?punch:reach>.15?8:5;
 }else if(Math.abs(slip)>.20){
   h.id=slip<0?1:2;h.flip=slip>0;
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
 h.x=round(hx);h.y=round(hy);h.floor=h.y+36;h.floorPose=h.id===12;
 return {a,h,target,incoming};
}
