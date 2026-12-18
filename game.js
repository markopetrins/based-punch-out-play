import {gestures} from './gestures.js?v=0.9.0';
import {storyFrame} from './motion.js?v=0.12.0';
import {roster,careerWins,expertStart} from './roster.js?v=0.11.1';
import {Bout} from './bout.js?v=0.12.0';
import {portrait,dress,ready,paint,spark,clearFX} from './graphics.js?v=0.12.0';
import {sound,crowd,audioOn,filmSound,songLoad,songPlay,songPause,songStop} from './audio.js?v=0.12.0';
import {endings,clock} from './endings.js?v=0.10.0';
import {preloadFilm,drawFilm} from './film.js?v=0.11.0';

const $=s=>document.querySelector(s);
const game=$('#game'),main=$('#main');
const iconPaths={
  sound:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8M19 5q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="m16 9 6 6m-6 0 6-6"/>',
  full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  play:'<path d="M6 3v18l14-9Z" fill="currentColor"/>',
  person:'<circle cx="12" cy="7" r="4" fill="currentColor"/><path d="M4 21v-2a8 6 0 0 1 16 0v2Z" fill="currentColor"/>',
  controls:'<path d="M8 6h8q4 0 5 6l1 6q0 5-6-1H8q-6 6-6 1l1-6q1-6 5-6Z"/><path d="M6 12h5m-2.5-2.5v5m6-2h.1m2.8-2h.1"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  pause:'<path d="M7 4v16m10-16v16" stroke-width="5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  check:'<path d="m4 13 5 5L20 6"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">'+iconPaths[k]+'</svg>';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const get=()=>{try{return JSON.parse(localStorage.getItem('based-punch-out-v1'))||{}}catch{return {}}};
const swatches=['#31d05c','#ff383f','#2998ff','#ffbd24','#cc66ff','#fcfaf0'];
const profile={name:'Rookie',gloves:swatches[0],trunks:swatches[0],wins:0,sound:true,...get()};
profile.wins=careerWins(profile);
profile.careerVersion=2;
let touchInput;
// On-screen coaching prompts (slip direction, open targets, counters) unlock after the last bout.
const cuesUnlocked=()=>profile.wins>=roster.length;
const cuesOn=()=>cuesUnlocked()&&profile.cues!==false;
function save(){try{localStorage.setItem('based-punch-out-v1',JSON.stringify(profile))}catch{$('#announcer').textContent='Saving is unavailable in this browser.'}}
let movie=null;
let screen='',rank=Math.min(roster.length-1,profile.wins),bout,beat=0,draft,paused=false,focus=0,ending=0;
const btn=(id,label,ic='',extra='')=>'<button class="action '+extra+'" data-go="'+id+'"><span>'+(ic?icon(ic):'')+label+'</span></button>';
const tool=(id,ic,text)=>'<button data-go="'+id+'" class="tool" aria-label="'+text+'" title="'+text+'">'+icon(ic)+'</button>';
function tools(){
  $('#tools').innerHTML=(screen==='fight'?tool('pause',paused?'play':'pause',paused?'Resume':'Pause'):'')+
  tool('sound',profile.sound?'sound':'mute',profile.sound?'Mute sound':'Enable sound')+
  (document.fullscreenEnabled?tool('full','full',document.fullscreenElement?'Exit fullscreen':'Fullscreen'):'');
}
function page(id,html){
  cancelAnimationFrame(sceneTimer);if(movie)songStop();movie=null;touchInput?.reset();touchInput=null;
  screen=id; main.innerHTML=html;main.scrollTop=0;game.className=id;focus=0;tools();
  main.querySelectorAll('[data-pose]').forEach(el=>portrait(el,+el.dataset.pose));
  $('#announcer').textContent=main.querySelector('h1,h2')?.textContent||id;
}
const frame=(id,css='')=>'<canvas width="288" height="240" class="'+css+'" data-pose="'+id+'" aria-hidden="true"></canvas>';
const foePic=(id,pose=0)=>frame(storyFrame(id,pose),'rival');
const close=tool('home','close','Back to title');
function home(){
  paused=false;bout=null;dress(profile);
  const circuit=roster.slice(expertStart).map(r=>`<span class="mug"><span class="shot">${foePic(r.id,6)}</span><b>${r.name}</b><small>${r.special}</small></span>`).join('');
  const status=profile.wins>=roster.length?'Circuit cleared':profile.wins>=expertStart?'Unlocked · '+(profile.wins-expertStart)+' / 4 beaten':'Locked · '+(expertStart-profile.wins)+(profile.wins===expertStart-1?' win':' wins')+' to go';
  page('home',`<div class="titleStage">
  <section class="titleMenu">
    <h1 aria-label="Chud Punch Out!!">
      <span class="logo top" data-text="CHUD">CHUD</span>
      <span class="logo bottom" data-text="PUNCH OUT!!">PUNCH OUT!!</span>
    </h1>
    <div class="options">
      ${btn('ladder',profile.wins===roster.length?'Replay career':profile.wins?'Continue career':'Start career','play','gold')}
      ${btn('locker','My fighter','person')}
      ${btn('guide','How to play','controls')}
      ${cuesUnlocked()?btn('cues','Fight cues: '+(cuesOn()?'On':'Off'),cuesOn()?'check':'close'):''}
    </div>
  </section>
  <div class="poster"><img src="./assets/title.webp?v=0.9.0" width="1254" height="1254"
    alt="Expert Circuit fighters Clavicular, Nick Fuentes, Andrew Tate and Sneako" draggable="false"></div>
  </div>
  <button class="circuit" data-go="ladder" aria-label="Expert Circuit, ${status}. Open the fight card">
    <span class="circuitHead"><strong>Expert Circuit</strong><em>${status}</em></span>
    <span class="mugs">${circuit}</span>
  </button>`);
}
function ladder(){
  const f=roster[rank];
  const displayed=roster.map((r,i)=>`<button data-go="choose" data-rank="${i}" class="slot ${i===rank?'selected':''}" ${i>profile.wins?'disabled':''} aria-pressed="${i===rank}" aria-label="Bout ${i+1} ${r.name} ${i>profile.wins?'locked':''}">${foePic(r.id)}<small>${String(i+1).padStart(2,'0')}</small>${i>profile.wins?icon('lock'):i<profile.wins?icon('check'):''}</button>`).join('');
  page('ladder',`<div class="panel roster">${close}
    <div class="rosterHead"><h2>Fight card</h2><em>${profile.wins} / ${roster.length} beaten</em></div>
    <div class="match"><div class="spot">${foePic(f.id)}</div>
    <div><em>${rank<expertStart?'Champions & contenders':'Expert circuit'} · ${String(rank+1).padStart(2,'0')}</em>
    <h3>${f.name}</h3><p>“${f.title}”</p><div class="move">Special &nbsp; <b>${f.special}</b></div>
    ${btn('intro',rank<profile.wins?'Rematch':'Enter ring','play','gold')}
    ${rank<profile.wins?'<button class="rewatch" data-go="watch">Replay ending</button>':''}</div></div>
    <div class="slots">${displayed}</div>
    <div class="division"><span>Champions & contenders</span><span>Expert circuit</span></div>
  </div>`);
}
function locker(){
  draft={...profile};
  const palette=(key,title)=>`<fieldset><legend>${title}</legend><div class="swatches">${swatches.map((col,i)=>`<button aria-label="${['Green','Red','Blue','Gold','Purple','White'][i]} ${title}" data-go="dye" data-key="${key}" data-color="${col}" style="--dye:${col}" aria-pressed="${draft[key]===col}">${icon('check')}</button>`).join('')}</div></fieldset>`;
  page('locker',`<section class="panel">${close}<h2>My fighter</h2>
    <div class="outfit"><div class="spot">${frame(0,'model')}</div>
    <div><label for="nickname">Ring name</label><input id="nickname" value="${esc(profile.name)}" maxlength="14" autocomplete="off" spellcheck="false">
    ${palette('gloves','Gloves')}${palette('trunks','Trunks')}
    ${btn('save','Save fighter','check','gold')}</div></div></section>`);
}
function guide(){
  const rows=[['J / K','Left / right body punch'],['W + J / K','Head punches'],['A / D','Slip left / right'],['S','Duck or block ordinary punches'],['L','Copium punch at full meter'],['Esc','Pause or resume']];
  page('guide',`<section class="panel help">${close}<h2>How to play</h2>
    <p>Gloves up? Punch the body. Gloves low? Aim for the head. ${cuesOn()?'Hold the indicated direction through impact. Each punch has one cue. On <b>COUNTER</b>, take your shot.':'Watch the gloves and the wind-up. Finish all ten bouts to unlock on-screen fight cues.'}</p>
    ${rows.map(([key,t])=>`<div class="row"><kbd>${key}</kbd><span>${t}</span></div>`).join('')}
    <p><b>Slip away from the gold sparks.</b> Specials beat your guard. A normal slip gives one reply after the combo. Slip just before impact for <b>PERFECT</b>, then punch twice with alternating hands. Punch on the cyan spark to interrupt. At <b>RUSH</b>, expect faster combos and feints.</p>
    <p><b>Touch</b> · Tap the left or right half to punch with that hand. Swipe up for the head, sideways to slip, or down to defend. Hold to stay covered. Tap the full Copium meter for a power punch.</p><p>Knocked down? Tap either side or press J and K repeatedly to get up.</p>${btn('home','Got it','check','gold')}</section>`);
}
let sceneTimer;
function intro(){
  const f=roster[rank], [pose,who,line]=f.story[beat];
  page('intro',`<section class="scene"><div class="strap">PARODY &nbsp; / &nbsp; BOUT ${rank+1}</div><h2>${f.name}</h2>
    <div class="actor pose${pose}">${foePic(f.id,pose)}</div>
    <div class="speech"><em>${who}</em><p>${line}</p>
    <div class="dialogActions"><button data-go="start" class="skip">Skip intro</button>${btn(beat<2?'next':'start',beat<2?'Next':'Fight','play','gold')}</div></div>
    </section>`);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const start=performance.now(),actor=$('.actor canvas');
    function animate(now){
      portrait(actor,storyFrame(f.id,pose),(now-start)/1000);
      sceneTimer=requestAnimationFrame(animate);
    }
    sceneTimer=requestAnimationFrame(animate);
  }
}
function fight(){
  const foe=roster[rank];
  preloadFilm(foe.id);songLoad(foe.id);
  paused=false;ending=0;clearFX();
  bout=new Bout(foe,(kind,damage)=>{
    sound(kind);crowd(kind,bout);spark(kind,damage,bout);
    if(kind==='victory'){profile.wins=Math.max(profile.wins,rank+1);save()}
  });
  const fighter=(name,id)=>`<div class="fighter ${id}"><strong>${esc(name)}</strong><div class="track"><i id="${id}"></i></div><small id="${id}kd"></small></div>`;
  page('fight',`<div class="hud">${fighter(profile.name,'hp')}<div class="clock"><span id="timer">3:00</span><small>Bout ${rank+1}</small></div>${fighter(foe.name,'rival')}</div>
    <button class="power" data-go="power" aria-label="Copium meter. Throw a Copium punch when full"><img src="./assets/copium.png" alt="" width="72" height="68"><span class="copiumBody"><small>Copium</small><span id="meter">${'<i></i>'.repeat(6)}</span></span><strong id="powertext"></strong></button>
    <div id="banner" role="status"></div>
    <div class="fightKeys"><span><kbd>A D</kbd> SLIP</span><span><kbd>S</kbd> DUCK / BLOCK</span><span><kbd>W</kbd> HIGH</span><span><kbd>J K</kbd> PUNCH</span><span><kbd>L</kbd> COPIUM</span></div>
    <div class="touchTips"><span>Tap to punch</span><span>↑ Head</span><span>↔ Slip</span><span>Hold to guard</span></div>
    ${foe.dialogue?`<aside id="argument" hidden>
      <div role="status" aria-atomic="true"><em id="speaker"></em><p id="line"></p></div>
      <button class="skip" data-go="skip-talk">Skip talk ▶</button>
    </aside>`:''}
    <div id="overlay"></div>`);
  touchInput=gestures(bout);
  hud();
}
function put(id,value){const el=$(id);if(el.textContent!==value)el.textContent=value}
function hud(){
  const b=bout,t=Math.ceil(b.time);
  put('#timer',Math.floor(t/60)+':'+String(t%60).padStart(2,'0'));
  for(const side of ['hp','rival']){
    $('#'+side).style.transform='scaleX('+b[side]/100+')';
    put('#'+side+'kd','KD '+(side==='hp'?b.kd:b.downs)+(side==='rival'&&b.pressure?' · RUSH':''));
  }
  [...$('#meter').children].forEach((e,i)=>e.classList.toggle('charged',i<b.charge));
  put('#powertext',b.charge===6?'MAX COPIUM':'');
  let message='',sub='',type=b.state,cue=false;
  if(b.state==='bell')message=b.left>.55?'READY':'FIGHT!';
  if(b.state==='wind'){cue=true;message='SLIP '+b.cue;sub=b.special?b.foe.special:b.low?'Body shot':'Head shot'}
  if(b.state==='strike'&&b.signature){
    message=b.evaded?'DODGED':b.blocked?'BLOCKED':'HIT';
    sub=b.foe.special;
  }
  if(b.zap&&b.state==='strike'){
    message=b.evaded?'LOOKED AWAY':'SYMPATHY';
    sub=b.evaded?'Safe':'−'+b.foe.damage+' HP';
  }
  if(b.opening==='both'){cue=true;message=b.chain?'SWITCH HANDS':'COUNTER!';sub=b.charge===6?'Copium punch ready':'Punch now'}
  if(b.state==='guard'||b.state==='recover'){
    const touch=matchMedia('(pointer:coarse),(max-width:850px)').matches;
    cue=true;
    if(b.opening){
      message=b.opening==='body'?'BODY OPEN':'HEAD OPEN';
      sub=touch?(b.opening==='body'?'Tap left or right':'Swipe up'):(b.opening==='body'?'J / K':'W + J / K');
    }else if(!b.hit){message='GUARD UP';type='covered'}
    if(b.parry>0){cue=false;message='BLOCKED';type='covered';sub=b.opening?b.opening+' open':''}
  }
  if(b.perfect&&b.state==='strike'){
    cue=false;type='open';message='PERFECT!';sub='Counter ready';
  }
  if(b.state==='open'&&(b.perfect||b.stopped)){
    cue=false;type='open';message=b.chain?'SWITCH HANDS':'PERFECT!';
    sub=b.stopped?'Intercepted':b.chain?'One more':'Two shots';
  }
  if(b.watch){
    // The lock is a fight rule, so it stays visible even with coaching disabled.
    if(b.rays){
      cue=false;type='strike';
      message=b.state==='wind'?b.foe.special:b.evaded?'DODGED':'CRINGE!';
      sub=b.state==='wind'?'Cringe rays':b.evaded?'Still locked':'−12 HP';
    }else if(b.state==='launch'){
      message='K.O.!';sub='Out of the ring';
    }else if(b.opening){
      cue=false;message='UNLOCKED';sub='One punch';
    }else if(['guard','recover'].includes(b.state)){
      cue=false;message='LOCKED';sub='Take a ray hit';
    }
  }
  if(b.foe.dialogue){
    const line=b.line;
    $('#argument').hidden=!line||b.hit>0;
    if(line){
      put('#speaker',line[2]+' · '+b.foe.special);
      put('#line',line[3]);
    }
    if(b.state==='open'){
      cue=true;message='WIDE OPEN';
      sub=matchMedia('(pointer:coarse),(max-width:850px)').matches?'Tap to punch':'J / K';
    }
    if(b.state==='end'&&b.win)message='WALKOUT';
  }
  if(b.state==='floor'){message=b.kd>=3?'TKO':'GET UP!';sub=b.kd>=3?'':('Tap punches · '+b.taps+' / '+b.kd*5)}
  if(b.state==='knockdown'){message='DOWN!';sub=String(1+Math.floor((5-b.left)*2))}
  if(b.finishingBlow&&b.state==='knockdown'){
    message='K.O.!';sub='Copium finish';
  }
  if(cue&&!cuesOn()&&!['floor','knockdown','end'].includes(b.state)){message='';sub=''}
  const banner=$('#banner');
  if(banner.dataset.key!==type+message+sub){
    banner.dataset.key=type+message+sub;banner.className=type;
    banner.innerHTML=message?'<b>'+message+'</b>'+(sub?'<small>'+sub+'</small>':''):'';
  }
}
function pause(){
  if(screen!=='fight'||bout.state==='end')return;
  paused=!paused;touchInput.reset();bout.keys.clear();tools();
  $('#overlay').innerHTML=paused?`<section class="panel compact"><h2>Paused</h2>${btn('pause','Resume','play','gold')}${btn('retry','Restart bout')}${btn('home','Main menu')}</section>`:'';
}
function showMovie(finish){
 const {id,name}=roster[rank];
 const {title}=endings[id];
 page('outro',`<section class="reel">
   <header><div>FICTIONAL PARODY · BOUT ${String(rank+1).padStart(2,'0')}</div>
   <h2>${title}</h2></header>
   <div class="film"><canvas width="640" height="360" aria-label="${name} ending"></canvas>
   <div class="filmTrack"><i></i></div></div>
   <div class="subtitles" role="status"><em>Ringside</em><p>After the bell…</p></div>
   <footer><button data-go="toggle-film">Pause</button><button data-go="skip-film">Skip scene ▶</button></footer>
 </section>`);
 const m=movie={id,finish,paused:false,index:-1,ctx:$('.film canvas').getContext('2d'),
   advance:clock(id,matchMedia('(prefers-reduced-motion: reduce)').matches)};
 preloadFilm(id).then(images=>{
   if(movie!==m)return;
   if(images){m.images=images;songPlay(id)}
   else finish();
 });
}
function toggleMovie(){
 if(!movie)return;
 movie.paused=!movie.paused;songPause(movie.paused);
 $('[data-go="toggle-film"]').textContent=movie.paused?'Resume':'Pause';
}
function playMovie(dt){
 const m=movie;
 if(!m.images||m.paused||document.hidden)return;
 const state=m.advance(dt);
 if(state.done){m.finish();return}
 if(state.changed)drawFilm(m.ctx,m.images,m.id,state.frame);
 if(state.index!==m.index){
   m.index=state.index;
   $('.subtitles em').textContent=state.speaker;
   $('.subtitles p').textContent=state.line;
 }
 $('.filmTrack i').style.transform='scaleX('+state.progress+')';
 for(const cue of state.sounds)filmSound(cue);
}

function result(){
  page('results','<div id="overlay"></div>');
  const final=bout.win&&rank===roster.length-1;
  $('#overlay').innerHTML=`<section class="panel compact">
    <em>${bout.reason} · Bout ${rank+1}</em><h2>${final?'Champion!':bout.win?'You win!':'Defeat'}</h2>
    <p>${final?'All '+roster.length+' opponents defeated.':bout.win?'Next up · '+roster[rank+1].name:'Slip away from specials. Punch on the cyan spark to interrupt a wind-up.'}</p>
    ${bout.win?btn('advance',final?'Fight card':'Next opponent','play','gold'):btn('retry','Rematch','play','gold')}
    ${bout.win?btn('replay','Replay ending','play'):''}
    ${btn('home','Main menu')}</section>`;
}
function act(el){
  if(!el||el.disabled)return;
  const action=el.dataset.go;
  if(action==='power'){
    if(touchInput&&!paused){bout.press('power');bout.release('power')}
    return;
  }
  if(action==='sound'){profile.sound=!profile.sound;save()}
  audioOn(profile.sound);sound('select');
  switch(action){
    case 'sound':tools();break;
    case 'full':(document.fullscreenElement?document.exitFullscreen():game.requestFullscreen()).catch(()=>{});break;
    case 'home':home();break;
    case 'locker':locker();break;
    case 'guide':guide();break;
    case 'cues':if(cuesUnlocked()){profile.cues=!cuesOn();save();home()}break;
    case 'ladder':rank=Math.min(roster.length-1,profile.wins);ladder();break;
    case 'choose':rank=+el.dataset.rank;ladder();break;
    case 'intro':beat=0;intro();break;
    case 'next':beat++;intro();break;
    case 'retry':case 'start':fight();break;
    case 'pause':pause();break;
    case 'watch':if(rank<profile.wins)showMovie(ladder);break;
    case 'replay':if(bout?.win)showMovie(result);break;
    case 'skip-talk':if(!paused)bout?.leaveRing();break;
    case 'skip-film':movie?.finish();break;
    case 'toggle-film':toggleMovie();break;
    case 'advance':rank=Math.min(roster.length-1,rank+1);ladder();break;
    case 'save':draft.name=$('#nickname').value.trim()||'Rookie';draft.sound=profile.sound;Object.assign(profile,draft);save();home();break;
    case 'dye':
      draft[el.dataset.key]=el.dataset.color;
      el.parentNode.querySelectorAll('button').forEach(e=>e.setAttribute('aria-pressed',e===el));
      dress(draft);portrait($('.model'),0);break;
  }
}
document.addEventListener('click',e=>act(e.target.closest('[data-go]')));
document.addEventListener('fullscreenchange',tools);
const codes={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyS:'defend',ArrowDown:'defend',KeyW:'high',ArrowUp:'high',KeyJ:'jab',KeyK:'cross',KeyL:'power'};
window.addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'){
    if(e.key==='Enter')act($('[data-go="save"]'));
    if(e.key==='Escape')home();
    return;
  }
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  if(screen==='outro'){
    if(e.key==='Escape'||e.code==='KeyP'||e.key==='Enter'&&e.target.tagName!=='BUTTON'){
      e.preventDefault();if(!e.repeat){if(e.code==='KeyP')toggleMovie();else movie?.finish()}
    }
    return;
  }
  if(e.key==='Escape'){
    if(screen==='fight'&&bout.state==='end')home();
    else if(screen==='fight')pause();
    else if(screen==='intro')ladder();
    else home();
    return;
  }
  if(screen==='fight'&&!paused&&bout.state!=='end'){
    if(e.key===' '){e.preventDefault();return}
    if(codes[e.code]){e.preventDefault();if(!e.repeat)bout.press(codes[e.code])}
    return;
  }
  if(e.repeat)return;
  if(screen==='ladder'&&['ArrowLeft','ArrowRight'].includes(e.key)){
    rank=Math.min(roster.length-1,profile.wins,Math.max(0,rank+(e.key==='ArrowRight'?1:-1)));ladder();return;
  }
  const list=[...main.querySelectorAll('.action')];
  if(!list.length)return;
  if(['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();focus=(focus+(e.key==='ArrowDown'?1:-1)+list.length)%list.length;list[focus].focus();
  }else if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){
    e.preventDefault();act(list[focus]||list[0]);
  }
});
window.addEventListener('keyup',e=>bout?.release(codes[e.code]));
main.addEventListener('pointerdown',e=>{
  if(!touchInput||paused||e.target.closest('button,#overlay')||e.button!==0)return;
  e.preventDefault();main.setPointerCapture(e.pointerId);
  touchInput.down(e.pointerId,e.clientX,e.clientY,main.clientWidth);
});
main.addEventListener('pointermove',e=>touchInput?.move(e.pointerId,e.clientX,e.clientY));
for(const type of ['pointerup','pointercancel','lostpointercapture'])main.addEventListener(type,e=>{
  if(type==='pointerup')touchInput?.move(e.pointerId,e.clientX,e.clientY);
  touchInput?.up(e.pointerId,type!=='pointerup');
});
main.addEventListener('contextmenu',e=>{if(touchInput&&!paused)e.preventDefault()});
function suspend(){if(screen==='fight'&&!paused)pause();if(movie&&!movie.paused)toggleMovie()}
window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
let last=0,acc=0;
function loop(ms){
  const dt=Math.min(.18,(ms-last)/1000);last=ms;
  if(screen==='fight'&&!paused){
    acc+=dt;
    while(acc>=1/120){touchInput.step(1/120);bout.step(1/120);acc-=1/120}
    hud();paint(bout,dt);
    if(bout.state==='end'&&ending<1.1){ending+=dt;if(ending>=(bout.watch && bout.win ? .04 : 1.1)){if(bout.win)showMovie(result);else result()}}
  }
  if(movie)playMovie(dt);
  requestAnimationFrame(loop);
}

await ready;home();requestAnimationFrame(loop);
