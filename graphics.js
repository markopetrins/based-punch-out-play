import {pivots,spriteBank} from './boxers.js?v=0.3.0';
import {fighterMotion} from './motion.js?v=0.3.0';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const atlas=new Image();
atlas.src='./assets/fighters-hd.png';
let sprites;
export const ready=atlas.decode().then(()=>{sprites=spriteBank(atlas)});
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
 if(!['punch','smash','hurt','block'].includes(type))return;
 const hit=type==='hurt'||(type==='block'&&damage);
 const frame=fighterMotion(b,reduced);
 const [x,y]=hit?frame.incoming:frame.target;
 shake=reduced?0:type==='smash'?3:type==='block'?0:1.5;
 fx.push({x,y,t:0,damage,power:type==='smash',color:type==='block'?'#80e5ff':hit?'#ff625b':'#ffe348'});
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
  if(damage){
    ctx.save();ctx.fillStyle=color;ctx.globalAlpha=Math.min(1,2.6-t*4);
    ctx.font='6px Pixel';ctx.lineWidth=1;ctx.strokeStyle='#15102e';
    const at=y-Math.floor(t*18);
    ctx.strokeText('-'+damage,x+13,at);ctx.fillText('-'+damage,x+13,at);ctx.restore();
  }
  return t<.65;
 });
}
function character(c,id,p){
 const s=sprites.bank[p.id];
 if(!p.floorPose)sprites.legs(c,id,p);
 c.save();c.translate(p.x,p.y);if(p.flip)c.scale(-1,1);
 // Join the back-view shorts just beneath the belt, hiding the sheet cutoff.
 const trim=id===-1&&!p.floorPose&&p.id!==11?(p.id===3?11:19):0;
 c.drawImage(s,0,0,s.width,s.height-trim,-pivots[p.id]/4,-s.height/4,s.width/4,(s.height-trim)/4);
 c.restore();
}
export function paint(b,dt){
 const W=canvas.width,H=canvas.height;
 if(!W||!H)return;
 const {a,h}=fighterMotion(b,reduced);
 const x=Math.round(W/2)+zoom*Math.round(Math.sin(shake*5)*shake);
 const y=Math.round(H*.84)-zoom*101+zoom*Math.round(Math.cos(shake*5)*shake);
 shake=Math.max(0,shake-18*dt);
 ctx.resetTransform();ctx.clearRect(0,0,W,H);ctx.setTransform(zoom,0,0,zoom,x,y);
 ctx.fillStyle='#11134885';
 for(let i=-3;i<=3;i++){
   const w=(a.floorPose?31:23)-i*i;
   ctx.fillRect(a.x-w,a.floor-1+i,w*2,1);
 }
 character(ctx,b.foe.id,a);
 layer.resetTransform();layer.clearRect(0,0,hero.width,hero.height);layer.setTransform(4,0,0,4,63*4,-24*4);
 character(layer,-1,h);
 // Keep the player solid, except for the portion obscuring the rival.
 if(!a.floorPose&&!h.floorPose&&h.force<.75&&!reduced){
   layer.globalCompositeOperation='destination-out';
   layer.globalAlpha=.18*(1-h.force);
   layer.save();layer.translate(a.x,a.y);if(a.flip)layer.scale(-1,1);
   const s=sprites.bank[a.id];
   layer.drawImage(s,-pivots[a.id]/4,-s.height/4,s.width/4,s.height/4);
   layer.restore();
   layer.globalAlpha=1;layer.globalCompositeOperation='source-over';
 }
 ctx.drawImage(hero,-63,24,126,124);
 effects(dt);
}
