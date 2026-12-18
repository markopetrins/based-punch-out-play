// Jshock’s ending. The room and the skyline share a 1280 x 680 sheet with four webcam poses.
export function delivery(c,[fighter,studio],t){
 c.imageSmoothingEnabled=false;
 const box=(x,y,w,h,col)=>{
  c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
 };
 const draw=(pose,x,y,size)=>c.drawImage(fighter,pose*224,672,224,224,
   Math.round(x-size/2),Math.round(y-size/2),Math.round(size),Math.round(size));
 if(t<2.25){
  c.drawImage(studio,0,0,640,360,0,0,640,360);
  // Carry the launch arc over the arena to the lit penthouse on the right.
  const p=t/2.25,x=-48+630*p,y=195-480*p*(1-p)+46*p;
  const size=44+190*Math.sin(Math.PI*p);
  for(let k=0;k<15;k++){
   const z=(k*31+Math.floor(t*340))%116;
   box(x-size*.3-z,y+Math.sin(k*17)*size*.19+(z+30)*(.64-1.45*p),
       6+z*.33,2,k%3?'#fff7dc':'#ffab30');
  }
  draw(p<.32?0:1,x,y,size);
  return;
 }
 const impact=t-3.75;
 c.drawImage(studio,640,0,640,360,0,0,640,360);
 if(impact>=0){
  // Chipped plaster and exposed bricks frame the opening. See the same skyline through it.
  for(let row=-15;row<=15;row++){
   const extent=Math.round(94*Math.sqrt(1-(row/16)**2));
   const x=386-extent-((row+16)*43%17),y=143+row*5;
   const w=extent*2+((row+17)*13%23);
   box(x-8,y,w+17,5,'#764432');box(x-6,y,w+13,4,'#bc6746');
   box(x-2,y,w+5,5,'#251431');
   c.drawImage(studio,x,y+65,w,5,x,y,w,5);
  }
  for(let k=0;k<38;k++){
   const vx=(k*67%301)-134,vy=-(k*79%226);
   const ground=277+k*53%68;
   const d=Math.min(impact,(-vy+Math.sqrt(vy*vy+4*692*(ground-145)))/1384);
   const x=382+vx*d*2,y=145+vy*d+692*d*d,s=4+k%9;
   box(x,y,s,s*.74,'#814840');box(x,y-2,s-1,s*.6,k%4?'#ffe3d2':'#cd8465');
  }
  const p=Math.min(1,impact/.6);
  const x=379+67*p,y=141+120*p*p;
  const bounce=Math.max(0,impact-.6);
  const up=Math.max(0,190*bounce-515*bounce*bounce);
  box(x-98,326,196,5,'#512f5266');
  if(p<1)draw(1,x,y,84+144*p);
  else draw(impact<1.55||t>=7.6?2:3,x,218-up+2*Math.sin(t*5),249);
  if(impact<.3){
   for(let i=0;i<18;i++){
    const a=2*Math.PI*i/18,r=32+impact*320;
    box(381+r*Math.cos(a),141+r*Math.sin(a),10,8,i%2?'#ffdf31':'#fffbed');
   }
  }
 }
 // Give him a beat to register the hole before he turns and speaks.
 const pose=impact<0?0:impact<1.03?1:t>=5.5&&t<7.35?3:2;
 c.drawImage(studio,pose*320,360,320,320,-6,62,308,308);
 box(12,12,159,25,'#161124ec');box(12,12,54,25,'#e52248');
 c.textAlign='left';c.font='11px Pixel, monospace';c.fillStyle='#fff';
 c.fillText('LIVE',17,31);c.fillStyle='#ffdc43';c.fillText('CUFFEM',84,31);
}
