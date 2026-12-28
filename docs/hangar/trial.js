"use strict";
// Полигон. Одинаковый шаг расчёта при любых FPS и скорости просмотра.
// Стороны зеркальны. Урон одного такта применяется одновременно, включая
// уже выпущенные снаряды. Здесь нет случайного выбора цели или бонуса игроку.
const trialStep=1/30, squadSize=10, trialLimit=60;
const benchmarks=[
  {name:"Bastion",h:0,d:0,g:0,o:0,z:2},
  {name:"Wasp",h:1,d:1,g:1,o:1,z:2},
  {name:"Salvo",h:1,d:0,g:2,o:1,z:2}
];
// Только для демонстрации. Урон одного попадания = урон в секунду × период.
const weapons=[
  {period:39,speed:46,blast:0},
  {period:5,speed:85,blast:0},
  {period:52,speed:31,blast:5.9}
];
function newTrial(player,rival) {
  const teams=[player,rival].map(unit=>{
    const [hp,speed,dps,range,vision,,,price]=kitOf(unit).stats;
    const weapon=weapons[unit.g];
    return {unit:{...unit},hp,speed,dps,range:Math.min(range,vision),price,
      weapon,damage:dps*weapon.period*trialStep,total:hp*squadSize,alive:squadSize,dealt:0};
  });
  const troops=[];
  for(let i=0;i<20;i++){
    const side=+(i>=10), dir=side?-1:1, slot=i%10, lane=slot%5;
    troops.push({i,side,dir,x:-dir*(16+4.3*(slot>=5)+.38*Math.abs(lane-2)),
      y:(lane-2)*4.2+(slot>=5?1:-1)*.55,hp:teams[side].hp,angle:side?Math.PI:0,
      next:0,hit:-80,fired:-80,death:-80,moving:false,target:-1});
  }
  return {teams,troops,tick:0,shots:[],events:[],pending:new Float64Array(20),outcome:null};
}
function stepTrial(m){
  if(m.outcome!==null)return;
  const {teams,troops,shots,events,pending}=m;
  const tick=++m.tick;
  events.length=0;
  pending.fill(0);
  // Снятие слепка целей до движения исключает преимущество первого хода.
  for(const u of troops){
    if(u.hp<=0)continue;
    let best=Infinity, target=-1;
    const start=u.side?0:10;
    for(let j=start;j<start+10;j++){
      const v=troops[j];
      if(v.hp<=0)continue;
      const d=(u.x-v.x)**2+(u.y-v.y)**2;
      if(d<best){best=d;target=j;}
    }
    u.target=target;
    u.distance=Math.sqrt(best);
    u.moving=false;
    if(target<0)continue;
    const v=troops[target];
    u.dx=(v.x-u.x)/u.distance;
    u.dy=(v.y-u.y)/u.distance;
    u.angle=Math.atan2(u.dy,u.dx);
    const team=teams[u.side];
    if(u.distance>team.range+.001){
      u.moving=true;
    }else if(u.next<=tick){
      u.fired=tick; u.next=tick+team.weapon.period;
      const flight=Math.max(1,Math.round(u.distance/team.weapon.speed/trialStep));
      shots.push({start:tick,end:tick+flight,side:u.side,type:team.unit.g,
        origin:u.i,target,x:u.x,y:u.y,tx:v.x,ty:v.y});
    }
  }
  for(const u of troops){
    if(!u.moving || u.hp<=0)continue;
    const t=teams[u.side], step=Math.min(t.speed*trialStep,u.distance-t.range);
    u.x+=u.dx*step;
    u.y+=u.dy*step;
  }
  // Ограничение плотности отряда. Парное расталкивание симметрично.
  for(let i=0;i<20;i++){
    const a=troops[i];
    if(a.hp<=0)continue;
    for(let j=i+1;j<(i<10?10:20);j++){
      const b=troops[j];
      if(b.hp<=0)continue;
      const x=b.x-a.x,y=b.y-a.y,d2=x*x+y*y;
      if(d2>=10.24||d2<.0000001)continue;
      const q=.5*(3.2/Math.sqrt(d2)-1);
      a.x-=x*q;a.y-=y*q;b.x+=x*q;b.y+=y*q;
    }
  }
  for(let i=shots.length-1;i>=0;i--){
    const s=shots[i],v=troops[s.target];
    if(v.hp>0){s.tx=v.x;s.ty=v.y;}
    if(tick<s.end)continue;
    const team=teams[s.side];
    pending[s.target]+=team.damage;
    if(team.weapon.blast){
      for(const u of troops){
        if(u.hp<=0||u.side===s.side||u===v)continue;
        const d=Math.hypot(u.x-s.tx,u.y-s.ty);
        if(d<team.weapon.blast)pending[u.i]+=team.damage*.60*(1-d/team.weapon.blast);
      }
    }
    events.push({x:s.tx,y:s.ty,type:s.type,side:s.side});
    shots.splice(i,1);
  }
  for(const u of troops){
    if(u.hp<=0||!pending[u.i])continue;
    const damage=Math.min(u.hp,pending[u.i]);
    teams[1-u.side].dealt+=damage;
    u.hp-=damage;u.hit=tick;
    if(u.hp<=0){
      u.death=tick;
      teams[u.side].alive--;
      events.push({x:u.x,y:u.y,type:3,side:u.side});
    }
  }
  for(let i=0;i<2;i++)teams[i].total=Math.max(0,teams[i].hp*squadSize-teams[1-i].dealt);
  if(((!teams[0].alive||!teams[1].alive)&&!shots.length)||tick>=trialLimit*30){
    const a=teams[0].alive,b=teams[1].alive;
    m.outcome=a===b?"draw":a>b?"win":"loss";
  }
}
