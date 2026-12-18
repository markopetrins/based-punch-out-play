import {launchSheet} from './injuries.js?v=0.12.1';
import {delivery} from './shock.js?v=0.10.0';
import {rescueReel} from './rescue.js?v=0.12.2';
import {reel} from './reel.js?v=0.9.0';
import {streamCut} from './endings.js?v=0.10.0';
const loaded=new Map();
function texture(name){
 if(!loaded.has(name)){
  const img=new Image();
  const version=name==='rescue'?'0.12.2':name==='jshock'?'0.10.1':name==='cuffem'?'0.10.0':name==='stream'?'0.9.2':'0.9.0';
  img.src='./assets/'+name+'.webp?v='+version;
  loaded.set(name,img.decode().then(()=>img).catch(err=>{loaded.delete(name);throw err}));
 }
 return loaded.get(name);
}
export function preloadFilm(id){
 if(id===2)return Promise.all([texture('jshock').then(launchSheet),texture('cuffem')]).catch(()=>null);
 if(id===3)return texture('stream').then(stream=>[stream]).catch(()=>null);
 return Promise.all([
  texture(id===6?'rescue':'actors'),texture('arena'),id>=6||id===4?texture('locations'):null,
  id===4?texture('stream').catch(()=>null):null
 ])
   .catch(()=>null);
}
const clamp=t=>Math.max(0,Math.min(1,t));
const phase=(t,start,end)=>clamp((t-start)/(end-start));
const tween=(t,start,end,from,to)=>from+(to-from)*phase(t,start,end);
const gait=t=>Math.floor(t*8)%4;
const step=t=>[0,3,0,2][gait(t)];
const {round,sin,cos,PI}=Math;

// The canvas is a 640 × 360 stage. All actors are grounded at the feet.
// Pose changes use hand-timed sprite cells. Camera cuts separate locations.
export function drawFilm(c,images,id,t){
 if(id===2)return delivery(c,images,t);
 if(id===3)return streamScene(c,images[0],t);
 const [actors,arena,locations,stream]=images;
 const frames=id===6?rescueReel:reel;
 if(id===4 && t>=streamCut && stream)return reaction(c,stream,t-streamCut);
 c.imageSmoothingEnabled=false;
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))};
 const text=(label,x,y,size,col='#ffdf41')=>{
  c.font=size+'px Pixel, monospace';c.textAlign='center';
  c.lineWidth=5;c.strokeStyle='#080c28';c.strokeText(label,round(x),round(y));
  c.fillStyle=col;c.fillText(label,round(x),round(y));
 };
 function scene(n){
  if(n===undefined)c.drawImage(arena,0,0,640,360);
  else c.drawImage(locations,n%2*640+4,Math.floor(n/2)*360+4,632,352,0,0,640,360);
 }
 function sprite(index,x,y,h,shadow=true){
  const r=frames[index],w=round(r[2]*h/r[3]);
  x=round(x);y=round(y);
  if(shadow){
   const d=w*.43;
   for(let i=-4;i<=4;i++)box(x-d+i*i*.6,y+i*2-4,2*d-i*i*1.2,2,'#0b062c75');
  }
  c.drawImage(actors,...r,round(x-w/2),y-round(h),w,round(h));
 }
 function stars(x,y,time,n=12,col='#ffdf38'){
  if(time<0||time>.45)return;
  for(let k=0;k<n;k++){
   const r=14+time*(140+k%3*45),a=k*2*PI/n;
   const X=x+cos(a)*r,Y=y+sin(a)*r;
   const d=round(6*(1-time/.45));
   box(X-d,Y-1,d*2,3,col);box(X-1,Y-d,3,d*2,col);
  }
 }
 const bob=round(2*sin(t*7)),feet=317;
 scene();
 if(id===0){
  const selfie=t>=2.15;
  sprite(selfie?49:48,320,feet,260+bob);
  if(selfie){
   for(const dx of [-1,1])for(const dy of [-1,1]){
    box(320+dx*143,177+dy*135,-dx*31,dy*4,'white');
    box(320+dx*143,177+dy*135,dx*4,-dy*31,'white');
   }
   stars(274,80,t-2.2);stars(274,80,t-3.35);
   text('REC',215,76,13,'#ff4358');
  }
 }else if(id===1){
  sprite(t<1?50:51,320,feet,t<1?196:264+bob);
  if(t>1&&t<2.6){
   for(let i=0;i<13;i++)box(115+i*8,125,5,round(12+30*sin(i*6+t*20)),'#87ffef');
  }
  if(t>=2.6){
   box(88,104,134,39,'#d52e4b');text('MUTED',155,132,16,'white');
   for(let i=0;i<3;i++)if(t>3+i*.35)box(435+i*18,105,9,9,'white');
  }
 }else if(id===4){
  // The escort crosses the ring, tunnel and finally the runway.
  if(t>=6.6)scene(3);
  else if(t>=4.4)scene(2);
  if(t<8.7){
   const x=t<4.4?tween(t,1.55,4.4,280,737):t<6.6?tween(t,4.4,6.6,-30,688):tween(t,6.6,8.7,-32,516);
   const size=t<4.4?207:t<6.6?186:148;
   if(t>=6.6){sprite(60,487,214,106,false);text('ISTANBUL   /   FINAL CALL',320,43,15)}
   else if(t<1.55||t>=4.4)text('ASMONGOLD!',Math.min(525,Math.max(113,x)),68,17);
   for(let i=0;i<6;i++){
    if(i===3)sprite(54+Math.floor(t*6)%2,x,feet-step(t),size);
    const dir=i%2?1:-1,offset=dir*(81+25*(i%3)+tween(t,0,1.45,310,0));
    sprite(58,x+offset+sin(t*14+i)*6,feet+(i-3)*9-step(t+i*.07),size*(.34+i*.035));
   }
  }else{
   const u=phase(t,8.7,streamCut);
   sprite(60,96+685*u*u,244-225*u*u,78,false);
   text('TURKEY   /   DEPARTED',320,52,19);
   if(t<streamCut)text('ASMONGOLD…',320,306,18,'#ffffff');
   else streamOverlay(c,flightChat,t-streamCut);
  }
 }else if(id===5){
  sprite(t<1.1?56:57,320,feet,252+bob);
  if(t>2.4){
   const y=tween(t,2.4,2.64,-60,151);
   box(147,y,346,67,'#080b2b');box(151,y+4,338,59,'#f42d52');
   text('AD SKIPPED',320,y+44,24,'white');stars(478,y+40,t-2.61);
  }
 }else if(id===6){
  if(t<3.6){
   if(t>=1.72&&t<2.78)c.drawImage(actors,0,0,640,360,0,0,640,360);
   else{
    const pose=t<.88?32:t<1.72?33:35;
    sprite(pose,320,feet,pose===35?239:250);
   }
  }else if(t<8.5){
   sprite(t<3.95?36:t<4.4?37:t<5?38:39,181,feet,t<3.95?155:t<4.4?203:234);
   if(t<5.85)sprite(t<4?1:t<4.55?2:3,426,feet,t<4?158:t<4.55?197:241);
   else sprite(4+gait(t),tween(t,5.85,8.5,426,744),feet-step(t),238);
  }else{
   scene(0);
   const x=tween(t,8.5,11.7,45,466);
   sprite(4+gait(t),x,325-step(t),188);
   for(let i=0;i<8;i++)box(i*87,350,52,3,i%2?'#f28cff':'#78dcff');
  }
 }else if(id===7||id===9){
  const ice=id===9,base=ice?24:16;
  if(t<5.3){
   const k=t<.85?0:t<1.48?1:t<2.1?2:3;
   if(t<2.8)sprite(base+k,320,feet,[190,210,227,242][k]);
   else sprite(base+4+gait(t),tween(t,2.8,5.3,320,812),feet-step(t),219);
  }else if(!ice&&t<7.35){
   scene(2);
   sprite(20+gait(t),tween(t,5.3,7.35,45,582),317-step(t),200);
  }else if(!ice){
   scene(1);
   sprite(19,320,feet,221);
   const x=tween(t,7.6,8.4,-650,0);
   for(let i=0;i<12;i++){
    box(x+i*56,0,14,360,'#060a1a');box(x+i*56+3,0,4,360,'#576988');
   }
   for(const y of [15,298]){box(x,y,650,14,'#0c0e21');box(x,y,650,3,'#526688')}
   stars(587,293,t-8.4,10);
  }else{
   scene(3);
   if(t<8.5){
    sprite(60,488,212,102,false);
    sprite(28+gait(t),tween(t,5.3,8.5,-60,478),325-step(t),178);
   }else{
    const p=phase(t,8.5,11.9);
    // Cut to a wide shot of the runway for the departure.
    sprite(60,112+685*p*p,221-187*p*p,62,false);
    box(24,23,125,33,'#ec2347');text('ON AIR',86,45,13,'white');
    if(t>=10.4){box(26,295,205,33,'#111834');text('SIGNAL LOST',129,318,14,'#ffcb4b')}
   }
  }
 }else{
  if(t>=7.65)scene(2);
  const second=t>=7.65;
  const flight=second?8:5.4,hit=flight+.75;
  const d=t-flight;
  const x=second?tween(t,7.65,10.5,355,735):tween(t,4.45,7.65,406,622);
  if(t<2.3)sprite(t<1?8:t<1.58?9:10,407,feet,t<1?162:t<1.58?195:235);
  else if(t<4.45)sprite(10,407,feet,235+bob);
  else if(t>=hit&&t<hit+.49)sprite(11,x,feet,213);
  else sprite(12+gait(t),x,feet-step(t),226);
  const hand=d< -1.05?40:d<-.6?41:d<-.38?42:d<-.2?43:d<-.1?44:d<0?45:d<.17?46:47;
  sprite(hand,154,feet,hand===47?196:223);
  if(t>=2.3&&t<4.15){sprite(61,282,80,63,false);text('1 LB',282,105,14)}
  if(d>=0&&d<=.75){
   const f=d/.75;
   const px=260+f*(x-271),py=136-222*f*(1-f)-16*f;
   // Small irregular clumps of minced beef with a parabolic trajectory.
   for(let j=0;j<24;j++){
    const u=sin(j*5+d*9),v=cos(j*3+d*9);
    box(px+u*12,py+v*9,8,7,['#871938','#f66772','#ffafb0'][j%3]);
   }
  }
  stars(x-23,133,t-hit,11,'#ff9c99');
  if(t>=hit&&t<hit+.5)for(let j=0;j<15;j++){
   const f=t-hit;
   box(x-30+sin(j)*f*170,130+cos(j*5)*f*180+560*f*f,6,5,'#e64568');
  }
 }
}

// Four hand-timed webcam expressions. Chat scrolls in response to the captions.
const chat=[
 [0,'raidboss','bro didn’t fight'],
 [1.7,'critroll','ONE HIT'],
 [3.8,'minmax','read the contract'],
 [5.85,'raidboss','yes'],
 [6.15,'critroll','he appeared'],
 [7.65,'minmax','paid any%'],
 [9.5,'raidboss','double dipping'],
 [10.9,'critroll','RUN IT BACK']
];
// Hold the stare for chat's answer and the grin for the appearance fee.
// The two upright frames share the same background and move only the jaw.
function streamPose(t){
 if(t<1.1 || (t>=5.95 && t<6.9))return 2;
 if((t>=7.95 && t<9.1) || (t>=10.55 && t<11.15) || t>=11.8)return 3;
 // Keep his mouth still between phrases.
 if((t>=2.35 && t<2.7) || (t>=3.85 && t<4.1) || (t>=4.95 && t<5.3))return 0;
 return [0,1,1,0,0,1,1,1,0,1,1,0][Math.floor(t*12)%12];
}
const flightChat=[
 [0,'raidboss','HE SAID YOUR NAME'],
 [.65,'critroll','MIDDLE SEAT??'],
 [1.4,'roachmod','typing from 1A'],
 [2.5,'roachmod','room for all six legs']
];
function reaction(c,stream,t){
 // Read chat, repeat the question, then break into a grin on the laugh cue.
 let pose;
 if(t<.4 || (t>=1.05 && t<1.375))pose=2;
 else if((t>=1.375 && t<1.95) || t>=2.5)pose=3;
 else pose=[1,1,0,1,0,0,1,1][Math.floor(t*12)%8];
 webcam(c,stream,pose);
 streamOverlay(c,flightChat,t);
}
function streamScene(c,stream,t){
 webcam(c,stream,streamPose(t));
 streamOverlay(c,chat,t);
}
function webcam(c,stream,pose){
 c.imageSmoothingEnabled=false;
 // Inset the crops to exclude the seam between adjacent webcam frames.
 const w=stream.width/2,h=stream.height/2;
 c.drawImage(stream,Math.floor(pose%2*w)+2,Math.floor(pose/2)*Math.floor(h)+3,
   Math.floor(w)-4,Math.floor(h)-6,0,0,640,360);
}
function streamOverlay(c,feed,t){
 c.textAlign='left';
 c.fillStyle='#ea2346';c.fillRect(15,14,74,24);
 c.fillStyle='#fff';c.font='12px Pixel, monospace';c.fillText('LIVE',29,32);
 c.fillStyle='#08091fec';c.fillRect(89,14,148,24);
 c.font='11px Pixel, monospace';c.fillStyle='#ffdc43';c.fillText('ASMONGOLD',104,32);
 const messages=feed.filter(([at])=>at<=t).slice(-3);
 const start=342-52*messages.length;
 c.fillStyle='#060619e8';c.fillRect(12,start-6,188,52*messages.length+8);
 messages.forEach(([at,nick,message],i)=>{
   const top=start+52*i;
   c.fillStyle=nick==='raidboss'?'#86e3ff':nick==='critroll'?'#ff98ca':'#abff92';
   c.font='10px Pixel, monospace';c.fillText(nick,21,top+16);
   c.fillStyle='#fff';c.font='bold 19px Cond, sans-serif';c.fillText(message,21,top+39,170);
 });
}
