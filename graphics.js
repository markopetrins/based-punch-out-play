import {draw,cast,rookie,pose} from './boxers.js';
import {fighterMotion,ease} from './motion.js';
let player;
export function dress(kit){player=rookie(kit)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
export function portrait(canvas,id,t=0){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const rear=id<14,index=Math.floor((id-14)/8),frame=rear?0:(id-14)%8;
 const f=rear?player:cast[index],p=pose();
 const beat=reduced?0:Math.sin(t*6),phase=reduced||!t?1:ease(t*4);
 p.bob=beat*2;p.nod=beat;p.tilt=beat*.023;p.blink=t>0&&t%2.6>2.48;
 p.turn=rear?.45:0;
 if(frame===1||frame===6){p.pull=.66*phase;p.special=frame===6;p.lean=.09*phase;p.turn=phase}
 if(frame===2||frame===7){p.tx=42;p.ty=-75;p.force=phase;p.lean=-.07*phase}
 if(frame===3){p.hurt=phase;p.tilt=-.19*phase;p.lean=-.11*phase}
 c.clearRect(0,0,w,h);c.save();c.translate(w/2,h*.94);
 const k=Math.min(h/152,w/180);c.scale(k,k);draw(c,f,p,{rear,portrait:true});c.restore();
}
const canvas=document.querySelector('#stage'),ctx=canvas.getContext('2d');
const hero=document.createElement('canvas'),layer=hero.getContext('2d');
function fit(){
 const box=canvas.getBoundingClientRect();
 if(!box.height)return;
 const scale=Math.min(2,window.devicePixelRatio||1,2800/box.width);
 canvas.width=Math.round(box.width*scale);canvas.height=Math.round(box.height*scale);
 hero.width=canvas.width;hero.height=canvas.height;
}
new ResizeObserver(fit).observe(canvas);
let fx=[],shake=0;
export function spark(type,damage,b){
 if(!['punch','smash','hurt','block','down'].includes(type))return;
 const hit=type==='hurt'||(type==='block'&&damage);
 if(type==='down')return;
 const frame=fighterMotion(b,reduced);
 const [x,y]=hit?frame.incoming:frame.target;
 shake=reduced?0:type==='smash'?5:type==='block'?1:2.6;
 fx.push({x,y,t:0,damage,power:type==='smash',color:type==='block'?'#80e5ff':hit?'#ff625b':'#ffe348'});
}
export function clearFX(){fx=[];shake=0}
function effects(dt){
 fx=fx.filter(p=>{
  p.t+=dt;
  const {x,y,t,damage,power,color}=p;
  if(t<.2&&!reduced){
   ctx.save();ctx.translate(x,y);ctx.globalAlpha=1-ease(t/.2);
   ctx.fillStyle=color;
   for(let i=0;i<12;i++){
     ctx.rotate(Math.PI/6);
     const r=(power?32:20)+t*188;
     ctx.beginPath();ctx.moveTo(r*.55,-2);ctx.lineTo(r*(i%2?1.45:1.04),0);ctx.lineTo(r*.55,2);ctx.fill();
   }
   ctx.fillStyle='#fffbe0';ctx.beginPath();
   for(let i=0;i<16;i++){
    const r=(i%2?7:25)*(1-t*4);
    ctx.lineTo(Math.cos(i*Math.PI/8)*r,Math.sin(i*Math.PI/8)*r);
   }
   ctx.fill();ctx.restore();
  }
  if(damage){
    ctx.save();ctx.fillStyle=color;ctx.globalAlpha=Math.min(1,2.6-t*4);
    ctx.font='bold 17px Display';ctx.lineWidth=3;ctx.strokeStyle='#15102e';
    ctx.strokeText('−'+damage,x+44,y-60*t);ctx.fillText('−'+damage,x+44,y-60*t);ctx.restore();
  }
  return t<.65;
 });
}
function character(c,f,p,rear){
 c.save();c.translate(p.x,p.y);
 if(p.down){c.rotate((rear?-1:1)*p.down*1.53);c.scale(1-p.down*.28,1-p.down*.18)}
 draw(c,f,p,{rear});c.restore();
}
export function paint(b,dt){
 const W=canvas.width,H=canvas.height;
 if(!W||!H)return;
 const {a,h}=fighterMotion(b,reduced);
 const unit=Math.min(H/360,W/296);
 const x=W*.5+unit*Math.sin(shake*4)*shake,y=H-360*unit+unit*Math.cos(shake*5)*shake;
 shake=Math.max(0,shake-38*dt);
 for(const c of [ctx,layer]){
   c.resetTransform();c.clearRect(0,0,W,H);c.setTransform(unit,0,0,unit,x,y);
 }
 ctx.fillStyle='#10143c83';ctx.beginPath();ctx.ellipse(a.x,308,73+(a.down||0)*34,10,0,0,Math.PI*2);ctx.fill();
 character(ctx,cast[b.foe.id],a,false);
 character(layer,player,h,true);
 ctx.save();ctx.resetTransform();
 // The rear boxer becomes translucent only while obscuring the opponent.
 ctx.globalAlpha=.76+.24*Math.max(h.force,h.win,h.down||0,a.down||0,Math.abs(b.slip));
 ctx.drawImage(hero,0,0);ctx.restore();
 effects(dt);
}
