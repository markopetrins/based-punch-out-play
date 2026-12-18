import {frames,pivots} from './frames.js?v=0.9.0';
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
const knuckles={97:[21,23],101:[46,20],6:[204,75],7:[178,74],8:[168,71],9:[145,24],103:[149,24]};
export function gloveAt({id,x,y}){
 const [gx,gy]=knuckles[id];
 return [x+(gx-pivots[id])/4,y+(gy-frames[id][3])/4];
}
const round=value=>Math.round(value*4)/4;
// The first 112 frames belong to the base atlas. The second atlas has four
// guard poses per fighter, then four frames for each Expert signature.
export const guardFrame=(foe,high,impact)=>112+foe*4+(high?0:2)+Number(impact);
export const superFrame=(foe,phase)=>152+(foe-6)*4+phase;
export function storyFrame(foe,pose){
 return foe>=6&&pose>=6?superFrame(foe,pose===6?1:3):14+foe*8+pose;
}
// Final Copium hits only. Horizontal travel, lift, time to land, rebound.
// Every finish settles on the same floor frame as a standard knockout.
const finishes={
 0:[-12,12,.87,4],1:[3,3,.55,2],5:[16,7,1.08,7],4:[-6,8,1.14,1],
 6:[1,15,1.2,5],7:[-15,4,.98,1],8:[11,9,.78,6],9:[-3,14,1.28,8]
};
export function fighterMotion(b,still=false){
 const tick=Math.floor(b.elapsed*60),foe=b.foe.id;
 const beat=still?0:Math.round(5*Math.sin(tick*Math.PI/(4*(5+foe%3))))/4;
 const sign=b.fromLeft?-1:1;
 const wind=b.state==='wind',strike=b.state==='strike',age=b.duration-b.left;
 const enemyDown=b.state==='knockdown'||b.state==='end'&&b.win&&!b.foe.dialogue&&!b.watch;
 const playerDown=b.state==='floor'||b.state==='end'&&!b.win&&b.hp===0;
 const a={},h={};
 // Readable anticipation, quick extension, two held contact poses, recovery.
 const fake=b.feint?ease((b.left-b.foe.wind*.77)/.14):0;
 const pull=wind?ease(age/.16)*ease(b.left/.13)*(1-2*fake):0;
 a.force=wind?key(.117-b.left,[0,0,.06,.21,.117,1]):
   strike?key(age,[0,1,.055,1,.14,.57,.23,0]):0;
 const hurt=b.hit>0?key(b.hitTime-b.hit,[0,.4,.052,1,b.hitTime*.55,.84,b.hitTime,0]):0;
 const dizzy=!b.foe.dialogue&&b.state==='open'&&b.left>.1;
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
 const punch=power?9:b.high?(left?101:103):left?97:7;
 const lowBlock=b.parry>0&&!b.blockHigh&&['guard','recover'].includes(b.state);
 const target=[a.x+(left?(b.high?-5:-9):2),a.y-(b.high?32:lowBlock?7:12)];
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
   // Begin stepping into a lead punch before extending the glove.
   const shift=left?key(swing,[0,0,2,.3,5,1,7,1,14,0]):reach;
   hx+=(target[0]-gx-hx)*shift-2*load;
   hy+=(target[1]-gy-hy)*reach+4*load;
   const ready=left?(b.high?99:95):5;
   const extend=left?(b.high?100:96):8;
   h.id=reach>=.8?punch:reach>.15?extend:ready;
 }else if(Math.abs(slip)>.20){
   h.id=slip<0?1:2;
 }else if(duck>.18)h.id=3;
 else if(b.blockDepth>.35||b.blocked&&b.hurt>0)h.id=4;
 if(enemyDown){
   const time=b.state==='end'?3:age;
   const rise=b.downs<b.foe.lives?ease((time-1.48)/.42):0;
   const final=b.downs>=b.foe.lives&&!still;
   const fall=final?key(time,[0,0,.18,.08,.7,.39,1.17,1,1.31,.91,1.5,1]):ease((time-.06)/.39)*(1-rise);
   frame=fall>.58?5:fall>.14?4:3;
   a.x=round(5+fall*7+(final?Math.sin(fall*Math.PI)*5*(b.impactSide||1):0));
   a.y=round(66+fall*34-(final?Math.sin(fall*Math.PI)*5:0));
   if(final&&b.finishingBlow&&finishes[foe]){
     const [travel,lift,duration,bounce]=finishes[foe];
     const u=clip(time/duration),rebound=clip((time-duration)/.32);
     a.x=round(5+travel*ease(u));
     a.y=round(66+34*u*u-4*lift*u*(1-u)-bounce*4*rebound*(1-rebound));
     frame=u<.32?3:u<.82?4:5;
     // Keep the boots with the body until the seated pose takes over.
     a.floor=a.y+35*(1-u*u);
   }else a.floor=101;
   a.flip=false;
   hx-=round(15*ease(time/.37));h.step=0;
 }
 if(!still&&b.fatigue&&!stagger&&!b.swing&&!playerDown&&!enemyDown&&Math.abs(slip)<.1){
   const breath=(1-Math.cos(b.elapsed*(5+b.fatigue)))/2;
   hy+=b.fatigue*(.6+breath);
   if(b.fatigue===3&&breath>.76&&!duck&&b.blockDepth<.35)h.id=11;
 }
 if(playerDown||b.rise>0){
   const fall=b.rise>0?ease(b.rise/.38):b.state==='end'?1:ease(age/.42);
   h.id=fall>.6?12:fall>.16?11:10;
   hx=-20+20*fall;hy=110+5*fall;
 }
 if(b.state==='end'&&b.win){h.id=13;hx=-23;hy=110}
 a.id=14+foe*8+frame;a.floorPose=frame===5;
 if(b.foe.dialogue&&!hurt){
   // This fighter uses his four guard slots for extra speaking expressions.
   const line=b.line;
   let pose=line?line[1]:0;
   if(line&&!still&&line[2]!=='You'){
     const remaining=line[0]-age;
     if(remaining<.48)pose=pose===7?11:pose===6?10:9;
     else if(pose===8&&Math.floor(age*6)%3===0)pose=0;
   }
   a.id=pose<8?storyFrame(foe,pose):guardFrame(foe,true,false)+pose-8;
   if(b.state==='walkout'){
     a.walk=age/b.duration;
     a.id=176+(still?0:Math.floor(age*7)%4);
     a.floorPose=true;a.y=a.floor;
   }
   a.hidden=b.state==='end'&&b.win;
 }else if(b.watch&&(b.state==='launch'||b.state==='end'&&b.win)){
   a.hidden=b.state==='end';
   a.flip=false;a.force=0;
   if(age>=.12){
     a.flight=clip((age-.12)/.91);
     a.floorPose=true;
   }
 }else if(b.rays){
   a.id=storyFrame(foe,strike||b.left<.55?7:6);
   a.x=5;a.y=66+beat;a.floor=101;a.force=0;a.flip=false;
 }else if(b.zap){
   a.id=storyFrame(foe,strike||b.left<.19?7:6);
   a.x=5;a.y=66+beat;a.floor=101;a.flip=false;a.force=0;
 }else if(!hurt&&b.signature){
   const phase=strike?3:b.left<=.22?2:age<b.duration*.33?0:1;
   a.phase=phase;
   a.id=superFrame(foe,phase);
   if(foe===9){
     // The tassels start on screen right in the atlas. Show the committed
     // side even on a feint, so the safe slip stays opposite the mat.
     a.matSide=sign;
     a.flip=b.fromLeft;
     const load=still?1:ease(age/.26);
     const swing=still?0:ease(1-b.left/.22);
     const settle=strike&&!still?ease((age-.10)/.24):0;
     const lean=strike?4*(1-settle):6*load-2*swing;
     a.x=round(5+sign*lean);
     a.y=round(66+beat-2*load+6*a.force);
     a.floor=101+round(a.force*4);
   }else{
     a.flip=foe!==6;
     a.x=round(5+sign*(pull*2-a.force*4));
     a.y=round(66+beat+a.force*4);
     a.floor=101+round(a.force*4);
   }
 }else if(!hurt&&(b.state==='guard'||b.state==='recover')){
   const closed=!b.opening;
   const high=b.parry>0?b.blockHigh:closed?b.lastHigh!==false:b.opening==='body';
   a.id=guardFrame(foe,high,closed||b.parry>0);
   a.x+=round((left?1:-1)*b.parry*7);
 }
 // A shoulder twitch sells the fake without changing the actual cue.
 if(wind&&b.feint&&!still&&!hurt){
   const twitch=key(age,[0,0,.12,1,.24,0]);
   a.y+=round(4*twitch);a.x+=round(sign*3*twitch);
   if(twitch>.55&&!b.signature&&!b.zap){a.id=storyFrame(foe,1);a.flip=!!b.fromLeft}
 }
 h.x=round(hx);h.y=round(hy);h.floor=148;h.floorPose=h.id===12;
 return {a,h,target,incoming};
}
