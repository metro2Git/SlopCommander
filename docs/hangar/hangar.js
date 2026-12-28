"use strict";
const strings = {
  ru:{
    title:"3D-ангар", trial:"Полигон", fight:"В бой 10 на 10", windows:"Игра для Windows", category:"Средняя техника",
    config:"Комплектация", h:"Корпус", d:"Ходовая", g:"Орудие", scope:"Оптика",
    body0:"Классика", body1:"Клин", tracks_unit:"Гусеницы",hover_pod:"Ховер",
    tank_cannon:"Пушка", arm_machinegun:"Пулемёт", arm_rocket_launcher:"РСЗО",
    slide:"Сдвиг башни", center:"Центр", unit:"см", budget:"Бюджет конструкции",
    orbit:"Вращайте мышью или пальцем · Колесо или щипок для масштаба",
    controls:"Модель машины. Вращайте перетаскиванием или стрелками.", spin:"Автовращение",
    closer:"Приблизить", farther:"Отдалить", reset:"Исходный ракурс", random:"Случайная сборка", rename:"Название машины",
    stats:["Прочность","Урон/с","Дальность","Обзор","Металл"],
    export:"Скачать чертёж", copy:"Скопировать ссылку на сборку", copied:"Ссылка скопирована",
    how:"Как перенести в игру?", demo:"Демоверсия конструктора · Сборка сохраняется в этом браузере",
    localOff:"Автосохранение недоступно. Скачайте чертёж, чтобы сохранить сборку.",
    close:"Закрыть", get:"Скачать JSON",
    before:"Скачайте чертёж и закройте игру. Скопируйте JSON без переименования в папку ниже. При необходимости создайте её.",
    after:"Откройте Конструктор из главного меню и найдите машину по имени в ангаре чертежей. Для производства в кампании изучите нужные технологии.",
    error:"Для 3D-модели нужен WebGL 2. Вы всё равно можете собрать и скачать чертёж."
  },
  en:{
    title:"3D Hangar", trial:"Proving grounds", fight:"Battle 10 vs 10", windows:"Game for Windows", category:"Medium ground unit",
    config:"Loadout", h:"Hull", d:"Drive", g:"Weapon", scope:"Optics",
    body0:"Classic",body1:"Wedge",tracks_unit:"Tracks",hover_pod:"Hover",
    tank_cannon:"Cannon",arm_machinegun:"Machine gun",arm_rocket_launcher:"Rockets",
    slide:"Turret offset", center:"Centre", unit:"cm", budget:"Design budget",
    orbit:"Drag to rotate · Scroll or pinch to zoom",
    controls:"3D vehicle. Drag or use arrow keys to rotate.",spin:"Auto-rotate",
    closer:"Zoom in",farther:"Zoom out",reset:"Reset view",random:"Random build",rename:"Vehicle name",
    stats:["Health","DPS","Range","Vision","Metal"],
    export:"Download blueprint", copy:"Copy build link", copied:"Build link copied",
    how:"How to use in the game",demo:"Constructor demo · Your build is saved in this browser",
    localOff:"Autosave unavailable. Download the blueprint to keep your build.",
    close:"Close", get:"Download JSON",
    before:"Download the blueprint and close the game. Copy the JSON into this folder without renaming it. Create the folder if necessary.",
    after:"Open the Constructor from the main menu and look for your vehicle by name in the blueprint hangar. Campaign production requires the relevant technologies.",
    error:"The 3D view requires WebGL 2. You can still design and download a blueprint."
  }
};
const $=s=>document.querySelector(s);
const language = new URLSearchParams(location.search).get("lang") || navigator.language.slice(0,2);
let lang=language==="ru"?"ru":"en", t=strings[lang];
let saved, storage=true;
try {saved=localStorage.getItem(demoKey);} catch {storage=false;}
let build=decodeBuild(location.hash.slice(1)) || decodeBuild(saved) || {h:0,d:0,g:0,o:1,z:2,name:"Vega"};
const canvas=$("#unit");
let viewer;
try { viewer=createViewer(canvas); } catch(error) {console.error(error);}
if(!viewer) {
  $("#error").hidden=false;
  $(".tools").hidden=true;
  $(".caption").hidden=true;
}
const groups={h:["body0","body1"],d:["tracks_unit","hover_pod"],g:["tank_cannon","arm_machinegun","arm_rocket_launcher"]};
function icon(id) {return '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';}
function picture(key) {
  if (!viewer) return "";
  return '<img draggable="false" alt="" src="'+viewer.thumbnail(key)+'">';
}
for (const [field,options] of Object.entries(groups)) {
  const group=document.createElement("div");
  group.className="group";
  group.innerHTML='<strong data-t="'+field+'"></strong><div class="options"></div>';
  for (const [i,key] of options.entries()) {
    const button=document.createElement("button");
    button.className="part";
    button.dataset.field=field;
    button.dataset.index=i;
    button.innerHTML=picture(key)+'<span data-t="'+key+'"></span>';
    button.onclick=()=>{build[field]=i; update();};
    group.lastChild.append(button);
  }
  $("#parts").append(group);
}
const scope=document.createElement("button");
scope.id="scope";
scope.innerHTML=picture("optics_basic")+'<b data-t="scope"></b><span></span><i></i>';
scope.onclick=()=>{build.o=1-build.o;update();};
$("#parts").append(scope);
const metrics=["shield","hit","aim","eye","metal"].map(key=>{
  const el=document.createElement("div");
  el.className="stat";
  el.innerHTML="<div>"+icon(key)+"<b></b></div><span></span>";
  $("#stats").append(el);return el;
});
const title=$("#name");
const measurer=document.createElement("canvas").getContext("2d");
function fit(){
  measurer.font=getComputedStyle(title).font;
  title.style.width=Math.ceil(measurer.measureText(title.value||"Vega").width+6)+"px";
}
function save() {
  try {localStorage.setItem(demoKey,encodeBuild(build));}
  catch {storage=false; $('[data-t="demo"]').textContent=t.localOff;}
}
function update(persist=true){
  const kit=kitOf(build);
  for (const b of document.querySelectorAll(".part")) {
    b.setAttribute("aria-pressed",String(build[b.dataset.field]===Number(b.dataset.index)));
  }
  scope.setAttribute("aria-pressed",String(!!build.o));
  const sight=kitOf({...build,o:1}).stats[4]-kitOf({...build,o:0}).stats[4];
  $("#scope span").textContent="+"+sight;
  scope.title=t.stats[3]+" +"+sight;
  const [hp,,dps,range,vision,cost,limit,metal]=kit.stats;
  const format=new Intl.NumberFormat(lang,{maximumFractionDigits:1});
  [hp,dps,range,vision,metal].forEach((v,i)=>{
    metrics[i].querySelector("b").textContent=format.format(v);
    metrics[i].lastChild.textContent=t.stats[i];
  });
  $("#cost").textContent=format.format(cost)+" / "+limit;
  $("#limit").max=limit;
  $("#limit").value=cost;
  $("#slide").value=build.z;
  const cm=Math.round(slides[build.z]*100);
  $("#shift").textContent=cm===0?t.center:((cm>0?"+":"")+cm+" "+t.unit);
  $("#slide").setAttribute("aria-valuetext",$("#shift").textContent);
  title.value=build.name;
  fit();
  if(persist)save();
  viewer?.show(kit,slides[build.z]);
}
function localize() {
  t=strings[lang];
  document.documentElement.lang=lang;
  document.title=t.title+" · SlopCommander";
  for(const el of document.querySelectorAll("[data-t]")) el.textContent=t[el.dataset.t];
  for(const el of document.querySelectorAll("[data-label]")){
    el.setAttribute("aria-label",t[el.dataset.label]);
    if(el!==canvas)el.title=t[el.dataset.label];
  }
  if(!storage)$('[data-t="demo"]').textContent=t.localOff;
  $("#lang").textContent=lang==="ru"?"EN":"RU";
  update(false);
}
$("#lang").onclick=()=>{lang=lang==="ru"?"en":"ru"; localize();};
title.oninput=()=>{build.name=title.value;fit();save();};
title.onchange=()=>{title.value=build.name=unitName(title.value);fit();save();};
title.onkeydown=e=>{if(e.key==="Enter")title.blur();};
window.addEventListener("resize",fit);
window.addEventListener("hashchange",()=>{
  const pasted=decodeBuild(location.hash.slice(1));
  if(pasted){build=pasted;update(false);}
});
$("#slide").oninput=e=>{build.z=Number(e.target.value);update();};
$("#random").onclick=()=>{
  const last=kitOf(build);
  do {
    for (const [key,options] of Object.entries(groups)) build[key]=Math.floor(Math.random()*options.length);
    build.o=Math.floor(Math.random()*2);
  } while (kitOf(build)===last);
  build.z=Math.floor(Math.random()*slides.length);
  update();
};
let spin=0,last=0;
function rotate(ms) {
  viewer.orbit(Math.min(ms-last,60)*.00046,0);
  last=ms;
  spin=requestAnimationFrame(rotate);
}
function stop(){
  cancelAnimationFrame(spin);spin=0;
  $("#spin").setAttribute("aria-pressed","false");
}
$("#spin").onclick=()=>{
  if(spin)return stop();
  last=performance.now();
  spin=requestAnimationFrame(rotate);
  $("#spin").setAttribute("aria-pressed","true");
};
canvas.addEventListener("pointerdown",stop);
$("#reset").onclick=()=>{stop();viewer.home();};
$("#zoomIn").onclick=()=>viewer.magnify(1.14);
$("#zoomOut").onclick=()=>viewer.magnify(1/1.14);

const dialog=$("dialog");
function openDialog(link="",downloaded=false) {
  $("#help").hidden=!!link;
  $("#get").hidden=downloaded;
  $("#link").hidden=!link;
  $("#heading").textContent=link?t.copy:t.how;
  $("#link").value=link;
  dialog.showModal();
  if(link)$("#link").select();
}
$("#guide").onclick=()=>openDialog();
$("#dismiss").onclick=()=>dialog.close();
function download() {
  const bp=makeBlueprint(build);
  const a=document.createElement("a");
  const json=JSON.stringify(bp,null,2);
  a.download=bp.blueprint_id+".json";
  a.href=URL.createObjectURL(new Blob([json],{type:"application/json"}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
$("#get").onclick=download;
$("#export").onclick=()=>{download();openDialog("",true);};
let hide;
$("#copy").onclick=async()=>{
  const link=publicHangar+"?lang="+lang+"#"+encodeBuild(build);
  try {
    await navigator.clipboard.writeText(link);
    $("#notice").textContent=t.copied;
    clearTimeout(hide);
    hide=setTimeout(()=>$("#notice").textContent="",2500);
  } catch {openDialog(link);}
};
localize();
