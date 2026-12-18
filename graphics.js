import {injuryFrames,launchSheet} from './injuries.js?v=0.12.1';
import {pivots,spriteBank} from './boxers.js?v=0.12.1';
import {fighterMotion} from './motion.js?v=0.12.0';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const atlas=new Image(),extra=new Image(),shock=new Image(),clavicular=new Image();
clavicular.src='./assets/clavicular.webp?v=0.12.1';
shock.src='./assets/jshock.webp?v=0.10.1';
extra.src='./assets/defense.png?v=0.9.0';
atlas.src='./assets/fighters-hd.png?v=0.9.0';
let sprites,opponentFrame;
export const ready=Promise.all([atlas.decode(),extra.decode(),shock.decode(),clavicular.decode()]).then(()=>{sprites=spriteBank(atlas,extra,shock,clavicular);opponentFrame=injuryFrames(sprites.bank)});
export function dress(colors){sprites.dress(colors)}
export function portrait(canvas,id,t=0){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const s=sprites.bank[id];
 c.clearRect(0,0,w,h);c.imageSmoothingEnabled=false;
 const scale=Math.min(w/s.width,h/s.height);
 const bob=reduced||!t?0:[0,1,2,1,0,0][Math.floor(t*9)%6];
 c.drawImage(s,Math.floor((w-s.width*scale)/2),h-s.height*scale+bob,s.width*scale,s.height*scale);
}
const canvas=document.querySelector('#stage'),ctx=canvas.getContext('2d');
const hero=document.createElement('canvas'),layer=hero.getContext('2d');
let zoom=1;
function fit(){
 const box=canvas.getBoundingClientRect();
 if(!box.height||!box.width)return;
 const scale=Math.min(3,window.devicePixelRatio||1,3200/box.width);
 canvas.width=Math.round(box.width*scale);canvas.height=Math.round(box.height*scale);
 // Choose a whole-number world scale. Each unit spans four texels. Keep headroom
 // for the HUD on small screens. All fights share the same native pixel grid.
 zoom=Math.max(1,Math.floor(Math.min(canvas.height/116,canvas.width/105)));
 ctx.imageSmoothingEnabled=false;
 hero.width=126*4;hero.height=124*4;layer.imageSmoothingEnabled=false;
}
new ResizeObserver(fit).observe(canvas);
let fx=[],shake=0;
export function spark(type,damage,b){
 if(!['punch','smash','hurt','block','cringe'].includes(type))return;
 const hit=type==='cringe'||type==='hurt'||(type==='block'&&damage);
 const frame=fighterMotion(b,reduced);
 const [x,y]=hit?frame.incoming:frame.target;
 shake=reduced?0:type==='smash'?3:type==='block'?0:1.5;
 fx.push({x,y,t:0,damage,blocked:type==='block'&&!hit,power:type==='smash',color:type==='block'?'#80e5ff':hit?'#ff625b':'#ffe348'});
}
export function clearFX(){fx=[];shake=0}
function effects(dt){
 fx=fx.filter(p=>{
  p.t+=dt;
  const {x,y,t,damage,power,color}=p;
  if(t<.19&&!reduced){
   const r=Math.floor(t*50)+(power?8:4);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6,dx=Math.cos(a),dy=Math.sin(a);
    for(let j=0;j<(i%2?3:6);j++){
     ctx.fillStyle=j<2?'#fffde6':color;
     ctx.fillRect(x+Math.round((r+j)*dx),y+Math.round((r+j)*dy),j<2?2:1,j<2?2:1);
    }
   }
   if(t<.075){ctx.fillStyle='#ffffde';ctx.fillRect(x-4,y-1,9,3);ctx.fillRect(x-1,y-5,3,11)}
  }
  if(p.blocked&&t<.36){
    ctx.save();
    ctx.font='4px Pixel';ctx.fillStyle='#a4f6ff';
    ctx.strokeStyle='#071838';ctx.lineWidth=1.25;
    const at=y-6-(reduced?0:Math.round(t*13));
    ctx.strokeText('BLOCK',x+8,at);ctx.fillText('BLOCK',x+8,at);
    ctx.restore();
  }
  if(damage){
    ctx.save();ctx.fillStyle=color;ctx.globalAlpha=Math.min(1,2.6-t*4);
    ctx.font='6px Pixel';ctx.lineWidth=1;ctx.strokeStyle='#15102e';
    const at=y-Math.floor(t*18);
    ctx.strokeText('-'+damage,x+13,at);ctx.fillText('-'+damage,x+13,at);ctx.restore();
  }
  return t<.65;
 });
}
function character(c,id,p,stage=0){
 const s=id<0?sprites.playerFrame(p.id,stage):opponentFrame(p.id,stage,p.flip);
 if(!p.floorPose)sprites.legs(c,id,p);
 c.save();c.translate(p.x,p.y);if(p.flip)c.scale(-1,1);
 // Join the back-view shorts just beneath the belt, hiding the sheet cutoff.
 const trim=id===-1&&!p.floorPose&&p.id!==11?(p.id===3?11:19):0;
 c.drawImage(s,0,0,s.width,s.height-trim,-pivots[p.id]/4,-s.height/4,s.width/4,(s.height-trim)/4);
 c.restore();
}
// Project the effect from the prop toward the player's lane. The burst
// reaches the target at contact and dissipates before the next windup.
function signatureFX(a,b){
 if(a.matSide)return matSweepFX(a,b);
 if(a.phase===undefined||a.phase<2||reduced)return;
 const striking=b.state==='strike',t=striking?b.duration-b.left:-b.left;
 const flight=Math.min(1,Math.max(0,1+t/.22));
 const foe=b.foe.id,side=b.fromLeft?-1:1;
 const x=a.x-(foe===7?9:foe===8?5:0),y=a.y-(foe===7?30:24);
 const dx=-14+side*5-x,dy=(b.low?90:68)-y;
 ctx.save();
 ctx.globalAlpha=Math.max(0,1-Math.max(0,t)*3.3);
 const dot=(x,y,c,size)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),size,size)};
 if(foe===6){
  for(let i=0;i<32;i++){
   const u=i*Math.PI/16,r=18+flight*13+Math.max(0,t)*60;
   for(let j=0;j<4;j++)dot(x+Math.cos(u)*(r+j),y+Math.sin(u)*(r+j),j?'#ffce20':'#fffbd1',1);
  }
 }else if(foe===7){
  for(let k=0;k<3;k++){
   const f=Math.max(0,flight-.27*k),r=Math.max(1,2+f*7+t*13);
   if(!f)continue;
   for(let i=0;i<36;i++){
    const u=i*Math.PI/18;
    dot(x+dx*f+Math.cos(u)*r,y+dy*f+Math.sin(u)*r*.65,i%2?'#cbddff':'#f6faff',1.5);
   }
  }
 }else if(foe===8){
  for(let i=0;i<74;i++){
   const f=flight*(i+1)/74,spread=f*(10+18*Math.max(t,0));
   dot(x+dx*f+Math.sin(i*7+t*17)*spread,y+dy*f+Math.cos(i*3)*spread*.6,
     ['#ff8e17','#ffe75d','#ff5326'][i%3],i%3===0?1.75:1);
  }
 }
 ctx.restore();
}
// Leading gold trim in poses 164–167, measured from the waist pivot.
const matEdge=[[19,-37],[17,-40],[33,-17],[30,-34]];
function matSweepFX(a,b){
 const side=a.matSide,[dx,dy]=matEdge[a.phase];
 const x=a.x+side*dx,y=a.y+dy;
 const strike=b.state==='strike',t=strike?b.duration-b.left:-b.left;
 const dot=(x,y,size,color)=>{
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(x),Math.round(y),size,size);
 };
 // Keep the fringe visible through the whole wind-up, even with coaching off.
 if(!strike){
  const length=reduced?4:4+Math.round(1.5*Math.sin((b.duration-b.left)*14))+a.phase;
  for(let k=-length;k<=length;k++){
   const w=Math.abs(k)<2?3:1;
   const color=Math.abs(k)<length-1?'#fffbd9':'#ffbf22';
   dot(x+k,y-(w-1)/2,w,color);dot(x-(w-1)/2,y+k,w,color);
  }
  dot(x+side*4,y-3,1,'#fff695');dot(x-side*3,y+4,1,'#fff695');
 }
 if(reduced||t<-.22||t>.26)return;
 // Sweep down the loaded side and clear the trail before the next wind-up.
 const progress=Math.min(1,(t+.22)/.31);
 const tail=Math.max(0,(t+.06)/.32);
 for(let j=0;j<3;j++){
  const r=34+2*j;
  const end=progress-j*.045;
  for(let u=tail+j*.05;u<end;u+=.012){
   const angle=u*1.82-1;
   const size=j===1&&u>tail+.13?1.25:.75;
   const color=j===1?'#ffba19':u>end-.12?'#fff':'#fff6a0';
   dot(a.x+side*r*Math.cos(angle),a.y-18+r*Math.sin(angle),size,color);
  }
 }
}
function dogZap(b){
 const t=b.state==='wind'?-b.left:b.duration-b.left;
 const jump=t>=0&&t<.35;
 const dog=sprites.bank[t<-.45?168:t<0?169:jump?170:171];
 const x=34,y=100-(jump&&!reduced?Math.sin(t/.35*Math.PI)*9:0);
 const w=28*dog.width/dog.height;
 ctx.save();
 ctx.fillStyle='#06042988';ctx.fillRect(x-13,99,26,2);
 ctx.drawImage(dog,x-w/2,y-28,w,28);
 if(jump&&!reduced){
  // Draw the lightning only between the remote and the dog.
  for(let i=0;i<26;i++){
   const u=i/26;
   const px=Math.round(21+u*13+((i+Math.floor(t*16))%8-4)*.87);
   const py=Math.round(43+u*(y-71));
   ctx.fillStyle='#2387fc';ctx.fillRect(px-1,py-1,4,4);
   ctx.fillStyle='#fff35b';ctx.fillRect(px,py,2,2);
  }
 }
 if(b.sympathy>0){
  const heart=['01100110','11101111','11110111','11101111','01110110','00101000','00010000'];
  ctx.fillStyle='#ff2857';
  heart.forEach((row,j)=>[...row].forEach((v,i)=>{
   if(v==='1')ctx.fillRect(-28+i*2,34+15*b.sympathy+j*2,2,2);
  }));
 }
 ctx.restore();
}
// Drop trajectories are a function of simulation time so pausing freezes them.
const drops={4:'emblem',6:172,7:173,8:174,9:175};
function knockout(b){
 const age=b.state==='end'?2.25+b.finishTime:b.duration-b.left;
 const prop=drops[b.foe.id];
 for(let i=0;i<8;i++){
  const t=age-.08-i*.078;
  if(t<0)continue;
  const dir=i%2?1:-1;
  const u=Math.min(1,t/(.77+.07*(i%3)));
  const ground=94+Math.floor(i/4)*11+i%2*3;
  const dx=dir*(19+Math.floor(i%4/2)*15+Math.floor(i/4)*5);
  const x=6+dx*(reduced?1:1-(1-u)**2);
  const bounce=Math.max(0,t-(.77+.07*(i%3)));
  const y=reduced?ground:ground-(51-i*2)*(1-u)-92*u*(1-u)-Math.max(0,65*bounce-190*bounce*bounce);
  ctx.save();
  ctx.fillStyle='#0a07296e';ctx.fillRect(x-4,ground+4,8,1.25);
  ctx.translate(x,y);
  if(!reduced)ctx.rotate(dir*(u*6.28+(i%4-1.5)*.32));
  if(prop==='emblem'){
   // Pixel hammer and sickle.
   const rows=['00000001000','00011000100','00111100010','01111000011','00101100011','00000110011','01000011110','01100111100','00111110110','01100000011','11000000000'];
   ctx.fillStyle='#bb1529';ctx.fillRect(-6,-6,12,12);
   ctx.fillStyle='#ffdc29';
   rows.forEach((row,j)=>[...row].forEach((v,k)=>{if(v==='1')ctx.fillRect(k-5.5,j-5.5,1,1)}));
  }else if(prop){
   const s=sprites.bank[prop],scale=prop===172?14:12;
   const h=scale*s.height/Math.max(s.width,s.height),w=h*s.width/s.height;
   ctx.drawImage(s,-w/2,-h/2,w,h);
   if(prop===173){
    ctx.rotate(-.33);ctx.font='bold 3px sans-serif';ctx.fillStyle='#ffd978';ctx.textAlign='center';ctx.fillText('JW',0,2);
   }
  }else{
   ctx.globalAlpha=Math.max(0,1-t*.8);
   ctx.fillStyle='#ffe43e';ctx.fillRect(-3,-1,6,2);ctx.fillRect(-1,-3,2,6);
   ctx.fillStyle='#fffae5';ctx.fillRect(-1,-1,2,2);
  }
  ctx.restore();
 }
}
// A cyan glint marks the short interrupt window on a normal wind-up.
// The gold prayer-mat cue remains exclusive to Sneako's special.
function timingFX(b,a,h){
 // Mark the loaded shoulder on specials that lack the mat's gold fringe.
 if(b.state==='wind'&&b.special&&!b.watch&&!a.matSide){
  const side=b.fromLeft?-1:1;
  const x=Math.round(a.x+side*21),y=Math.round(a.y-34);
  for(let j=-1;j<=1;j++){
   const length=(!j?6:4)+(reduced?0:Math.round(Math.sin(14*b.left)));
   for(let k=0;k<length;k++){
    ctx.fillStyle=k>length-3?'#ff5429':'#ffda52';
    ctx.fillRect(x+side*(k+1),y+j*(3+Math.floor(k/2)),1.25,2);
   }
  }
 }
 if(b.canInterrupt){
  const side=b.fromLeft?-1:1;
  const x=Math.round(a.x+side*16),y=Math.round(a.y-25);
  ctx.fillStyle='#102e69';ctx.fillRect(x-5,y-1,11,3);ctx.fillRect(x-1,y-5,3,11);
  ctx.fillStyle='#31efff';ctx.fillRect(x-4,y,9,1);ctx.fillRect(x,y-4,1,9);
  ctx.fillStyle='#eaffff';ctx.fillRect(x-1,y-1,3,3);
 }
 if(reduced)return;
 if(b.perfect&&b.state==='strike'){
  const dir=b.fromLeft?1:-1;
  const u=1-b.left/b.duration;
  ctx.save();
  ctx.globalAlpha=1-u;
  for(let i=0;i<7;i++){
   ctx.fillStyle=i%2?'#efffff':'#45faff';
   const w=6+(i*5)%13;
   ctx.fillRect(Math.round(h.x-dir*(14+11*u+w/2)),Math.round(h.y-42+i*5),w,1);
  }
  ctx.restore();
 }
 if(b.fatigue&&!h.floorPose&&!h.force&&!b.win&&!b.swing&&!b.foe.dialogue){
  for(let i=0;i<b.fatigue;i++){
   const t=(b.elapsed*1.25+i*.33)%1;
   if(t>.42)continue;
   const x=Math.round(h.x+(i%2?-1:1)*(8+13*t));
   const y=Math.round(h.y-40+60*t*t-6*t);
   ctx.fillStyle='#49afe6';ctx.fillRect(x,y,1,2);
   ctx.fillStyle='#dbfaff';ctx.fillRect(x,y,1,1);
  }
 }
}
function finishBurst(b){
 if(reduced||b.state!=='knockdown')return;
 const t=b.duration-b.left;
 if(t>.58)return;
 const tint=['#70efff','#ff6636',null,null,'#ff4a87','#fff494','#64ff94','#c2acff','#ff961c','#ffd436'][b.foe.id];
 ctx.save();
 ctx.globalAlpha=1-t/.58;
 for(let i=0;i<18;i++){
  const angle=i*Math.PI/9;
  const radius=10+(1-(1-t/.58)**2)*(i%2?26:42);
  for(let k=0;k<7;k++){
   ctx.fillStyle=k<2?'#fffde7':tint;
   const d=radius+k;
   ctx.fillRect(Math.round(5+d*Math.cos(angle)),Math.round(37+d*Math.sin(angle)*.68),k>4?1:2,1);
  }
 }
 ctx.restore();
}
export function paint(b,dt){
 const W=canvas.width,H=canvas.height;
 if(!W||!H)return;
 const {a,h}=fighterMotion(b,reduced);
 const x=Math.round(W/2)+zoom*Math.round(Math.sin(shake*5)*shake);
 const y=Math.round(H*.84)-zoom*101+zoom*Math.round(Math.cos(shake*5)*shake);
 shake=Math.max(0,shake-18*dt);
 ctx.resetTransform();ctx.clearRect(0,0,W,H);ctx.setTransform(zoom,0,0,zoom,x,y);
 if(a.walk!==undefined){
   // Leave the visible edge on any aspect ratio, with a short step down.
   const travel=reduced?Math.floor(a.walk*3)/2:a.walk;
   a.x+=travel*(W/(2*zoom)+27);
   a.floor+=Math.max(0,travel-.72)*27;
   a.y=a.floor-(reduced?0:Math.abs(Math.sin(a.walk*2.8*7*Math.PI/2))*1.35);
 }
 if(a.flight!==undefined){
   launch(a.flight,W/zoom,H/zoom);
 }else if(!a.hidden){
   ctx.fillStyle='#11134885';
   for(let i=-3;i<=3;i++){
     const w=(a.walk!==undefined?12:a.floorPose?31:23)-i*i;
     ctx.fillRect(a.x-w,a.floor-1+i,w*2,1);
   }
   character(ctx,b.foe.id,a,b.injuryStage);
 }
 // The last impact and falling items occupy the ring between the two boxers.
 const finalKO=!b.watch&&b.downs>=b.foe.lives&&(b.state==='knockdown'||b.state==='end'&&b.win);
 if(finalKO){
   if(b.finishingBlow)finishBurst(b);
   knockout(b);
   effects(dt);
 }
 layer.resetTransform();layer.clearRect(0,0,hero.width,hero.height);layer.setTransform(4,0,0,4,63*4,-24*4);
 character(layer,-1,h,b.fatigue);
 // Keep the player solid, except for the portion obscuring the rival.
 if(!a.hidden&&!finalKO&&!a.floorPose&&!h.floorPose&&h.force<.75&&!reduced){
   layer.globalCompositeOperation='destination-out';
   layer.globalAlpha=.18*(1-h.force);
   layer.save();layer.translate(a.x,a.y);if(a.flip)layer.scale(-1,1);
   const s=sprites.bank[a.id];
   layer.drawImage(s,-pivots[a.id]/4,-s.height/4,s.width/4,s.height/4);
   layer.restore();
   layer.globalAlpha=1;layer.globalCompositeOperation='source-over';
 }
 if(b.rays)cringeRays(b,a,h);
 ctx.drawImage(hero,-63,24,126,124);
 timingFX(b,a,h);
 signatureFX(a,b);
 if(b.zap)dogZap(b);
 if(!finalKO)effects(dt);
}

// The glint in poses 6 and 7 sits just above his left cuff.
function cringeRays(b,a,h){
 const t=b.state==='wind'?-b.left:b.duration-b.left;
 const x=a.x+9,y=a.y-19;
 const reach=Math.max(0,Math.min(1,1+t/.38));
 const dx=-16-x,dy=h.y-42-y;
 const dot=(x,y,size,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),size,size)};
 if(t<-.8)return;
 ctx.save();
 ctx.globalAlpha=t>0?Math.min(1,b.left*4):1;
 for(let i=0;i<8;i++){
   const angle=i*Math.PI/4+(reduced?0:t*3);
   for(let j=2;j<=8;j++)dot(x+j*Math.cos(angle),y+j*Math.sin(angle),j<5?2:1,j<5?'#fffef3':'#ffca18');
 }
 for(const side of [-1,0,1]){
   for(let k=1;k<=reach*64;k++){
     const u=k/64;
     const wave=reduced?0:Math.sin(u*19-t*26)*1.9;
     const spread=side*8*Math.sin(u*Math.PI);
     const px=x+u*dx+wave+spread,py=y+u*dy+spread*.7;
     dot(px-1,py-1,3,side?'#ca1bfb':'#ff9411');
     dot(px,py,1.5,side?'#ffd8ff':'#fffbc0');
   }
 }
 ctx.restore();
}
function launch(progress,width,height){
 const p=reduced?Math.floor(progress*3)/2:progress;
 const x=5+p*(width*.52+28),y=58-p*(height*.11)-13*4*p*(1-p);
 const size=84-48*Math.min(1,p);
 if(!reduced){
  for(let i=0;i<9;i++){
   const tail=(i*7+Math.floor(progress*55))%25;
   ctx.fillStyle=i%2?'#fffcca':'#ffb511';
   ctx.fillRect(Math.round(x-size*.36-tail),Math.round(y+(i-4)*3),4+tail*.5,1);
  }
 }
 ctx.drawImage(launchSheet(shock),0,672,224,224,Math.round(x-size/2),Math.round(y-size/2),size,size);
}
