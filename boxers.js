// Hand-drawn, resolution-independent sprite parts based on the supplied roster.
// Each pose is anchored at the hips. Coordinates are in 360-line ring space.
const ink='#100e23', white='#fff9e5';
const red='#fa283d', gold='#ffc02b', black='#19192c';
const skins=[
 ['#ffdbac','#f29a66','#bb5039','#762840'],
 ['#ffc48c','#dc7c48','#9b4134','#58203a'],
 ['#d98952','#9e4c2b','#672635','#381835'],
 ['#ffebc4','#ffb889','#d36949','#8b3b3e']
];
const designs=[ // skin, gloves, silk, piping, hair, cut, whiskers, shoulder span
 [0,red,white,'#dc263f',black,'wave','',.96],
 [3,'#334058','#eceafa','#2852b9','#573638','buzz','stubble',1.07],
 [2,gold,'#189963',gold,black,'bald','goatee',.98],
 [0,red,'#dc233d',white,black,'curl','',1.05],
 [3,red,white,'#eb2846','#f6bf56','curl','full',1.06],
 [1,gold,'#d52b46','#ffd534',black,'fringe','goatee',.96],
 [3,white,'#098155',gold,'#b54624','crop','full',1.09],
 [0,'#27cd62','#138c51',white,black,'crop','',1.19],
 [1,gold,'#241d36',gold,'#37212b','bald','full',1.05],
 [3,'#3663c0','#3557a0',white,'#512937','part','',.9],
 [1,red,'#bf2732',gold,black,'buzz','goatee',.95]
];
export const cast=designs.map(([skin,gloves,trunks,trim,hair,cut,beard,span],id)=>
 ({skin:skins[skin],gloves,trunks,trim,hair,cut,beard,span,id}));
export function rookie(kit){
 return {skin:skins[0],gloves:kit.gloves,trunks:kit.trunks,trim:'#eaffc8',hair:black,span:1,id:-1};
}
const paths=new Map(), shades=new Map();
function tint(color,value){
 const id=color+value;
 if(!shades.has(id)){
   const v=parseInt(color.substring(1),16);
   const rgb=[v>>16,v>>8&255,v&255].map((n,i)=>Math.round(n+(value>0?255-n:[17,8,41][i]-n)*Math.abs(value)));
   shades.set(id,'rgb('+rgb+')');
 }
 return shades.get(id);
}
let c;
function move(x,y,r=0,sx=1,sy=sx){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy)}
function back(){c.restore()}
function path(d,fill,line=0,edge=ink){
 let shape=paths.get(d);
 if(!shape){shape=new Path2D(d);paths.set(d,shape)}
 if(fill){c.fillStyle=fill;c.fill(shape)}
 if(line){c.lineWidth=line;c.strokeStyle=edge;c.stroke(shape)}
}
function oval(x,y,w,h,color,line=0){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
 if(line){c.strokeStyle=ink;c.lineWidth=line;c.stroke()}
}
function twice(fn){for(const sign of [-1,1]){move(0,0,0,sign,1);fn(sign);back()}}
function hair(f){
 const {cut,hair:h}=f;
 if(cut==='bald')return;
 const edge={
   wave:'M-22 0L-25 -19L-21 -17Q-24 -29 -12 -30L-15 -34Q-2 -29 6 -35L3 -30Q17 -35 23 -24L20 -24L25 -20L21 0L17 -8L15 -17Q6 -20 -3 -14L-2 -19L-17 -14L-18 -6Z',
   buzz:'M-21 -4Q-25 -28 0 -28Q25 -28 21 -4L16 -15L-15 -15Z',
   curl:'M-23 8Q-31 8 -26 -6Q-32 -12 -25 -18Q-31 -28 -17 -29Q-14 -40 -3 -34Q3 -41 12 -34Q23 -35 23 -26Q32 -24 26 -14Q32 -5 24 1L24 10L17 6L16 -11Q9 -11 11 -19Q6 -9 -4 -7L-1 -16Q-7 -10 -12 -15L-17 -10L-18 5Z',
   fringe:'M-21 4L-26 -10L-22 -8Q-30 -27 -7 -30L-11 -34Q6 -29 8 -33L7 -30Q27 -29 24 -8L26 -10L20 5L16 -12L9 -18Q6 -11 -8 -8L-5 -14L-16 -9Z',
   crop:'M-21 -2L-22 -20L-17 -28L-8 -29L-12 -33L11 -30L20 -26L22 -20L21 -2L16 -9L14 -17Q6 -14 -14 -17L-16 -7Z',
   part:'M-22 3L-24 -18Q-28 -32 -8 -31Q-1 -36 21 -30L16 -28L23 -24L21 -1L15 -15L12 -20Q6 -11 -16 -13Z'
 };
 path(edge[cut],h,2.4);
 path('M-19 -17Q-17 -28 1 -26L-6 -23L7 -25Q0 -21 -13 -21L-9 -23Z',tint(h,.26));
 if(cut!=='buzz')path('M0 -28L10 -28L14 -25L7 -25L11 -23Z',tint(h,.32));
}
function head(f,p){
 const [hi,mid,shade,dark]=f.skin;
 const {id,beard,hair:hc}=f;
 const pain=p.hurt>.24||p.down>.5, shout=p.force>.74||p.dizzy||pain;
 move(p.turn*5,-98+p.nod,p.tilt,(id===7?1.1:id===9?.95:1),1);
 twice(()=>{
  path('M18 -2Q29 -9 24 5L20 11L17 9Z',mid,2);
  path('M19 2L23 0L20 6Z',shade);
 });
 path('M-21 -7Q-22 -27 0 -27Q22 -27 21 -6L18 12L9 22L-6 23L-18 13Z',mid,2.6);
 path('M-18 -2Q-20 -24 -3 -24L7 -22L13 -11L11 -2L15 3L9 7L6 17L-6 18L-14 9Z',hi);
 path('M10 -22L19 -14L16 2L12 8L15 6L12 14L5 21L-4 21L4 17L8 8L5 5L11 0L8 -8L13 -10Z',shade);
 path('M-16 3L-10 6L-8 9L-13 7ZM-6 18L0 16L5 18Z',mid);
 if(f.cut==='bald')oval(-8,-18,6,2.2,'#fff3c7a6');
 if(beard==='full'||beard==='stubble'){
   const b=beard==='full'?tint(hc,-.39):'#55304077';
   path('M-18 0L-13 10L-7 12L-4 8L3 8L7 12L13 9L18 0L17 14L8 24L-7 24L-17 14Z',b,1.2);
   path('M-8 13L-4 10L5 10L9 13L3 16L-4 16Z',mid);
 }
 if(beard==='goatee'){
   path('M-10 13L-5 8L5 8L10 13L1 11ZM-8 16L0 19L7 16L6 22L0 25L-7 22Z',ink);
 }
 move(p.turn*2,0);
 twice(s=>{
   path('M2 -3L10 -8L17 -7L14 0L6 3Z',shade);
   if(pain||p.dizzy||p.blink){
     path('M4 1L9 -2L14 0M6 3L11 2',null,1.7);
   }else{
     path('M3 -2L14 -5L12 1L5 2Z','#fff',1.55);
     oval(7.6-s*p.turn,-.5,2.9,3.2,ink);oval(7,-1.6,.8,.85,'#fff');
   }
   path('M1 -4L12 -10L17 -8L12 -7L4 -2Z',ink,.6);
 });
 if(id===8){
   path('M-20 -6Q-9 -9 -2 -5L2 -5Q10 -9 20 -6L17 3Q8 9 4 4L1 -2L-1 -2L-4 4Q-10 9 -17 3Z',ink,1);
   twice(()=>path('M4 -4L14 -6L7 2ZM11 2L16 -4L17 -3Z','#6984ae'));
 }
 path('M-1 -2L-4 6L1 8L5 5L2 5Z',shade);
 path('M-3 6L0 7L3 6',null,1.1,dark);
 if(shout){
  oval(0,13,7,pain?5:4,ink);path('M-5 11L5 11L4 13L-5 13Z',white);
  oval(-1,15,3,1.15,'#ff6870');
 }else if(id===3||id===7||id===1)path('M-8 14L-5 11L8 11L5 15L-5 16Z',white,1.5);
 else path('M-7 13L-4 12L3 12L7 11M-2 15L2 15',null,1.45);
 back();hair(f);back();
}
function rearHead(p){
 move(5+p.turn*5,-99+p.nod,p.tilt);
 path('M-20 -4L23 -8L22 10L16 19L-3 19Z','#f79c61',2);
 path('M8 -7L18 13L6 19L-9 14Z','#9c493d');
 path('M-17 13L-23 6L-20 5L-26 -5L-23 -4L-26 -19L-21 -15L-20 -24L-16 -22Q-14 -30 -3 -30L-6 -34Q-1 -30 14 -33L10 -29L24 -27L21 -23L27 -19L24 -4L20 3L17 -4L12 4L10 13L6 10L-3 16L-3 13L-14 17Z','#15152d',2.6);
 path('M-22 -11L-18 -20L-16 -17Q-7 -30 13 -26L8 -23L20 -23L17 -18L9 -19L-3 -12L0 -18L-10 -14L-7 -19Z','#353d65');
 path('M-14 -20L-7 -25L3 -26L-4 -23L-1 -23Z M9 -22L17 -22L14 -20Z','#7482ac');
 path('M-20 -6L-11 6L-11 0L-5 6L3 -6L2 2L11 -5L7 8L-4 12L-13 14Z',ink);
 path('M16 8Q15 -2 21 0Q26 1 21 10L17 11','#fea777',1.6);
 path('M18 6L21 3L20 7','#94403a');
 back();
}
function torso(f,p,rear){
 const [hi,mid,shade,dark]=f.skin;
 path('M-13 -85L13 -85L17 -74L39 -66L49 -52L35 -32L24 -5L23 6L-23 6L-26 -10L-36 -34L-49 -54L-39 -66L-17 -74Z',mid,2.8);
 if(rear){
   path('M-18 -75Q-2 -65 16 -75L31 -69Q19 -45 37 -39L25 -6L24 5L-25 5L-36 -37Q-22 -51 -32 -68Z','#19192e',2.5);
   path('M-29 -66L-20 -72Q-8 -65 6 -68L-18 -62L-17 -44L-7 -50L-14 -36L-22 -31L-21 -12L-32 -39Q-21 -46 -29 -66Z','#39395a');
   path('M24 -58L18 -36L8 -29L17 -31L5 -17L22 -24L22 -15L-11 -6L23 -9L32 -39Z','#09091c');
   path('M-24 -9L1 -13L-22 -6ZM-18 -52L-12 -57L-5 -59L-17 -57Z','#585679');
 }else{
   twice(()=>{
     path('M2 -55Q8 -68 31 -63L37 -49L32 -39L24 -37L4 -40Z',hi);
     path('M0 -45L5 -39L23 -37L34 -41L28 -29L20 -23L24 -23L17 -16L20 -17L16 -6L5 -3L9 -11L10 -33L2 -36Z',shade);
     path('M0 -40Q22 -33 32 -40M5 -55L18 -62M17 -32L26 -34',null,1.6,dark);
     path('M2 -33L10 -32L9 -24L2 -25ZM2 -21L9 -21L7 -15L2 -15ZM2 -12L8 -12L7 -7L2 -7Z',hi);
     path('M0 -24L9 -23L13 -27L10 -21ZM0 -15L9 -15L12 -17L9 -13Z',shade);
     path('M5 -59L13 -72L25 -67L16 -69Z',hi);
     oval(22,-43,2,1.1,shade);
   });
   path('M-16 -79L17 -82L11 -66L0 -60L-9 -66Z',shade);
   path('M1 -58L4 -64L16 -73L10 -63Z',dark);
   path('M0 -37L0 -25M0 -10L0 -8',null,1.6,shade);
 }
}
function shorts(f,rear){
 const a=f.trunks,b=tint(a,-.37),d=tint(a,-.65);
 path('M-24 -6L24 -6L36 32L5 40L0 30L-5 40L-37 33Z',a,2.8);
 twice(()=>{
   path('M2 26L16 15L10 14L21 5L28 9L32 28L8 36L6 30L22 23Z',b);
   path('M4 35L12 28L31 23L34 31L7 38Z',d);
   path('M19 2L24 2L33 30L29 31Z M6 36L34 28L34 31L6 39Z',f.trim);
   path('M4 5L7 21L10 10L14 13L16 4Z',tint(a,.32));
 });
 path('M-25 -7Q0 -4 25 -7L26 4Q1 7 -26 4Z',b,2.4);
 for(let i=-22;i<=22;i+=4)oval(i,0,1,3,a);
 path('M-24 -5L24 -5L24 -3L-23 -3Z',f.trim);
 if(!rear){
   path('M-10 -5L10 -5L10 5L-10 5Z',f.trim,1.5);
   path('M0 -4L2 -1L6 -1L3 1L4 4L0 2L-4 4L-3 1L-6 -1L-2 -1Z',ink);
 }
}
function legs(f,pose){
 const {hip,step,sink}=pose,[hi,mid,shade]=f.skin;
 // Knees flex as weight transfers. The soles stay on the canvas.
 for(const s of [1,-1]){
   const foot=s*34-hip+step*s;
   const end=115-s*6-sink;
   const knee=s*(28+sink*.44)-hip*.45;
   move(foot,end);
   path('M-10 -39L9 -39L10 -17L18 -11L19 -3Q6 3 -11 -1L-12 -16Z','#22203d',2.8);
   path('M-9 -40L9 -40L9 -23L-10 -23Z',white,1.8);
   path('M-9 -36L9 -36L9 -32L-9 -32Z M-8 -20L-3 -20L-4 -9L-8 -7Z',f.gloves);
   path('M-10 -4L17 -6L17 -3L-10 -1Z M0 -19L7 -20L7 -18L0 -17ZM1 -14L8 -16L9 -14L2 -12Z',white);
   back();
   move(knee,51-sink*.4);
   const dx=foot-knee,dy=end-36-(51-sink*.4);
   move(0,0,-Math.atan2(dx,dy),s,Math.hypot(dx,dy)/29);
   path('M-12 -4L13 -4Q15 8 8 29L-9 29L-13 11Z',mid,2.7);
   path('M-12 0L-4 5L-7 11L-3 26L-8 26Z',shade);
   path('M4 7L11 5L6 21Z',hi);
   back();
   move(0,0,Math.atan2(s*16-knee,32),s,1);
   path('M-14 -32L15 -32L13 0Q5 14 -11 4L-14 -4Z',mid,2.5);
   path('M-14 -27L14 -28L13 -18L-6 -11L-9 -1Z',shade);
   path('M3 -11L11 -14L10 -2L0 3L-4 -2Z',hi);
   back();back();
 }
}
function glove(a,x,y,s,angle,scale=1){
 move(x,y,angle,s*scale,scale);
 const b=tint(a,-.33),d=tint(a,-.62);
 path('M-11 9L11 8L12 23L-11 24Z',b,2.5);
 path('M-10 16L10 15L10 21L-10 21Z',white,1);
 path('M-13 10Q-19 9 -19 0L-18 -8Q-17 -19 -5 -21Q13 -24 17 -13Q23 4 13 13Q0 19 -13 10Z',a,2.6);
 path('M-9 7Q8 11 14 -6L13 -13L18 -8Q22 2 12 12L0 14L-11 11Z',b);
 path('M-13 8Q-2 15 12 9L9 13L0 15Z',d);
 path('M-16 -6Q-9 -9 -6 1L-2 7Q-1 11 -8 11Q-18 10 -19 1Z',b,1.7);
 path('M-17 -3Q-10 -7 -9 3L-16 1Z',a);
 path('M-15 -10Q-11 -21 3 -18L-3 -16L-7 -10L-13 -8Z',tint(a,.63));
 path('M-11 -13L-6 -16L-8 -12ZM4 -18L11 -15L6 -15Z','#fff9');
 back();
}
// Draw both segments along the actual shoulder, elbow and wrist axes.
function segment(f,x,y,X,Y,s,fore){
 const [hi,mid,shade,dark]=f.skin;
 let w=X-x,h=Y-y,len=Math.hypot(w,h);
 if(len<10){oval(x,y,10,10,mid,1.8);return}
 move(x,y,-Math.atan2(w,h),s,len/36);
 if(fore){
   path('M-11 -3Q-18 11 -8 36L9 36Q16 10 11 -2Q1 -12 -11 -3Z',mid,2.25);
   path('M-9 -3L-4 7L-7 17L-3 35L-8 35Q-15 13 -9 -3Z',shade);
   path('M0 4L5 0Q13 6 6 28L2 16Z',hi);
 }else{
   path('M-13 0Q-10 -14 4 -14Q18 -13 17 6L14 15Q17 25 11 38Q0 48 -11 37L-14 21Z',mid,2.6);
   path('M-12 2L-5 9L-8 18L-5 29L1 39L-8 38L-13 23Z',shade);
   path('M-9 -5Q3 -18 13 -6L15 3L9 10L1 8L5 5L-4 6Z M7 14L12 13L11 26L6 31L3 22Z',hi);
   path('M-5 12Q5 16 11 9L5 15ZM-7 23L-3 32L-8 29Z',dark);
   path('M0 -9L8 -8L12 -4L6 -5Z','#fff7');
 }
 back();
}
function arm(f,p,s,rear){
 const attacking=p.side===s,reach=attacking?p.force:0, pull=attacking?p.pull:0;
 const other=attacking?0:p.force;
 const guard=p.block,win=p.win||0;
 const shoulder=s*37*f.span*(1-.21*p.force);
 const sx=shoulder+p.turn*9,sy=-55-reach*(p.high?15:4)+win*-8;
 let x=s*(30+ (rear?7:0)-guard*8)+p.turn*6;
 let y=(rear?-58:-64)+(s===1?4:-4)+p.bob*s-guard*20;
 if(!rear){
   if(f.id===2||f.id===1)y+=s===1?22:-8;
   if(f.id===7||f.id===10)x*=1.17;
   if(f.id===5)y-=s*9;
   y+=p.dizzy*30+p.hurt*12;
 }
 x+=s*(pull*(p.special?43:29)+p.hurt*12-other*5+win*35);
 y+=pull*(p.special?-19:12)+other*6-win*70;
 x+=(p.tx-x)*reach;
 y+=(p.ty-y)*reach;
 const neutralElbow=shoulder+s*(6+16*pull);
 let ex=neutralElbow+(x-neutralElbow)*reach*.47+s*win*9;
 let ey=-16+p.dizzy*10-pull*11-win*64;
 const arc=Math.sin(reach*Math.PI);
 ex+=s*arc*(p.hook?36:8);
 ey+=arc*(p.power?9:p.hook?-38:-6);
 ey+=((sy+y)/2+11-ey)*reach;
 // Prevent a short, foreshortened arm from inverting the cuff.
 const angle=Math.atan2(x-ex,Math.max(8,ey-y));
 const size=1+reach*(rear?-.08:.48)+pull*.12;
 const wx=x-Math.sin(angle)*15*size,wy=y+Math.cos(angle)*15*size;
 segment(f,sx,sy,ex,ey,s,false);
 segment(f,ex,ey,wx,wy,s,true);
 glove(f.gloves,x,y,s,angle*.77,size);
}
export function draw(ctx,f,p,{rear=false,portrait=false}={}){
 c=ctx;c.lineJoin='round';c.lineCap='round';
 if(!portrait)legs(f,p);
 move(0,0,p.lean);
 move(0,0,0,f.span*(1-Math.abs(p.turn)*.1),1);
 torso(f,p,rear);back();
 if(rear)rearHead(p);else head(f,p);
 back();
 shorts(f,rear);
 move(0,0,p.lean);
 arm(f,p,-p.side,rear);arm(f,p,p.side,rear);
 back();
}
export function pose(){
 return {turn:0,lean:0,nod:0,tilt:0,force:0,hurt:0,dizzy:0,block:0,hip:0,step:0,
   sink:0,pull:0,bob:0,side:1,tx:0,ty:-60};
}
