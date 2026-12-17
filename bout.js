// All times are seconds. The browser drives the simulation in fixed 1/120s steps.
export class Bout {
  constructor(foe, event=()=>{}) {
    this.foe=foe; this.emit=event;
    this.hp=100; this.rival=100; this.charge=0; this.time=180;
    this.kd=0; this.downs=0; this.pattern=0; this.moves=0; this.elapsed=0;
    this.hurt=0; this.hit=0; this.swing=0; this.chain=0; this.slip=0; this.crouch=0;
    this.blockHigh=false;this.impactSide=1; this.freeze=0; this.blockDepth=0; this.parry=0;
    this.finishTime=0; this.rise=0;
    this.keys=new Set(); this.start('bell',1.35);
  }
  start(state,duration){
    this.state=state; this.left=this.duration=duration;
  }
  get cue(){return this.fromLeft?'RIGHT':'LEFT'}
  get weak(){return (this.pattern+this.foe.id)%2?'head':'body'}
  // Shared by collision, pose selection and the HUD.
  get opening(){
    if(this.state==='open')return 'both';
    if(this.state==='guard'&&!this.chipped)return this.weak;
    return null;
  }
  get signature(){return this.foe.id>=7&&this.special&&(this.state==='wind'||this.state==='strike')}
  get chained(){return this.foe.pattern[this.pattern]==='+'}
  defending(){return this.keys.has('block')}
  press(key){
    if(this.keys.has(key))return;
    this.keys.add(key);
    if(!['jab','cross','power'].includes(key))return;
    if(this.state==='floor'){
      if(key!=='power')this.taps++;
      return;
    }
    if(!['guard','wind','open','recover'].includes(this.state)||this.hurt>0||this.swing>0)return;
    const power=key==='power';
    if(power&&this.charge<6)return;
    this.high=this.keys.has('high')||power;
    this.arm=key; this.swing=this.swingTime=power?.44:.25;
    this.pending=true;
    if(power)this.charge=0;
    this.emit('swing');
  }
  release(key){this.keys.delete(key)}
  land(){
    this.pending=false;
    const power=this.arm==='power';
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
    this.parry=0;this.rival=Math.max(0,this.rival-damage);
    this.hit=this.hitTime=power?.36:.18;
    this.impactSide=this.arm==='jab'?1:-1; this.lastHigh=this.high;
    this.charge=Math.min(6,this.charge+(power?0:1));
    this.emit(power?'smash':'hit',damage);
    if(!this.rival)this.fall(false);
  }
  guard(wait){
    this.pattern=0; this.moves++; this.chipped=false;
    this.start('guard',wait);
  }
  wind(){
    const step=this.foe.pattern[this.pattern];
    this.special=step==='F'||step==='f';
    this.low=step==='L'||step==='R'||step==='F';
    this.fromLeft=step==='L'||step==='l'||(this.special&&this.pattern%2===0);
    this.feint=this.moves>2&&this.pattern===0&&this.elapsed%7<1;
    this.start('wind',this.foe.wind*(this.special?.78:1));
    this.emit('warn');
  }
  fall(player){
    if(player){this.kd++;this.taps=0;this.start('floor',5);}
    else {this.downs++;this.start('knockdown',5);}
    this.emit(player?'down':'drop');
  }
  end(win,reason){
    this.win=win; this.reason=reason; this.start('end',99);
    this.emit(win?'victory':'defeat');
  }
  strike(){
    this.start('strike',this.special?.28:.18);
    const free=this.hurt<=0&&this.swing<=0&&this.state!=='floor';
    this.evaded=free&&((this.keys.has(this.cue.toLowerCase())&&!this.keys.has(this.fromLeft?'left':'right'))||
      (!this.low&&this.keys.has('duck')));
    if(this.evaded){this.emit('slip');return}
    const blocked=free&&this.keys.has('block');
    const damage=blocked?3:this.foe.damage+(this.special?6:0);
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
    this.rise=Math.max(0,this.rise-dt);
    this.parry=Math.max(0,this.parry-dt);
    this.blockDepth+=(Number(this.defending()||this.keys.has('high'))-this.blockDepth)*(1-Math.exp(-dt*26));
    this.elapsed+=dt;
    this.left-=dt;
    const onMat=this.state==='floor'||this.state==='knockdown';
    if(!onMat&&this.state!=='bell'){
      this.time=Math.max(0,this.time-dt);
      if(!this.time)return this.end(false,'Time expired');
    }
    this.hit=Math.max(0,this.hit-dt);
    this.hurt=Math.max(0,this.hurt-dt);
    this.swing=Math.max(0,this.swing-dt);
    const motion=!onMat&&!this.swing&&!this.hurt;
    const target=motion?Number(this.keys.has('right'))-Number(this.keys.has('left')):0;
    this.slip+=(target-this.slip)*(1-Math.exp(-dt*19));
    this.crouch+=(Number(motion&&this.keys.has('duck'))-this.crouch)*(1-Math.exp(-dt*22));
    if(!onMat&&this.pending&&this.swingTime-this.swing+1e-6>=(this.arm==='power'?10:5)/60)this.land();
    if(this.state==='wind'&&this.feint&&this.left<this.foe.wind*.77){
      this.fromLeft=!this.fromLeft;this.feint=false;this.emit('warn');
    }
    if(this.state==='floor'){
      if(this.kd>=3&&this.left<=3.6)return this.end(false,'TKO');
      if(this.kd<3&&this.left<=3.9&&this.taps>=this.kd*5){
        this.rise=.38;this.hp=this.kd===1?67:42;this.guard(1.1);this.emit('bell');
      } else if(this.left<=0)this.end(false,'Knockout');
      return;
    }
    if(this.state==='knockdown'){
      if(this.downs<this.foe.lives&&this.left<=3.1){
        this.rival=this.downs===1?62:43;this.guard(1.1);this.emit('bell');
      }else if(this.downs>=this.foe.lives&&this.left<=2.75)this.end(true,this.downs===3?'TKO':'Knockout');
      return;
    }
    if(this.left>0)return;
    switch(this.state){
      case 'bell': this.guard(1.16);this.emit('bell');break;
      case 'guard':this.wind();break;
      case 'wind':this.strike();break;
      case 'strike':
        if(this.chained){this.pattern++;this.wind()}
        else if(this.evaded){this.start('open',1.16-this.foe.id*.032);this.chain=0}
        else this.start('recover',.39);
        break;
      case 'open':case 'recover':this.guard(.95-this.foe.id*.04);break;
    }
  }
}
