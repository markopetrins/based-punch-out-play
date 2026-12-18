// Sprite-local landmarks in texture pixels, before mirroring.
// [left eye x,y, right eye x,y, lower lip x,y]. Omit features behind gloves or props.
// Frame numbers match frames.js, defense.js and the four launch poses in jshock.webp.
const faces=[
 // 14–21
 [72,51,93,51,83,74],[93,56,111,59,100,78],[64,55,84,57,74,78],[80,30,97,26,103,45],
 [59,44,78,37,77,64],[82,26,98,22,93,39],[88,60,108,60,98,81],[104,59,124,59,109,87],
 // 22–29
 [82,41,103,41,93,64],[75,44,95,46,82,66],[66,46,86,47,75,68],[77,17,93,14,96,36],
 [58,30,77,24,76,50],[77,15,91,11,88,25],[103,17,122,17,113,40],[117,44,135,48,124,71],
 // 30–37
 [99,59,129,60,113,86],[107,60,137,62,123,86],[104,60,133,62,118,86],[106,44,140,51,122,63],
 [82,69,108,59,104,86],[87,47,117,42,113,73],[106,72,134,77,119,102],[99,51,129,55,112,74],
 // 38–45
 [67,42,86,35,85,61],[48,34,67,27,71,48],[84,57,104,58,94,77],[53,36,73,31,71,60],
 [71,41,91,35,89,61],[66,40,84,33,84,63],[87,40,106,33,106,60],[77,35,90,33,89,59],
 // 46–53
 [77,49,99,49,88,72],[120,53,137,53,126,75],[85,54,103,54,92,76],[71,38,90,31,92,53],
 [61,61,79,51,81,79],[75,44,91,36,93,56],[80,54,101,54,90,78],[75,56,95,51,89,75],
 // 54–61
 [75,52,97,52,87,76],[91,56,110,57,98,79],[73,56,93,56,82,79],[86,36,102,32,105,53],
 [62,43,80,36,80,61],[80,23,95,19,92,34],[100,24,120,24,112,45],[111,58,130,59,112,85],
 // 62–69
 [81,51,103,51,92,74],[81,51,102,54,90,74],[71,51,92,53,79,74],[88,26,104,22,106,43],
 [67,38,86,31,83,53],[83,18,97,15,95,31],[107,28,127,28,117,54],[90,45,110,43,104,62],
 // 70–77
 [72,50,94,50,83,72],[91,51,112,51,96,72],[69,51,91,51,77,73],[79,22,99,17,102,41],
 [58,43,79,34,77,63],[80,17,95,12,94,30],[84,56,106,56,96,76],[109,50,131,51,116,78],
 // 78–85
 [74,54,97,54,86,77],[82,55,104,58,94,79],[65,54,87,55,76,78],[75,34,94,27,96,49],
 [55,45,76,37,74,61],[80,22,94,17,90,31],[85,60,106,60,95,82],[137,58,158,60,144,89],
 // 86–93
 [72,46,92,46,83,68],[86,45,108,49,95,70],[56,47,77,47,68,69],[80,23,97,19,102,40],
 [61,36,81,31,79,61],[80,22,96,18,95,34],[84,62,103,62,93,82],[104,51,123,51,112,80],
 // 112–119
 [83,55,101,55,92,78],[],[70,51,90,51,80,74],[58,52,78,52,68,75],
 [88,43,108,43,98,65],[],[75,43,96,43,86,65],[67,46,87,46,77,68],
 // 120–127
 [99,63,129,63],[97,63,126,63],[96,53,123,56,108,77],[103,44,129,48,114,67],
 [75,48,96,41,91,73],[60,47,82,39,81,62],[61,48,83,39,78,63],[62,34,79,27,83,60],
 // 128–135
 [84,49,105,49,95,71],[],[83,49,104,49,93,72],[58,53,78,53,68,75],
 [85,54,103,54,94,76],[],[70,51,89,51,80,74],[63,58,83,58,73,79],
 // 136–143
 [85,54,105,54,94,77],[0,0,0,0,66,82],[71,49,91,49,81,69],[63,54,82,54,72,76],
 [87,50,108,50,97,72],[],[72,50,94,50,83,72],[67,56,88,56,78,78],
 // 144–151
 [87,53,107,53,97,76],[],[71,53,92,53,82,76],[68,59,87,59,78,80],
 [88,49,109,49,99,72],[],[74,49,95,49,85,72],[68,54,88,54,78,81],
 // 152–159
 [84,29,104,29,96,43],[111,29,131,29,123,44],[104,43,120,42,115,54],[106,50,122,48,116,65],
 [84,46,106,46,95,68],[77,44,98,42],[94,35,118,33],[84,37,107,35],
 // 160–167
 [72,50,92,50,82,73],[90,51,108,54,100,73],[87,53,108,54,98,76],[76,52,97,54,83,79],
 [83,42,102,42,93,64],[113,44,132,47,120,67],[73,44,93,48,81,69],[71,41,89,45,75,69],
 // 176–183
 [94,21,0,0,100,34],[54,21,0,0,60,34],[97,21,0,0,103,34],[70,21,0,0,76,34],
 [81,37,98,34,93,53],[177,70,190,79,172,87],[170,120,179,127,164,130],[172,123,182,131,165,134],
];
export function landmarks(id){
 if(id>=14&&id<=93)return faces[id-14];
 if(id>=112&&id<=167)return faces[id-32];
 if(id>=176&&id<=183)return faces[id-40];
}

// Indexed pixel stamps. The blank centre keeps the eyes and their expression visible.
const bruise=[
 '    111111     ',
 '  112222211    ',
 ' 1122     11   ',
 ' 121           ',
 ' 12           1',
 '1123        21 ',
 '12334444433321 ',
 '12344444433221 ',
 '1233553333221  ',
 ' 12333222111   ',
 '  1122211      ',
 '   111         '
];
const cheek=[
 ' 112233333221  ',
 ' 1233444443321 ',
 ' 123444433221  ',
 '  1235533211   ',
 '   122221      ',
 '    111        '
];
const scrape=[
 '     2332',
 '   246632',
 ' 246632  ',
 ' 322     '
];
const split=[
 '  222    ',
 ' 24432   ',
 '  46322  ',
 '   4632  ',
 '   472   ',
 '   462   ',
 '    42   ',
 '    46   ',
 '    46   ',
 '    4    '
];
const swelling=[null,[189,45,49,.39],[147,35,61,.63],[78,27,68,.8],[41,17,53,.91],[255,122,111,.59]];
const cut=[null,null,[188,31,37,.79],[214,24,38,.88],[96,5,28,1],null,[242,28,39,1],[255,142,115,1]];

// Rasterize once at native resolution. Blend into the existing shading without
// changing alpha, the outlines, or the anatomy of a tilted or mirrored pose.
export function markFace({data,width},id,stage,flip=false,offsetX=0,offsetY=0){
 const points=landmarks(id);
 if(!stage||!points?.length)return;
 const [x1,y1,x2,y2,mx,my]=points;
 const profile=!x2&&!!x1;
 const span=Math.hypot(x2-x1,y2-y1);
 const scale=profile ? .62:Math.max(.60,Math.min(1.38,span/21));
 const angle=profile||!span?0:Math.atan2(y2-y1,x2-x1);
 const cos=Math.cos(angle),sin=Math.sin(angle);
 function stamp(cx,cy,pattern,palette,amount,ox,oy,rows=pattern.length,mirror=false){
  const radius=Math.ceil(12*scale);
  for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
   const row=Math.round((dy*cos-dx*sin)/scale)+oy;
   if(row<0||row>=rows)continue;
   const col=Math.round((dx*cos+dy*sin)/scale)*(mirror?-1:1)+ox;
   const ink=palette[pattern[row][col]];
   if(!ink)continue;
   const x=offsetX+cx+dx,y=offsetY+cy+dy;
   if(x<0||x>=width||y<0||y*width>=data.length/4)continue;
   const i=(y*width+x)*4;
   if(!data[i+3])continue;
   const shade=Math.min(1,data[i]/125);
   const alpha=ink[3]*amount*(palette===cut?1:shade);
   for(let k=0;k<3;k++)data[i+k]+=alpha*(ink[k]-data[i+k]);
  }
 }
 const shades=id>=70&&id<=77||id>=140&&id<=143||id>=156&&id<=159;
 const glasses=id>=46&&id<=53||id>=128&&id<=131;
 const intensity=[0,.53,.85,1,1];
 function eye(x,y,strong,right){
  if(!x)return;
  const level=strong?stage:Math.max(0,stage-2);
  if(!level)return;
  // Leave lenses intact. Concentrate the swelling on the exposed cheek.
  if(shades||glasses){
   stamp(x,y,cheek,swelling,intensity[level],7,shades?-6:-5,cheek.length,right);
  }else{
   stamp(x,y,bruise,swelling,intensity[level],7,4,bruise.length,right);
  }
 }
 eye(x1,y1,!flip||profile,false);
 eye(x2,y2,flip,true);
 if(mx&&stage>=2){
  const side=flip?-1:1;
  const off=profile?0:Math.round(4*scale*side);
  stamp(mx+Math.round(cos*off),my+Math.round(sin*off),split,cut,stage===2 ? .86:1,4,2,[0,0,5,7,10][stage],flip);
 }
 if(stage===4&&x1&&!profile){
  if(shades||glasses){
   const x=flip?x1:x2,y=flip?y1:y2;
   stamp(x-Math.round(sin*10*scale),y+Math.round(cos*10*scale),scrape,cut,.96,4,1,4,flip);
   return;
  }
  const x=flip?x2:x1,y=flip?y2:y1;
  stamp(x+Math.round(sin*6*scale),y-Math.round(cos*6*scale),split,cut,.94,4,2,5,!flip);
 }
}

export function injured(source,id,stage,flip){
 if(!stage||!landmarks(id)?.length)return source;
 const c=document.createElement('canvas');
 c.width=source.width;c.height=source.height;
 const ctx=c.getContext('2d');
 ctx.drawImage(source,0,0);
 const img=ctx.getImageData(0,0,c.width,c.height);
 markFace(img,id,stage,flip);
 ctx.putImageData(img,0,0);
 return c;
}

// Keep at most one damage level in memory and leave the portrait bank pristine.
export function injuryFrames(bank){
 let current=0;
 const cache=new Map();
 return (id,stage,flip)=>{
  if(current!==stage){cache.clear();current=stage}
  if(!stage)return bank[id];
  const key=2*id+Number(!!flip);
  if(!cache.has(key))cache.set(key,injured(bank[id],id,stage,flip));
  return cache.get(key);
 };
}

// Jshock's airborne and landing poses share a single strip with the ending.
const launches=new WeakMap();
export function launchSheet(source){
 if(launches.has(source))return launches.get(source);
 const c=document.createElement('canvas');
 c.width=896;c.height=896;
 const ctx=c.getContext('2d');
 ctx.drawImage(source,0,0);
 const strip=ctx.getImageData(0,672,896,224);
 for(let i=0;i<4;i++)markFace(strip,180+i,4,false,i*224);
 ctx.putImageData(strip,0,672);
 launches.set(source,c);
 return c;
}
