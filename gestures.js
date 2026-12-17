// Each contact resolves once. Hands follow the starting half of the ring.
// A short swipe stays active through the current telegraph, never a whole combo.
export function gestures(b){
 const active=new Map();
 let latch=null;
 function release(){
  if(latch)b.release(latch.key);
  latch=null;
 }
 function defend(p,key){
  release();
  p.used=true;
  b.press(key);
  latch={key,p,seconds:0};
 }
 function punch(p,high){
  p.used=true;
  const held=b.keys.has('high');
  if(high)b.press('high');
  b.press(p.hand);b.release(p.hand);
  if(high&&!held)b.release('high');
 }
 return {
  down(id,x,y,width){
   active.set(id,{x,y,hand:x<width/2?'jab':'cross',age:0,used:false,threshold:Math.max(16,Math.min(32,width*.055))});
  },
  move(id,x,y){
   const p=active.get(id);
   if(!p||p.used)return;
   const dx=x-p.x,dy=y-p.y;
   if(Math.max(Math.abs(dx),Math.abs(dy))<p.threshold)return;
   if(Math.abs(dx)>Math.abs(dy))defend(p,dx>0?'right':'left');
   else if(dy>0)defend(p,'defend');
   else punch(p,true);
  },
  up(id,cancel=false){
   const p=active.get(id);
   if(!p)return;
   active.delete(id);
   if(!p.used&&!cancel)punch(p,false);
   if(latch?.p===p){
    if(cancel||p.hold)release();
    else if(b.state==='wind')latch.attack=b.moves;
    else latch.seconds=.34;
   }
  },
  step(dt){
   // Follow the attack itself so impact freezes cannot expire a swipe early.
   if(latch?.attack!==undefined&&(b.state!=='wind'||latch.attack!==b.moves))release();
   if(latch?.seconds>0&&(latch.seconds-=dt)<=0)release();
   for(const p of active.values())if(!p.used&&(p.age+=dt)>=.16){
    p.hold=true;defend(p,'defend');
   }
  },
  reset(){active.clear();release()}
 };
}
