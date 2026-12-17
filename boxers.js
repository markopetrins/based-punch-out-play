import {frames} from './frames.js';

// Horizontal pivot at the waistband of each actual sheet frame, measured in
// texels from its left edge. A longer punch must not move the planted feet.
export const pivots=[
 14,14,16,13,15,14,16,15,16,23,31,28,39,31,
 20,22,21,21,21,30,28,37,
 21,18,21,21,22,30,28,21,
 20,19,18,20,22,31,27,26,
 19,20,21,20,22,31,19,18,
 19,21,24,20,21,31,32,20,
 19,19,36,21,20,30,26,37,
 20,21,22,22,22,30,24,19,
 28,27,22,26,27,30,18,38,
 20,20,21,22,22,30,18,26,
 21,21,20,20,23,30,24,16,
 20,19,17,19,19,29,17,19
];
// Per-fighter skin, shorts and trim match the supplied waist-up drawings.
export const cast=[
 [0,'#fdf4d9','#f33443'],[1,'#dde8ff','#26459b'],[2,'#159955','#ffc336'],
 [0,'#d32242','#f5fafc'],[1,'#f9f4e8','#ec2a40'],[3,'#cb1a42','#ffbf25'],
 [1,'#159451','#ffcc4d'],[0,'#1c9b54','#f6fcce'],[3,'#353046','#f6b220'],
 [1,'#475cc0','#fff7dc'],[3,'#ad2236','#ffd048']
];
const skins=[
 ['#772b36','#bc513e','#f59c66','#ffda9f'],['#883040','#d56550','#ffaf7b','#ffe5b5'],
 ['#371328','#622238','#93432c','#d57c44'],['#582233','#99362e','#d97845','#ffc17c']
];
const ink='#0b0c20',white='#fff8eb';
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
function tint(hex,level){
 return 'rgb('+rgb(hex).map((n,i)=>Math.round(n+(level<0?[15,7,40][i]-n:255-n)*Math.abs(level)))+')';
}
// Snap the compressed source's near-identical colours to fixed arcade ramps.
// No interpolation or resampling of the faces, gloves or silhouettes.
const palette=[
 '0b0b1c','16152b','25283e','39415c','596786','90a2b8','d0d9e7','fffdf0',
 '2b101c','511928','76212c','972e26','b9482f','d5663c','ed8453','ff9f6a','ffb77f','ffce96','ffdfb2','fff1cf',
 '5f0925','950d24','bd1028','ed1a2a','ff3434','ff6364','ff9990',
 '633111','996115','cd8410','efa119','ffbf22','ffd941','fff48d',
 '0a2c28','005332','007c41','19a44a','38cd50','7def63','bcff98',
 '17204b','25488f','4265ca','52a7ee','8cecff','caefff','903565','e98cac'
].map(v=>rgb('#'+v));
const lookup=new Map();
function index(r,g,b){
 const key=(r>>3)*1024+(g>>3)*32+(b>>3);
 if(!lookup.has(key)){
   let best=Infinity,pick;
   for(const col of palette){
    const d=(r-col[0])**2*2+(g-col[1])**2*3+(b-col[2])**2;
    if(d<best){pick=col;best=d}
   }
   lookup.set(key,pick);
 }
 return lookup.get(key);
}
const eyes={
 14:[16,22,12],15:[17,23,12],22:[17,23,9],23:[23,29,10],
 30:[16,22,11],31:[16,22,11],38:[16,22,12],39:[17,23,12],
 46:[16,22,12],47:[18,24,13],54:[16,22,12],55:[17,23,12],
 62:[17,23,13],63:[17,23,13],70:[24,30,10],71:[25,31,10],
 86:[16,22,12],87:[16,22,12],94:[16,22,11],95:[16,22,11]
};
export function spriteBank(atlas){
 const bank=[],base=[];
 for(const [i,[x,y,w,h]] of frames.entries()){
  const s=document.createElement('canvas');s.width=w;s.height=h;
  const c=s.getContext('2d');c.imageSmoothingEnabled=false;
  c.drawImage(atlas,x,y,w,h,0,0,w,h);
  const buf=c.getImageData(0,0,w,h),d=buf.data;
  for(let k=0;k<d.length;k+=4){
   if(!d[k+3])continue;
   const [r,g,b]=[d[k],d[k+1],d[k+2]];
   const pixel=index(r,g,b);
   d.set(pixel,k);
  }
  // The source cutout mistook blue-black hair for background in the hurt pose.
  if(i===10)for(let j=0;j<11;j++)for(let k=10;k<32;k++){
   const at=(j*w+k)*4;
   if(!d[at+3]&&d[(j*w+k-1)*4+3]&&d.slice(at+4,4*(j*w+33)).some((v,n)=>n%4===3&&v))
    d.set([19,19,39,255],at);
  }
  // Reinstate tiny highlights lost to WebP chroma compression. The two
  // coordinates identify the eye centres under the original eyebrows.
  const face=eyes[i];
  if(face){
   const [left,right,y]=face;
   for(const [x,side] of [[left,-1],[right,1]]){
    const dot=(dx,dy,col)=>d.set([...col,255],4*((y+dy)*w+x+dx*side));
    for(let j=-1;j<3;j++)dot(j,-1,palette[0]);
    dot(-1,0,palette[6]);dot(0,0,palette[0]);
    dot(1,0,palette[0]);dot(2,0,palette[7]);
    dot(0,1,palette[12]);dot(1,1,palette[14]);
   }
  }
  c.putImageData(buf,0,0);bank.push(s);
  if(i<14)base.push(buf);
 }
 let previous;
 function dress(kit){
  if(previous===kit.gloves+kit.trunks)return;
  previous=kit.gloves+kit.trunks;
  const colors=[kit.gloves,kit.trunks].map(rgb);
  for(const [id,buf] of base.entries()){
   const c=bank[id].getContext('2d'),out=c.createImageData(buf.width,buf.height);
   const dst=out.data;dst.set(buf.data);
   for(let k=0;k<dst.length;k+=4){
    const [r,g,b]=[dst[k],dst[k+1],dst[k+2]];
    if(!dst[k+3]||g<=r*1.12||g<=b*1.06)continue;
    const x=k/4%buf.width,y=Math.floor(k/4/buf.width);
    const trunks=id===12?x>=14&&x<53:y>=buf.height-13&&Math.abs(x-pivots[id])<15;
    const col=colors[Number(trunks)];
    const value=g<65?.14:g<110?.33:g<146?.56:g<190?.78:g<220?1:g<246?1.35:1.66;
    for(let j=0;j<3;j++)dst[k+j]=value<=1?col[j]*value+[6,2,24][j]*(1-value):col[j]+(255-col[j])*(value-1);
   }
   c.putImageData(out,0,0);
  }
 }
 return {bank,dress};
}

// Both legs are drawn on the same 1:1 grid as the sprite. Row starts and
// widths describe a half silhouette, including the diagonal hem and boots.
export function legs(c,id,x,top,floor,kit,step){
 const rear=id<0;
 const [skin,color,trim]=rear?[0,kit.trunks,'#e7ffe7']:cast[id];
 const [deep,shadow,mid,lit]=skins[skin];
 const dark=tint(color,-.6),fold=tint(color,-.28),gloss=tint(color,.26);
 for(const s of [-1,1]){
  c.save();c.translate(x,top);c.scale(s,1);
  const bar=(u,v,w,h,col)=>{c.fillStyle=col;c.fillRect(u,v,w,h)};
  const height=Math.max(30,Math.min(39,floor-top-(s===1?0:2)));
  const foot=(rear?13:11)+s*step,knee=foot+Math.round((36-height)*.22);
  const bend=Math.round((height-34)*.5);
  const boot=height-13;
  // Thigh and calf shade ramps with a distinct kneecap.
  for(let y=5;y<boot+2;y++){
   const k=y<14+bend?Math.round(8+(knee-8)*(y-5)/(9+bend)):Math.round(knee+(foot-knee)*(y-14-bend)/Math.max(1,boot-14-bend));
   const r=y<12+bend?6:y<17+bend?5:4;
   bar(k-r,y,r*2+1,1,ink);bar(k-r+1,y,r*2-1,1,shadow);
   bar(k-r+3,y,r*2-4,1,mid);
   if(y<14+bend||y>16+bend)bar(k+1,y,2,1,lit);
   if(y===15+bend)bar(k-3,y,5,1,deep);
  }
  // High-top boot, sock, laces and sole.
  bar(foot-5,boot,10,13,ink);bar(foot-4,boot+1,8,4,white);
  bar(foot-4,boot+2,8,1,fold);bar(foot-4,boot+3,3,2,'#a4b5dd');
  bar(foot-4,boot+5,8,6,'#222040');bar(foot-3,boot+5,2,5,'#585888');
  bar(foot+4,boot+8,3,5,ink);bar(foot+7,boot+10,2,3,ink);
  bar(foot+2,boot+9,4,2,'#404974');bar(foot-4,boot+11,12,1,'#c2cfea');
  for(let i=0;i<3;i++)bar(foot,boot+5+i*2,3,1,'#8aa6dc');
  // Short trunks taper into the waist. The player's sheet already includes the top half.
  const start=rear?-3:-2,hem=rear?7:12;
  for(let y=start;y<hem;y++){
   const r=rear?13+Math.floor((y+3)/4):11+Math.floor((y+2)/3);
   const l=Math.max(0,y-hem+5);
   bar(l,y,r-l,1,ink);
   bar(l?l+1:0,y,r-1-(l?l+1:0),1,y>hem-3?dark:rear?fold:color);
   bar(r-4,y,2,1,trim);bar(r-2,y,1,1,dark);
   if(y>=2&&y<hem-2)bar(2+Math.floor(y/2),y,2,1,fold);
   if(y>=1&&y<hem-3)bar(7,y,2,1,gloss);
  }
  bar(4,hem-1,10,1,ink);bar(4,hem-2,9,1,dark);
  if(!rear){bar(0,-1,10,2,fold);bar(0,1,10,1,dark);bar(0,-1,3,2,trim)}
  c.restore();
 }
}
