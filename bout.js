import {expertStart} from './roster.js?v=0.11.1';
// All times are seconds. The browser drives the simulation in fixed 1/120s steps.
const bars=[100,62,43]; // Opening health and the two possible recoveries.
export class Bout {
  constructor(foe, event=()=>{}) {
    this.foe=foe; this.emit=event;
    this.watch=foe.special==='Shock O Clock';this.rayHit=false;
    this.hp=100; this.rival=bars[0];
    this.totalHP=bars.slice(0,foe.lives).reduce((a,b)=>a+b,0);
    this.damageDealt=0; this.charge=0; this.time=180;
    this.kd=0; this.downs=0; this.pattern=0; this.moves=0; this.elapsed=0;
    this.hurt=0; this.hit=0; this.swing=0; this.chain=0; this.slip=0; this.crouch=0;
    this.blockHigh=false;this.impactSide=1; this.freeze=0; this.blockDepth=0; this.parry=0;
    this.sympathy=0; this.finishTime=0; this.rise=0;
    this.keys=new Set(); this.start('bell',1.35);
  }
  start(state,duration){
    this.state=state; this.left=this.duration=duration;
  }
  get injuryStage(){
    if(!this.damageDealt)return 0;
    if(this.foe.dialogue)return 2;
    const lost=this.damageDealt/this.totalHP;
    return lost>=.75?4:lost>=.48?3:lost>=.22?2:1;
  }
  damageOpponent(damage){
    const actual=Math.min(this.rival,damage);
    this.damageDealt+=actual;
    this.rival-=actual;
  }
  get cue(){return this.fromLeft?'RIGHT':'LEFT'}
  get weak(){return (this.pattern+this.foe.id)%2?'head':'body'}
  // Shared by collision, pose selection and the HUD.
  get rays(){return this.watch&&this.special&&(this.state==='wind'||this.state==='strike')}
  get opening(){
    if(this.watch)return this.rayHit&&this.state==='open'?'both':null;
    if(this.state==='open')return 'both';
    if(this.state==='guard'&&!this.chipped)return this.weak;
    return null;
  }
  get line(){
    if(this.state!=='talk')return null;
    const age=this.duration-this.left;
    return this.foe.dialogue.find(([until])=>age<until);
  }
  leaveRing(){
    if(this.state!=='talk')return;
    this.start('walkout',2.8);
  }
  get zap(){return this.foe.special==='Dog Zap'&&this.special&&['wind','strike'].includes(this.state)}
  get signature(){return this.foe.id>=expertStart&&this.special&&(this.state==='wind'||this.state==='strike')}
  get chained(){return this.foe.pattern[this.pattern]==='+'}
  press(key){
    if(this.keys.has(key)||this.state==='talk'||this.state==='walkout')return;
    this.keys.add(key);
    if(!['jab','cross','power'].includes(key))return;
    if(this.state==='floor'){
      if(key!=='power')this.taps++;
      return;
    }
    if(this.watch&&!this.opening){
      // Remember the first tap during the ray recoil only. Pre-impact swings never queue.
      if(this.rayHit&&this.state==='strike'&&key!=='power')
        this.finisher??={key,high:this.keys.has('high')};
      return;
    }
    if(!['guard','wind','open','recover'].includes(this.state)||this.hurt>0||this.swing>0)return;
    this.punch(key,this.keys.has('high'));
  }
  punch(key,high){
    const power=key==='power';
    if(power&&this.charge<6)return;
    this.high=high||power;
    this.arm=key; this.swing=this.swingTime=power?.44:.25;
    this.pending=true;
    if(power)this.charge=0;
    this.emit('swing');
  }
  release(key){this.keys.delete(key)}
  land(){
    this.pending=false;
    const power=this.arm==='power';
    if(this.watch){
      if(!this.opening)return;
      this.damageOpponent(this.rival);this.downs=1;this.keys.clear();
      this.lastHigh=this.high;this.hit=this.hitTime=.16;this.freeze=.1;
      this.start('launch',1.03);
      this.emit('smash',100);
      return;
    }
    let damage=0;
    if(this.opening==='both'){
      damage=power?46:this.high?15:12;
      if(this.chain&&this.arm!==this.lastArm)damage+=6;
      this.lastArm=this.arm;
      if(power||++this.chain>=2)this.start('recover',.48);
    } else if(this.opening&&(power||this.opening===(this.high?'head':'body'))){
      damage=power?30:7;this.chipped=true;
    }
    if(!damage){
      this.parry=.18;this.blockHigh=this.high;this.freeze=2/60;
      this.emit('block',0);return;
    }
    this.parry=0;this.damageOpponent(damage);
    this.hit=this.hitTime=power?.36:.18;
    this.impactSide=this.arm==='jab'?1:-1; this.lastHigh=this.high;
    this.freeze=power?6/60:2/60;
    if(!power)this.charge=Math.min(6,this.charge+1);
    this.emit(power?'smash':'punch',damage);
    if(this.foe.dialogue){
      this.keys.clear();
      this.special=true;
      this.start('talk',this.foe.dialogue.at(-1)[0]);
    }else if(!this.rival)this.fall(false);
  }
  fall(us){
    this.hit=this.hurt=0;this.pending=false;
    if(us)this.swing=0;
    this.taps=0;
    if(us){this.kd++;this.charge=0}else this.downs++;
    this.start(us?'floor':'knockdown',5);
    this.emit('down');
  }
  end(win,reason){
    this.win=win;this.reason=reason;this.start('end',0);this.emit(win?'victory':'loss');
  }
  guard(t){
    this.start('guard',t);this.chipped=false;this.parry=0;this.chain=0;
  }
  wind(){
    if(this.pattern>=this.foe.pattern.length)this.pattern=0;
    const move=this.foe.pattern[this.pattern++];
    const previousSide=this.fromLeft;
    const startsLeft='LlF'.includes(move);
    this.low='lr'.includes(move);
    this.feint=move.toLowerCase()==='f';
    // A feint only fakes the opening lean. Commit the contact side before
    // the first warning so the HUD and hit test always agree.
    this.fromLeft=this.feint?!startsLeft:startsLeft;
    this.special=++this.moves%3===2||this.feint;
    let wind=this.foe.wind+(this.feint?.31:0);
    if(this.foe.special==='Dog Zap'&&this.downs)wind-=.12;
    if(this.foe.id===7&&!startsLeft)wind+=.21;
    if(this.foe.id===8&&this.pattern%2)wind+=.14;
    // Reserve enough time to read the prop.
    if(this.foe.id>=expertStart&&this.special)wind+=.36;
    if(this.foe.special==='Dog Zap'&&this.special)wind+=.42;
    if(this.watch&&this.special)wind=1.65;
    // A new punch in a combo can switch sides. Allow time to reverse.
    if(this.state==='strike'&&this.fromLeft!==previousSide)wind=Math.max(.8,wind);
    this.start('wind',wind);
    this.emit('warn');
  }
  strike(){
    if(this.watch&&this.special){
      // A slip can avoid the light. Covering up cannot. A clean hit breaks the lock.
      this.evaded=this.keys.has('left')!==this.keys.has('right');
      this.start('strike',.42);
      if(this.evaded){this.emit('miss');return}
      const loss=Math.min(12,this.hp);
      this.hp-=loss;this.rayHit=true;this.hurt=.29;this.blocked=false;
      this.emit('cringe',loss);
      if(!this.hp)this.fall(true);
      return;
    }
    this.start('strike',this.zap ? .65 : this.signature ? .34 : .23);
    const free=this.swing<=0;
    this.evaded=free&&((this.keys.has(this.cue.toLowerCase())&&!this.keys.has(this.fromLeft?'left':'right'))||
      (!this.zap&&!this.low&&this.keys.has('defend')));
    if(this.evaded){this.emit('miss');return}
    if(this.zap){
      // Sympathy bypasses gloves. No contact, recoil, hit stop or lost stars.
      const loss=Math.min(this.hp,this.foe.damage);
      this.hp-=loss;this.sympathy=.65;
      this.emit('sympathy',loss);
      if(!this.hp)this.fall(true);
      return;
    }
    const blocked=free&&this.keys.has('defend');
    const damage=blocked?Math.min(3,this.foe.damage):this.foe.damage+(this.special?6:0);
    this.hp=Math.max(0,this.hp-damage);
    this.blocked=blocked;
    this.pending=false; this.swing=0; this.freeze=blocked?1/60:3/60;
    this.hurt=blocked?.09:.29;
    this.charge=Math.max(0,this.charge-1);
    this.emit(blocked?'block':'hurt',damage);
    if(!this.hp)this.fall(true);
  }
  step(dt){
    if(this.state==='end'){this.finishTime+=dt;return}
    if(this.freeze>1e-6){this.freeze-=dt;return}
    this.sympathy=Math.max(0,this.sympathy-dt);
    this.rise=Math.max(0,this.rise-dt);
    this.parry=Math.max(0,this.parry-dt);
    this.blockDepth+=(Number(this.keys.has('defend')||this.keys.has('high'))-this.blockDepth)*(1-Math.exp(-dt*26));
    this.elapsed+=dt;
    this.left-=dt;
    const onMat=this.state==='floor'||this.state==='knockdown';
    const scripted=this.state==='talk'||this.state==='walkout'||this.state==='launch';
    if(!onMat&&!scripted&&this.state!=='bell'){
      this.time=Math.max(0,this.time-dt);
      if(!this.time)return this.end(false,'Time expired');
    }
    this.hit=Math.max(0,this.hit-dt);
    this.hurt=Math.max(0,this.hurt-dt);
    this.swing=Math.max(0,this.swing-dt);
    const motion=!scripted&&!onMat&&!this.swing&&!this.hurt;
    const target=motion?Number(this.keys.has('right'))-Number(this.keys.has('left')):0;
    this.slip+=(target-this.slip)*(1-Math.exp(-dt*19));
    this.crouch+=(Number(motion&&this.keys.has('defend')&&!(this.low&&['wind','strike'].includes(this.state)))-this.crouch)*(1-Math.exp(-dt*22));
    if(!onMat&&this.pending&&this.swingTime-this.swing+1e-6>=(this.arm==='power'?10:5)/60)this.land();
    if(this.state==='floor'){
      if(this.kd>=3&&this.left<=3.6)return this.end(false,'TKO');
      if(this.kd<3&&this.left<=3.9&&this.taps>=this.kd*5){
        this.rise=.38;this.hp=this.kd===1?67:42;
        if(this.rayHit)this.start('open',this.time);
        else this.guard(1.1);
        this.emit('bell');
      } else if(this.left<=0)this.end(false,'Knockout');
      return;
    }
    if(this.state==='knockdown'){
      if(this.downs<this.foe.lives&&this.left<=3.1){
        this.rival=bars[this.downs];this.guard(1.1);this.emit('bell');
      }else if(this.downs>=this.foe.lives&&this.left<=2.75)this.end(true,this.downs===3?'TKO':'Knockout');
      return;
    }
    if(this.left>0)return;
    switch(this.state){
      case 'bell':
        if(this.foe.dialogue)this.start('open',this.time);
        else this.guard(1.16);
        this.emit('bell');break;
      case 'launch':this.end(true,'Knockout');break;
      case 'talk':this.leaveRing();break;
      case 'walkout':this.end(true,'Walkout');break;
      case 'guard':this.wind();break;
      case 'wind':this.strike();break;
      case 'strike':
        if(this.rayHit){
          this.special=false;this.start('open',this.time);
          if(this.finisher)this.punch(this.finisher.key,this.finisher.high);
          this.finisher=null;
        }
        else if(this.watch)this.guard(.68);
        else if(this.chained){this.pattern++;this.wind()}
        else if(this.evaded){this.start('open',1.16-this.foe.id*.032);this.chain=0}
        else this.start('recover',.39);
        break;
      case 'open':case 'recover':this.guard(.95-this.foe.id*.04);break;
    }
  }
}
