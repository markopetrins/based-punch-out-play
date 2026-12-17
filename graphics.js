import {pivots,spriteBank} from './boxers.js?v=0.4.0';
import {fighterMotion} from './motion.js?v=0.4.0';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const atlas=new Image(),extra=new Image();
extra.src='./assets/defense.png';
atlas.src='./assets/fighters-hd.png';
let sprites;
export const ready=Promise.all([atlas.decode(),extra.decode()]).then(()=>{sprites=spriteBank(atlas,extra)});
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
function character(c,id,p){
 const s=sprites.bank[p.id];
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
 if(a.phase===undefined||a.phase<2||reduced)return;
 const striking=b.state==='strike',t=striking?b.duration-b.left:-b.left;
 const flight=Math.min(1,Math.max(0,1+t/.22));
 const foe=b.foe.id,side=b.fromLeft?-1:1;
 const x=a.x-(foe===8?9:foe===9?5:0),y=a.y-(foe===8?30:24);
 const dx=-14+side*5-x,dy=(b.low?90:68)-y;
 ctx.save();
 ctx.globalAlpha=Math.max(0,1-Math.max(0,t)*3.3);
 const dot=(x,y,c,size)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),size,size)};
 if(foe===7){
  for(let i=0;i<32;i++){
   const u=i*Math.PI/16,r=18+flight*13+Math.max(0,t)*60;
   for(let j=0;j<4;j++)dot(x+Math.cos(u)*(r+j),y+Math.sin(u)*(r+j),j?'#ffce20':'#fffbd1',1);
  }
 }else if(foe===8){
  for(let k=0;k<3;k++){
   const f=Math.max(0,flight-.27*k),r=Math.max(1,2+f*7+t*13);
   if(!f)continue;
   for(let i=0;i<36;i++){
    const u=i*Math.PI/18;
    dot(x+dx*f+Math.cos(u)*r,y+dy*f+Math.sin(u)*r*.65,i%2?'#cbddff':'#f6faff',1.5);
   }
  }
 }else if(foe===9){
  for(let i=0;i<74;i++){
   const f=flight*(i+1)/74,spread=f*(10+18*Math.max(t,0));
   dot(x+dx*f+Math.sin(i*7+t*17)*spread,y+dy*f+Math.cos(i*3)*spread*.6,
     ['#ff8e17','#ffe75d','#ff5326'][i%3],i%3===0?1.75:1);
  }
 }else{
  for(let i=0;i<28;i++){
   const u=(flight-i*.012)*2.15-.5;
   for(let k=0;k<3;k++)dot(a.x-Math.sin(u)*(23+k*3),a.y-11+Math.cos(u)*(21+k*2),k===1?'#ffda51':'#f9ffe8',1);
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
 signatureFX(a,b);
 effects(dt);
}
