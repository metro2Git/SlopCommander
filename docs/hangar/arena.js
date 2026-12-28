"use strict";
(()=>{
  const labels={
    ru:{title:"Полигон",your:"Ваш отряд",rival:"Эталон",back:"В ангар",go:"Начать бой",again:"Ещё бой",
      pause:"Пауза",resume:"Продолжить",speed:"Скорость боя",deal:"Урон",cost:"Металл",
      ready:"Автобой по характеристикам ангара. Победите с минимальными затратами металла.",
      play:"Бой идёт",paused:"Бой приостановлен",finish:"Испытание завершено",win:"Победа",loss:"Поражение",draw:"Ничья",
      saved:"Лучшая цена победы",first:"Первая победа",record:"Новый рекорд",lost:"Потери",
      plates:["Бастион","Оса","Залп"],field:"Бой двух отрядов по десять машин",results:"Уцелело",
      hint:"Меняйте детали и сравнивайте результаты. Правила полигона упрощены.",
      tips:["Поставьте оптику, чтобы открыть огонь раньше.","Попробуйте гусеницы для большей прочности.","Ракеты задевают соседние цели. Испытайте РСЗО.","Попробуйте выиграть с меньшей затратой металла."]},
    en:{title:"Proving grounds",your:"Your squad",rival:"Benchmark",back:"Edit unit",go:"Start battle",again:"Rematch",
      pause:"Pause",resume:"Resume",speed:"Battle speed",deal:"Damage",cost:"Metal",
      ready:"Auto-battle using hangar stats. Win with the lowest metal cost.",
      play:"In combat",paused:"Paused",finish:"Trial complete",win:"Victory",loss:"Defeat",draw:"Draw",
      saved:"Lowest winning cost",first:"First victory",record:"New record",lost:"Losses",
      plates:["Bastion","Wasp","Salvo"],field:"Two squads of ten vehicles in combat",results:"Survivors",
      hint:"Change parts and compare results. The proving grounds use simplified combat rules.",
      tips:["Fit optics to open fire sooner.","Try tracks for extra health.","Rockets hit nearby targets too. Try a rocket launcher.","Can you win with a cheaper squad?"]}
  };
  const panel=$("#arena"),land=$("#field"),field=createField(land),sides=document.querySelectorAll(".side");
  const run=$("#run"),pace=$("#pace"),edit=$("#edit"),out=$("#outcome"),quick=$("#quick");
  let duel,phase="hangar",opponent=0,speed=1,lastFrame=0,acc=0,frame=0,record="";
  const medals=benchmarks.map((b,i)=>{
    try {return Number(localStorage.getItem("slop.trial.v1."+i))||0;}catch{return 0;}
  });
  const buttons=benchmarks.map((b,i)=>{
    const el=document.createElement("button");
    el.onclick=()=>{opponent=i;prepare();};
    $("#rivals div").append(el);
    return el;
  });
  function n(v){return Math.round(v).toLocaleString(lang);}
  function scoreboard(){
    const l=labels[lang];
    sides.forEach((side,i)=>{
      const a=duel.teams[i];
      side.querySelector("strong").textContent=(i?l.plates[opponent]:a.unit.name);
      side.querySelector("small").textContent=(i?l.rival:l.your)+" · "+t[groups.g[a.unit.g]];
      side.querySelector("span").textContent=a.alive;
      side.querySelector("i").style.width=100*a.total/(10*a.hp)+"%";
    });
    $("#clock b").textContent="00:"+String(Math.floor(duel.tick/30)).padStart(2,"0");
    const [a,b]=duel.teams;
    const vs=(k,x,y)=>k+"  "+n(x)+"  /  "+n(y);
    $("#readout").textContent=phase==="ready"?
      vs(l.cost,10*a.price,10*b.price)+"   ·   "+vs(t.stats[2],a.range,b.range):
      vs(l.deal,a.dealt,b.dealt)+"   ·   "+vs(l.lost,10-a.alive,10-b.alive);
  }
  function describe(){
    if(phase==="hangar")return;
    const l=labels[lang];
    $("h1").textContent=l.title;
    land.setAttribute("aria-label",l.field);
    const ready=phase==="ready",done=phase==="done";
    run.textContent=ready?l.go:done?l.again:phase==="paused"?l.resume:l.pause;
    edit.textContent=l.back;
    pace.textContent=speed+"×";pace.setAttribute("aria-label",l.speed+" "+speed+"×");
    $("#rivals b").textContent=ready||done?l.rival:phase==="paused"?l.paused:l.play;
    $("#rivals div").hidden=!(ready||done);
    for(const [i,button] of buttons.entries()){
      button.textContent=(medals[i]?"✓ ":"")+l.plates[i];
      button.setAttribute("aria-pressed",String(i===opponent));
      button.title=t[groups.g[benchmarks[i].g]]+(medals[i]?" · "+l.saved+" "+n(medals[i]):"");
    }
    $("#clock small").textContent=phase==="paused"?"Ⅱ":"10 × 10";
    out.hidden=!done;
    if(done){
      const [a,b]=duel.teams;
      out.dataset.result=duel.outcome;
      out.querySelector("small").textContent=record?l[record]:l.finish;
      out.querySelector("h2").textContent=l[duel.outcome]+"  "+a.alive+" : "+b.alive;
      out.querySelector("p").textContent=l.tips[duel.outcome==="win"?3:!a.unit.o?0:a.unit.d?1:2];
      out.querySelector("b").textContent=l.cost+"  "+n(a.price*10)+(medals[opponent]?"   ·   "+l.saved+"  "+n(medals[opponent]):"");
    }
    $("footer span").textContent=ready?l.ready:l.hint;
    scoreboard();
  }
  function prepare(){
    cancelAnimationFrame(frame);stop();
    phase="ready";record="";acc=0;
    duel=newTrial(build,benchmarks[opponent]);
    $("main").hidden=true;panel.hidden=false;quick.hidden=true;$("#guide").hidden=true;
    document.body.classList.add("trial");
    describe();field.reset(duel);
    window.scrollTo(0,0);
  }
  function finish(){
    phase="done";
    if(duel.outcome==="win"){
      const cost=duel.teams[0].price*10;
      if(!medals[opponent]||cost<medals[opponent]){
        record=medals[opponent]?"record":"first";
        medals[opponent]=cost;
        try{localStorage.setItem("slop.trial.v1."+opponent,String(cost));}catch{}
      }
    }
    describe();
  }
  function animate(ms){
    if(phase!=="live")return;
    acc+=Math.min(.25,(ms-lastFrame)/1000)*speed;
    lastFrame=ms;
    const start=duel.tick;
    while(acc>=trialStep&&duel.outcome===null){
      stepTrial(duel);field.step(duel);acc-=trialStep;
    }
    if(start!==duel.tick){
      field.draw(duel);
      if(Math.floor(start/3)!==Math.floor(duel.tick/3))scoreboard();
    }
    if(duel.outcome!==null)finish();
    else frame=requestAnimationFrame(animate);
  }
  function toggle(){
    if(phase==="live"){
      cancelAnimationFrame(frame);phase="paused";
    }else{
      if(phase==="done")prepare();
      phase="live";lastFrame=performance.now();
      frame=requestAnimationFrame(animate);
    }
    describe();
  }
  function leave(){
    cancelAnimationFrame(frame);phase="hangar";
    document.body.classList.remove("trial");
    panel.hidden=true;$("main").hidden=false;quick.hidden=false;$("#guide").hidden=false;
    localize();window.scrollTo(0,0);
  }
  $("#deploy").onclick=quick.onclick=prepare;
  edit.onclick=leave;run.onclick=toggle;
  pace.onclick=()=>{speed=speed===4?1:speed*2;describe();};
  $("#lang").addEventListener("click",describe);
  new ResizeObserver(()=>{if(phase!=="hangar"){field.size();field.draw(duel);}}).observe(land);
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&phase==="live")toggle();});
  document.addEventListener("keydown",e=>{
    if(phase==="hangar"||e.repeat)return;
    if(e.key==="Escape")leave();
    if(e.code==="Space"&&e.target.tagName!=="BUTTON"){e.preventDefault();toggle();}
  });
  if(new URLSearchParams(location.search).get("mode")==="trial")prepare();
})();
