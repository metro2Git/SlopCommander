"use strict";
// Камера полигона смотрит сверху. Масштаб и направление камеры меняются
// для узкого экрана, логические координаты остаются в метрах.
function createField(canvas) {
  const c=canvas.getContext("2d",{alpha:false});
  const bg=document.createElement("canvas"),g=bg.getContext("2d");
  const colors=["#51e3ff","#ff7d58"],tau=Math.PI*2;
  let sprites, scale, portrait, bursts=[],width,height;
  function ring(ctx,x,y,r,ink,stroke=0) {
    ctx.beginPath();ctx.arc(x,y,r,0,tau);
    if(stroke){ctx.strokeStyle=ink;ctx.lineWidth=stroke;ctx.stroke();}
    else{ctx.fillStyle=ink;ctx.fill();}
  }
  function line(ctx,x,y,x2,y2,ink,b){
    ctx.strokeStyle=ink;ctx.lineWidth=b;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
  }
  function light(ctx,x,y,r,tint){
    const sun=ctx.createRadialGradient(x,y,0,x,y,r);
    sun.addColorStop(0,tint);sun.addColorStop(1,tint.slice(0,7)+"00");
    ctx.fillStyle=sun;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function orient(ctx){
    ctx.translate(width/2,height/2);
    if(portrait)ctx.rotate(-Math.PI/2);
    ctx.scale(scale,scale);
  }
  function landscape(){
    let seed=2147;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    bg.width=width;bg.height=height;
    g.fillStyle="#0d1924";g.fillRect(0,0,width,height);
    orient(g);
    // Кратеры, каменные осыпи и крупные тени на кромке плато.
    light(g,0,0,38,"#47677de6");
    for(let i=0;i<270;i++){
      const x=rnd()*72-36,y=rnd()*40-20,r=.3+rnd()*4;
      light(g,x,y,r,rnd()<.6?"#06162133":"#98a59921");
    }
    for(let i=0;i<25;i++){
      const x=rnd()*58-29,y=rnd()*32-16,r=.18+rnd()**2*1.9;
      ring(g,x,y,r,"#9dbac019",r*.11);
      ring(g,x,y-.05,r,"#0d1c292d");
      light(g,x-.12,y-.07,r,"#03071255");
    }
    for(let i=0;i<7000;i++){
      const s=.012+rnd()*.07;
      g.fillStyle=rnd()>.5?"#d2e9fa25":"#0a182b42";
      g.fillRect(rnd()*72-36,rnd()*44-22,s*1.3,s);
    }
    for(let i=0;i<650;i++){
      const x=rnd()*72-36,y=rnd()*42-21;
      if(Math.abs(x)<23.2&&Math.abs(y)<11.2)continue;
      const r=.09+rnd()**3*2.4;
      light(g,x+.28*r,y+.44*r,1.6*r,"#000714ed");
      const tone=35+Math.floor(30*rnd());
      for(let j=0;j<6;j++){
        const a=j*tau/6,b=(j+1)*tau/6,v=tone+Math.round(16*Math.cos(a+1.4));
        g.fillStyle="rgb("+v+","+(v+15)+","+(v+24)+")";
        g.beginPath();g.moveTo(x-.26*r,y-.28*r);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.77);
        g.lineTo(x+Math.cos(b)*r,y+Math.sin(b)*r*.77);g.fill();
      }
    }
    for(let i=-14;i<=14;i++)line(g,i*2,-18,i*2,18,"#c2ecff0e",.033);
    for(let i=-8;i<=8;i++)line(g,-31,i*2,31,i*2,"#c2ecff0e",.033);
    for(const sign of [-1,1]){
      const x=sign*22.7,col=colors[+(sign>0)];
      light(g,x,0,17,col+"33");
      line(g,x,10.4,x,-10.4,col+"8c",.062);
      for(let j=-10;j<=10;j++){
        line(g,x,j,x-sign*(j%5?.22:.56),j,col+"ab",.062);
        if(j%5===0)light(g,x,j,.9,col+"80");
      }
      for(const y of [-10.5,10.5]){
        line(g,x,y,x-sign*2,y,col,.12);
        for(let j=0;j<9;j++){
          const z=sign*(14+j*.48);
          line(g,z,y-.18,z-.2,y+.18,col+"72",.18);
        }
      }
    }
    g.setLineDash([.31,.44]);line(g,0,-16,0,16,"#d4e5ec66",.065);g.setLineDash([]);
    ring(g,0,0,3.5,"#cae3fc36",.07);ring(g,0,0,3.15,"#cae3fc36",.03);
    for(let j=0;j<4;j++){
      g.rotate(tau/4);line(g,3,0,3.85,0,"#deedfdb0",.1);
    }
    g.setTransform(1,0,0,1,0,0);
    const shade=g.createRadialGradient(width*.5,height*.5,0,width*.5,height*.5,Math.hypot(width,height)*.5);
    shade.addColorStop(.48,"#03081600");shade.addColorStop(1,"#040d1cbd");
    g.fillStyle=shade;g.fillRect(0,0,width,height);
  }
  function size(){
    const ratio=Math.min(devicePixelRatio,2,1750/Math.max(canvas.clientWidth,canvas.clientHeight));
    const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
    if(!w||!h||w===width&&h===height)return;
    width=canvas.width=w;height=canvas.height=h;
    portrait=h>w;
    scale=Math.min(Math.max(w,h)/48,Math.min(w,h)/23);
    landscape();
  }
  function tank(u,m){
    const col=colors[u.side],unit=m.teams[u.side].unit;
    c.save();c.translate(u.x,u.y);c.rotate(u.angle);
    if(u.moving){
      for(let j=0;j<5;j++){
        const age=((m.tick+j*4)%20)/20;
        for(const sign of [-1,1])ring(c,-1-age*1.8,sign*.8,.09+age*.23,unit.d?col+"55":"#d9c7ae36");
      }
    }
    ring(c,0,0,1.51,col+"48",.055);
    light(c,.3,.36,2.1,"#020815f5");
    const flash=m.tick-u.fired<4;
    if(flash)c.translate(-.105,0);
    if(sprites[u.side]){
      c.drawImage(sprites[u.side],-2.45,-2.45,4.9,4.9);
    } else {
      c.fillStyle="#081222";c.fillRect(-1.1,-1.14,2.2,2.28);
      c.fillStyle=col;c.fillRect(-1,-.86,2,1.72);
      ring(c,0,0,.54,"#12304a");line(c,0,0,1.68,0,"#ddefff",.28);
    }
    if(m.tick-u.hit<3)light(c,0,0,1.6,"#ffffd4d9");
    if(flash){
      const x=unit.g===0?2.2:1.8;
      light(c,x,0,1.13,"#ffae3ce0");ring(c,x,0,.16,"#fffac3");
    }
    c.restore();
    c.save();c.translate(u.x,u.y);if(portrait)c.rotate(Math.PI/2);
    c.fillStyle="#06111d";c.fillRect(-1.14,-1.82,2.28,.29);
    c.fillStyle=col;c.fillRect(-1.07,-1.76,2.14*u.hp/m.teams[u.side].hp,.16);
    c.restore();
  }
  function draw(m){
    if(!width)return;
    c.drawImage(bg,0,0);
    c.save();orient(c);
    for(const u of m.troops){
      if(u.hp>0)continue;
      light(c,u.x,u.y,2.1,"#0b0a0af5");
      ring(c,u.x,u.y,.92,"#11151ac9");
      for(let j=0;j<6;j++)ring(c,u.x+Math.cos(j*5)*.68,u.y+Math.sin(j*5)*.69,.13,j%3?"#593d33":"#fe772f");
    }
    for(const u of m.troops)if(u.hp>0)tank(u,m);
    c.globalCompositeOperation="lighter";
    for(const s of m.shots){
      const k=(m.tick-s.start)/(s.end-s.start),dx=s.tx-s.x,dy=s.ty-s.y;
      const f=.08+.92*k,x=s.x+f*dx,y=s.y+f*dy;
      const col=colors[s.side],rocket=s.type===2;
      if(rocket){
        for(let i=0;i<8;i++)ring(c,x-i*dx*.025,y-i*dy*.025,.06+i*.026,"#b1bac834");
      }
      line(c,x-dx*.2,y-dy*.2,x,y,col+"4c",rocket?.18:.085);
      line(c,x-dx*.1,y-dy*.1,x,y,col,.082);
      line(c,x-dx*.03,y-dy*.03,x,y,"#fff3ca",rocket?.18:.115);
      light(c,x,y,rocket?.79:.51,rocket?"#ff833b":"#ffde85");
    }
    for(const b of bursts){
      const age=(m.tick-b.birth)/b.life;
      const r=b.r;
      c.globalAlpha=(1-age)**2;
      light(c,b.x,b.y,r*1.65,"#ff6726");
      light(c,b.x,b.y,r*.83,"#ffeaaa");
      ring(c,b.x,b.y,r*(.24+age),"#ffac64",.07);
      for(let j=0;j<9;j++){
        const a=j*2.4+b.x,d=r*(.25+age*(1+j%3)*.65);
        const x=Math.cos(a)*d,y=Math.sin(a)*d;
        line(c,b.x+x*.7,b.y+y*.7,b.x+x,b.y+y,"#ffcf92",.067);
      }
    }
    c.restore();
  }
  function step(m){
    for(let i=bursts.length-1;i>=0;i--)if(m.tick-bursts[i].birth>=bursts[i].life)bursts.splice(i,1);
    for(const e of m.events){
      bursts.push({x:e.x,y:e.y,r:[1.2,.55,2,3.6][e.type],birth:m.tick,life:[11,6,18,26][e.type]});
    }
  }
  return {size,draw,step,reset(m){
    sprites=m.teams.map((team,i)=>viewer?.squadSprite(team.unit,!!i));
    bursts=[];size();draw(m);
  }};
}
