import {frames,pivots as baseAnchors} from './frames.js?v=0.9.0';
import {poses,anchors} from './defense.js?v=0.9.0';
export const pivots=[...baseAnchors,...anchors];

// Front-facing leg variant, shorts colour, waistband width in texture pixels.
export const cast=[
 [0,'#fdf4ef',87],[3,'#edf3ff',97],[0,'#272339',96],
 [0,'#292639',85],[0,'#d32242',90],[3,'#f9f4e8',87],
 [0,'#1c9b54',94],[0,'#353046',87],
 [3,'#3747b5',84],[1,'#ce2236',85]
];
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
function shade(data,i,colour,value){
 // Keep the highlights and the dark seams of the original material.
 const light=Math.max(0,(value-190)/65),dark=Math.min(1,value/190);
 for(let k=0;k<3;k++)data[i+k]=colour[k]*dark*(1-light)+255*light;
}
function crop(atlas,[x,y,w,h]){
 const c=document.createElement('canvas');
 c.width=w;c.height=h;
 c.getContext('2d').drawImage(atlas,x,y,w,h,0,0,w,h);
 return c;
}
function recolour(source,fn){
 const c=crop(source,[0,0,source.width,source.height]);
 const ctx=c.getContext('2d'),img=ctx.getImageData(0,0,c.width,c.height);
 for(let i=0;i<img.data.length;i+=4){
  const d=img.data;
  if(d[i+3])fn(d,i,d[i],d[i+1],d[i+2],(i/4)%c.width,Math.floor(i/4/c.width)/c.height);
 }
 ctx.putImageData(img,0,0);
 return c;
}
// A loose folded trouser silhouette from under the tunic to the boots.
function tunban(canvas){
 const ctx=canvas.getContext('2d');
 const palette=['#16162e','#727295','#a7a9c9','#dedcf0','#fffdf7'];
 for(const sign of [-1,1]){
  for(let y=22;y<142;y++){
   const t=(y-22)/120;
   const x=Math.round(canvas.width/2+sign*(23+22*t));
   const r=Math.round(25+Math.sin(Math.PI*t)*5-12*t**5);
   for(let k=-r;k<=r;k++){
    const u=k/r,fold=Math.sin(10*u+3*t+Math.cos(6*t))+Math.cos(18*t+u*3)*t;
    const tone= Math.abs(k)>r-2?0:Math.abs(u)>.82?1:fold<-.85?2:fold>.3?4:3;
    ctx.fillStyle=palette[tone];ctx.fillRect(x+k*sign,y,1,1);
   }
  }
 }
}
// Clavicular's redraw keeps the animation IDs and the original texture sizes.
// Each pair gives the pose ID and its local waistband centre (mat centre for 67).
export const clavicularPoses=[
 [62,93],[63,85],[64,84],[65,97],
 [66,89],[67,98],[68,114],[69,102],
 [136,95],[137,66],[138,81],[139,73],
 [152,94],[153,117],[154,108],[155,115]
].map(([id,waist],i)=>{
 const [,,w,h]=id<frames.length?frames[id]:poses[id-frames.length];
 return {id,waist,rect:[i%4*240+Math.floor((240-w)/2),Math.floor(i/4)*208+Math.floor((208-h)/2),w,h]};
});
export function spriteBank(atlas,extra,shock,clavicular){
 const source=frames.map(f=>crop(atlas,f)),bank=source.concat(poses.map(f=>crop(extra,f)));
 // Jshock has its own sheet. Keep the existing pose IDs and waist anchors.
 const waist=[113,142,115,112,119,127,93,96,114,114,106,111];
 waist.forEach((cx,i)=>{
  const id=i<8?30+i:120+i-8;
  const base=[215,212,215,214,211,210,211,210,209,206,210,208][i];
  bank[id]=crop(shock,[i%4*224,Math.floor(i/4)*224,224,base]);
  pivots[id]=cx;
 });
 for(const {id,waist,rect} of clavicularPoses){
  bank[id]=crop(clavicular,rect);
  pivots[id]=waist;
 }
 const front=cast.map(([leg,hex])=>{
  const colour=rgb(hex);
  return recolour(source[104+leg],(d,i,r,g,b,x,y)=>{
   if(y<.39&&r-g<27&&g>32)shade(d,i,colour,(g+b)*.43);
  });
 });
 // Continue the costume through the lower body during the signature only.
 const suits=new Map();
 for(const [id,colour] of [[7,'#902338'],[8,'#243661'],[9,'#f8fbff']]){
  const tint=rgb(colour);
  suits.set(id,recolour(source[104+cast[id][0]],(d,i,r,g,b,x,y)=>{
   if(y>=.83||Math.max(r,g,b)<35)return;
   const brightness=y<.38?(g+b)*.43:r*.56+g*.38;
   shade(d,i,tint,Math.min(202,brightness));
  }));
 }
 tunban(suits.get(9));
 // Shoulder centres in the back-view sheet. Apply the bruises only to
 // skin pixels, keeping all custom glove and trunk colours intact.
 const shoulder={
  0:[110,104],1:[38,103],2:[135,116],3:[129,77],4:[120,96],5:[95,101],
  6:[99,85],7:[94,88],8:[97,92],9:[39,140],10:[94,87],11:[144,65],
  12:[162,53],13:[143,105],94:[51,100],95:[151,117],96:[136,114],
  97:[145,113],98:[119,89],99:[61,89],100:[126,117],101:[80,164],
  102:[124,90],103:[44,144]
 };
 const worn=new Map();
 function playerFrame(id,stage){
  if(!stage||!shoulder[id])return bank[id];
  const key=id*4+stage;
  if(!worn.has(key)){
   const [cx,cy]=shoulder[id];
   worn.set(key,recolour(bank[id],(d,i,r,g,b,x)=>{
    if(r<93||g<50||r-g<25||g-b<8)return;
    const dx=x-cx,dy=Math.floor(i/4/bank[id].width)-cy;
    const r2=dx*dx+(dy+dx*.42)**2*1.75;
    const tint=r2<38*stage ? .26+stage*.14 : r2<97*stage ? .13*stage : 0;
    if(!tint)return;
    d[i]=r*(1-.52*tint);d[i+1]=g*(1-.79*tint);d[i+2]=b*(1-.32*tint)+30*tint;
   }));
  }
  return worn.get(key);
 }
 function dress({gloves,trunks}){
  worn.clear();
  const glove=rgb(gloves),short=rgb(trunks);
  for(const id of [...Array.from({length:14},(_,i)=>i),...Array.from({length:8},(_,i)=>94+i),102,103,108,109,110,111]){
   bank[id]=recolour(source[id],(d,i,r,g,b,x,y)=>{
    if(g<r+12||g<b+12)return;
    const waist=Math.abs(x-pivots[id])<(id===12?66:id===11?53:62);
    const shorts=id>=108||(waist&&y>(id===11?.56:id===3?.66:id===12?.32:.75));
    if((shorts?trunks:gloves)==='#31d05c'){
     if(id>=108){d[i]=Math.round(g*.28);d[i+2]=Math.round(g*.05)}
     return;
    }
    shade(d,i,shorts?short:glove,g*.88+r*.12);
   });
  }
 }
 function legs(ctx,foe,p){
  const back=foe<0;
  const pose=p.id===3?110:p.id===11||p.id===4?109:p.force>.75?111:108;
  const s=back?bank[pose]:p.phase!==undefined&&suits.has(foe)?suits.get(foe):front[foe];
  const width=(back?110:cast[foe][2])/4*(back?1.57:2.26);
  const anchor=back&&pose===111?.68:.5;
  const overlap=back?8.5:3;
  ctx.drawImage(s,Math.round((p.x-width*anchor)*4)/4,p.y-overlap,
    Math.round(width*4)/4,Math.max(10,p.floor-p.y+overlap));
 }
 return {bank,dress,legs,playerFrame};
}
