"use strict";
const $ = selector => document.querySelector(selector);
const copy = {
  ru: {
    title:"Звёздный блиц", windows:"Игра для Windows", tag:"Мини-игра во вселенной SlopCommander",
    levels:["Первый контакт","Двойной фронт","Сердце Ориона"], sector:"Сектор", map:"Карта сектора",
    worlds:["Лира","Вега","Заря","Иней","Оникс","Атлас","Тея","Рея","Норд"],
    you:"Вы", ai:"Синдикат", neutral:"Нейтральная", send:"Отправить",
    select:"Выберите голубую планету. Захватите все красные планеты Синдиката.",
    target:"Выберите соседнюю планету по линии. Размер флота — ", wait:"Нужно хотя бы два корабля. Подождите подкрепления.",
    launched:"Флот в пути. Выберите свою планету для следующего приказа.",
    invalid:"Сюда нет прямого пути. Выберите планету на подсвеченной линии.",
    help:"Как играть", pause:"Пауза", restart:"Начать сектор заново", cancel:"Отмена", sound:"Звук", resume:"Продолжить",
    rules:"Вы играете за голубых. Нажмите на свою планету, затем на соседнюю. Можно и перетащить флот. Первый приказ запускает бой.\n\nЧисла показывают корабли. Отправьте больше, чем у защитников, чтобы захватить планету. Свои миры строят корабли и принимают подкрепления.\n\nЗахватите все красные планеты и отбейте оставшиеся атаки. Пробел ставит игру на паузу.",
    again:"С первого сектора", retry:"Повторить сектор", next:"Дальше", reset:"Сбросить ход текущего боя?",
    win:"Сектор захвачен", final:"Орион под контролем", defeat:"Сектор потерян",
    bad:"Синдикат уничтожил ваш флот. Попробуйте занять ближайшие нейтральные миры, пока противник собирает силы.",
    good:"Синдикат отступил. В следующем секторе противник действует быстрее.",
    done:"Вы отбили все три сектора. В полной игре можно собрать свой крейсер и лично возглавить высадку.",
    record:"Лучшее время сектора", clock:"Время", fleet:"Флот", choose:"Выберите голубую планету, чтобы отдать приказ."
  },
  en: {
    title:"Star Blitz", windows:"Game for Windows", tag:"A mini-game set in the SlopCommander universe",
    levels:["First contact","Two fronts","Heart of Orion"], sector:"Sector", map:"Sector map",
    worlds:["Lyra","Vega","Dawn","Frost","Onyx","Atlas","Thea","Rhea","Nord"],
    you:"You", ai:"Syndicate", neutral:"Neutral", send:"Deploy",
    select:"Select a blue planet. Capture all the red Syndicate planets.",
    target:"Pick a connected planet. Ships to deploy — ", wait:"Wait for reinforcements. You need at least two ships.",
    launched:"Fleet en route. Select one of your planets to launch another fleet.",
    invalid:"No direct route. Choose a planet on a highlighted line.",
    help:"How to play", pause:"Paused", restart:"Restart sector", cancel:"Cancel", sound:"Sound", resume:"Resume",
    rules:"You are blue. Select one of your planets, then a connected planet. You can also drag between them. Your first order starts the clock.\n\nNumbers show fleet sizes. Send more ships than the defenders to take a planet. Your planets build ships and can reinforce each other.\n\nCapture all red planets and hold off any remaining attackers. Press Space to pause.",
    again:"Start from sector 1", retry:"Retry sector", next:"Next sector", reset:"Discard progress in this battle?",
    win:"Sector secured", final:"Orion secured", defeat:"Sector lost",
    bad:"The Syndicate wiped out your fleet. Try claiming nearby neutral planets while the enemy builds up.",
    good:"The Syndicate has retreated. Expect a faster response in the next sector.",
    done:"You took all three sectors. Design your own cruiser and lead a planetary assault in the full game.",
    record:"Sector best", clock:"Time", fleet:"Fleet", choose:"Select a blue planet to give an order."
  }
};
const map = $("#map"), canvas = $("canvas"), ctx = canvas.getContext("2d");
const modal = $("dialog"), reduced = matchMedia("(prefers-reduced-motion: reduce)");
const colors = ["#a9c4de","#5cdeff","#ff7969"];
const stars = Array.from({length:65}, () => [Math.random(),Math.random(),Math.random()*6]);
let lang = new URLSearchParams(location.search).get("lang") || navigator.language.slice(0,2);
if (lang !== "ru") lang = "en";
let t = copy[lang], game, selected = -1, fraction = 50, message = "select", drag = null;
let width, height, size, points, buttons, bursts = [], sound, muted = true;
const pad = n => String(n).padStart(2,"0");
const clock = s => pad(Math.floor(s/60))+":"+pad(Math.floor(s%60));

function fx(start,end,duration) {
  if (muted || !sound) return;
  const source = sound.createOscillator(), gain = sound.createGain(), now = sound.currentTime;
  source.type = "triangle";
  source.frequency.setValueAtTime(start,now);
  source.frequency.exponentialRampToValueAtTime(end,now+duration);
  gain.gain.setValueAtTime(.0001,now);
  gain.gain.exponentialRampToValueAtTime(.095,now+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
  source.connect(gain).connect(sound.destination);
  source.start(); source.stop(now+duration);
}
$("#sound").onclick = () => {
  if (!sound) sound = new AudioContext();
  sound.resume();
  muted = !muted;
  $("#sound").setAttribute("aria-pressed",String(!muted));
  $("#sound use").setAttribute("href",muted ? "#muted" : "#audio");
  fx(260,720,.14);
};

function localize() {
  t = copy[lang];
  document.documentElement.lang = lang;
  document.title = t.title+" · SlopCommander";
  $(".hangar").textContent = lang === "ru" ? "3D-ангар" : "3D Hangar";
  $(".hangar").href = "hangar/index.html?lang="+lang;
  document.querySelectorAll("[data-i]").forEach(el => el.textContent = t[el.dataset.i]);
  for (const key of ["restart","pause","help","sound","map","windows"]) {
    const el = key === "windows" ? $("nav a") : $("#"+key);
    el.setAttribute("aria-label",t[key]);
    el.title = t[key];
  }
  $("#language").textContent = lang === "ru" ? "EN" : "RU";
  $("#language").setAttribute("aria-label",lang === "ru" ? "English" : "Русский");
  $("#number").textContent = t.sector+" "+pad(game.index+1)+" / 03";
  $("#level").textContent = t.levels[game.index];
  buttons.forEach((b,i) => b.querySelector("em").textContent = t.worlds[i]);
  updateHUD();
}
$("#language").onclick = () => {
  lang = lang === "ru" ? "en" : "ru";
  history.replaceState(null,"","?lang="+lang);
  localize();
};

function begin(index) {
  game = startSector(index);
  selected = -1; drag = null; bursts = []; message = "select";
  buttons = game.nodes.map((n,i) => {
    const b = document.createElement("button");
    b.className = "world";
    b.innerHTML = "<span></span><b></b><em></em>";
    b.style.setProperty("--tex",i*12.5+"%");
    b.onclick = e => { if (e.detail === 0) choose(i); };
    b.onpointerdown = e => {
      if (e.button !== 0 || !e.isPrimary) return;
      b.setPointerCapture(e.pointerId);
      drag = {id:e.pointerId, i, x:e.clientX, y:e.clientY};
    };
    b.onpointermove = e => {
      if (drag?.id !== e.pointerId || n.team !== PLAYER) return;
      if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9) {
        selected = i;
        message = "target";
        drag.moved = true;
        updateHUD();
      }
    };
    b.onpointercancel = () => drag = null;
    b.onpointerup = e => {
      if (drag?.id !== e.pointerId) return;
      const goal = document.elementFromPoint(e.clientX,e.clientY)?.closest(".world");
      const to = buttons.indexOf(goal);
      if (to >= 0 && (!drag.moved || to !== i)) choose(to);
      drag = null;
    };
    return b;
  });
  $("#worlds").replaceChildren(...buttons);
  layout();
  localize();
}

function layout() {
  width = map.clientWidth; height = map.clientHeight;
  const ratio = Math.min(devicePixelRatio,2);
  canvas.width = width*ratio; canvas.height = height*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  const portrait = height > width * 1.03;
  const long = portrait ? height : width, short = portrait ? width : height;
  size = Math.max(44,Math.min(120,short*.205,long*.114));
  // Резерв для счётчика и подписи у нижнего края. Не меняет длину перелёта.
  const names = getComputedStyle(buttons[0].querySelector("em")).display !== "none";
  const bottom = size*.28 + (names ? 64 : 30);
  const limit = height - bottom;
  points = game.nodes.map((n,i) => {
    const x = width*(portrait ? n.y : n.x)/100;
    const y = Math.min(limit,height*(portrait ? 100-n.x : n.y)/100);
    const style = buttons[i].style;
    style.setProperty("--x",x+"px"); style.setProperty("--y",y+"px");
    style.setProperty("--size",Math.max(44,size*(i < 2 ? 1 : .78))+"px");
    return {x,y};
  });
  draw(performance.now()/1000);
}

function choose(i) {
  if (modal.open || game.winner) return;
  const a = game.nodes[selected];
  if (i === selected) {
    selected = -1; message = game.live ? "choose" : "select";
  } else if (a && a.links.includes(i)) {
    if (send(game,PLAYER,selected,i,fraction)) {
      selected = -1; message = "launched"; fx(770,105,.22);
    } else message = "wait";
  } else if (game.nodes[i].team === PLAYER) {
    selected = i; message = "target"; fx(320,660,.075);
  } else message = a ? "invalid" : "select";
  updateHUD();
}
$("#worlds").onpointerdown = e => {
  if (e.target === e.currentTarget && selected !== -1) choose(selected);
};
for (const [id, value] of [["half",50],["max",90]]) {
  $("#"+id).onclick = () => {
    fraction = value;
    $("#half").setAttribute("aria-pressed",String(value === 50));
    $("#max").setAttribute("aria-pressed",String(value === 90));
    updateHUD();
  };
}

function showText(el,text) {
  if (el.textContent !== text) el.textContent = text;
}
function updateHUD() {
  const owned = [0,0,0];
  if (selected !== -1 && game.nodes[selected].team !== PLAYER) {
    selected = -1; message = "choose"; drag = null;
  }
  const a = game.nodes[selected];
  for (let i=0; i<buttons.length; i++) {
    const n = game.nodes[i], b = buttons[i];
    owned[n.team]++;
    b.classList.toggle("own",n.team === PLAYER);
    b.classList.toggle("foe",n.team === RIVAL);
    b.classList.toggle("active",i === selected);
    b.classList.toggle("target",!!a?.links.includes(i));
    const label = t.worlds[i]+", "+[t.neutral,t.you,t.ai][n.team]+", "+t.fleet+" "+n.count;
    if (b.getAttribute("aria-label") !== label) {
      b.setAttribute("aria-label",label);
      b.querySelector("b").innerHTML = (n.team ? '<svg><use href="#'+(n.team===1?"player":"enemy")+'"/></svg>' : "")+n.count;
    }
  }
  showText($("#blue"),String(owned[1])); showText($("#red"),String(owned[2]));
  $(".line i").style.width = (100*owned[1]/Math.max(1,owned[1]+owned[2]))+"%";
  showText($("#clock"),clock(game.time));
  if (a && message === "wait" && a.count >= 2) message = "target";
  let hint = t[message];
  if (a && message === "target") hint = a.count >= 2 ? hint+Math.floor(a.count*fraction/100)+"." : t.wait;
  showText($("#hint"),hint);
}

function dialog(title,details,action,confirm,back) {
  drag = null;
  $("#subtitle").textContent = $("#number").textContent;
  $("#message").textContent = title;
  $("#details").textContent = details;
  $("#primary").textContent = action;
  $("#primary").onclick = () => { modal.close(); confirm?.(); };
  $("#secondary").hidden = !back;
  $("#secondary").textContent = back || "";
  $("#secondary").onclick = () => { modal.close(); if (game.winner) begin(game.index); };
  modal.showModal();
  $("#primary").focus();
}
function pause() {
  if (!modal.open) dialog(t.pause,t.levels[game.index]+"  ·  "+clock(game.time),t.resume);
}
$("#pause").onclick = pause;
$("#help").onclick = () => dialog(t.help,t.rules,t.resume);
$("#restart").onclick = () => dialog(t.restart,t.reset,t.restart,() => begin(game.index),t.cancel);
modal.oncancel = e => { if (game.winner) e.preventDefault(); };
document.addEventListener("visibilitychange",() => {
  if (document.hidden && game.live && !game.winner) pause();
});
document.addEventListener("keydown",e => {
  if (e.repeat) return;
  if (e.code === "Space" && (!modal.open || $("#message").textContent === t.pause)) {
    e.preventDefault();
    if (modal.open) modal.close(); else pause();
  } else if (e.key === "Escape" && !modal.open) {
    if (selected >= 0) choose(selected); else pause();
  }
});

function finish() {
  if (game.winner === RIVAL) {
    fx(180,35,.48);
    dialog(t.defeat,t.bad,t.retry,() => begin(game.index));
    return;
  }
  const last = game.index === sectors.length-1;
  let stats = t.clock+"  "+clock(game.time);
  try {
    const key = "slopcommander.blitz.best."+game.index;
    const best = Math.min(game.time,Number(localStorage.getItem(key)) || Infinity);
    localStorage.setItem(key,String(best));
    stats += "   ·   "+t.record+"  "+clock(best);
  } catch { /* Разрешаем игру при отключённом хранилище. */ }
  fx(230,1020,.39);
  dialog(last ? t.final : t.win,stats+"\n\n"+(last ? t.done : t.good),last ? t.again : t.next,
    () => begin(last ? 0 : game.index+1),t.retry);
}

function draw(now) {
  ctx.clearRect(0,0,width,height);
  if (!reduced.matches) {
    for (const [x,y,p] of stars) {
      ctx.fillStyle = "rgba(212,231,255,"+(.43+.32*Math.sin(now*1.3+p))+")";
      ctx.fillRect(x*width,y*height,1.7,1.7);
    }
  }
  for (const [i,j] of game.map.routes) {
    const a = points[i], b = points[j], active = i === selected || j === selected;
    const team = game.nodes[i].team;
    const owned = team && team === game.nodes[j].team;
    ctx.strokeStyle = active ? "#ffd28c" : owned ? colors[team]+"be" : "#9ebee57d";
    ctx.lineWidth = active ? 2 : 1.35;
    ctx.setLineDash(active ? [9,5] : []);
    ctx.lineDashOffset = (reduced.matches ? 0 : now*22) * (i === selected ? -1 : 1);
    ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
    if (!active && !owned) {
      ctx.fillStyle = "#bcd9fdab";
      ctx.fillRect((a.x+b.x)/2-1.5,(a.y+b.y)/2-1.5,3,3);
    }
  }
  ctx.setLineDash([]);
  for (const f of game.fleets) {
    const a = points[f.from], b = points[f.to], dx = b.x-a.x, dy = b.y-a.y;
    const progress = f.elapsed/f.duration, angle = Math.atan2(dy,dx);
    const x = a.x+dx*progress, y = a.y+dy*progress;
    const c = colors[f.team];
    ctx.save(); ctx.translate(x,y); ctx.rotate(angle);
    ctx.shadowBlur = 9; ctx.shadowColor = c;
    ctx.fillStyle = c;
    const scale = Math.min(1,size/88);
    ctx.scale(scale,scale);
    for (let i=0; i<(f.count>5?3:1);i++) {
      ctx.save(); ctx.translate(i ? -13 : 0,i === 1 ? -9 : i === 2 ? 9 : 0);
      ctx.fillRect(-25,-1,18,2);
      ctx.beginPath(); ctx.moveTo(10,0); ctx.lineTo(-8,5); ctx.lineTo(-5,0); ctx.lineTo(-8,-5); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ctx.textAlign = "center"; ctx.font = "bold 15px Consolas,monospace";
    ctx.lineWidth = 4; ctx.strokeStyle = "#041327"; ctx.fillStyle = "white";
    ctx.strokeText(f.count,x,y-14); ctx.fillText(f.count,x,y-14);
  }
  if (!reduced.matches) {
    for (const burst of bursts) {
      const p = points[burst.i], age = (game.time-burst.at)/.65;
      ctx.strokeStyle = colors[burst.team]; ctx.globalAlpha = 1-age;
      ctx.lineWidth = 3-age*2;
      ctx.beginPath(); ctx.arc(p.x,p.y,size*(.38+age*.55),0,Math.PI*2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

function arrival(f,captured) {
  bursts.push({i:f.to,team:f.team,at:game.time});
  if (captured) fx(f.team === PLAYER ? 320 : 160,f.team === PLAYER ? 830 : 58,.21);
  else fx(160,36,.1);
}
let lastFrame = 0, lastHud = 0, lastDraw = 0, acc = 0;
function frame(ms) {
  const delta = Math.min(.2,(ms-lastFrame)/1000);
  lastFrame = ms;
  if (!modal.open) {
    if (game.live) {
      acc += delta;
      while (acc >= STEP) { tick(game,arrival); acc -= STEP; }
      while (bursts.length && game.time-bursts[0].at > .65) bursts.shift();
      if (ms-lastHud >= 80 || game.winner) { updateHUD(); lastHud = ms; }
      if (game.winner) finish();
    }
    if (game.live || ms-lastDraw >= 40) { draw(ms/1000); lastDraw = ms; }
  }
  requestAnimationFrame(frame);
}
begin(0);
new ResizeObserver(layout).observe(map);
requestAnimationFrame(frame);
