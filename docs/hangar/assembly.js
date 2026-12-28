"use strict";
// В ссылке только индексы деталей и название. Вся геометрия и параметры
// выбираются из фиксированных комплектов, проверенных при выгрузке из игры.
const demoKey = "slopcommander.hangar.v1";
const publicHangar = "https://metro2git.github.io/SlopCommander/hangar/";
function unitName(text) {
  return String(text??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,"").trim().slice(0,30) || "Vega";
}
function decodeBuild(data) {
  const q = new URLSearchParams(data);
  const code = q.get("v1");
  if (!/^[01][01][012][01][0-4]$/.test(code??"")) return null;
  const [h,d,g,o,z] = Array.from(code,Number);
  return {h,d,g,o,z,name:unitName(q.get("name"))};
}
function encodeBuild(unit) {
  const {h,d,g,o,z,name}=unit;
  return new URLSearchParams({v1:[h,d,g,o,z].join(""),name:unitName(name)}).toString();
}
function kitOf({h,d,g,o}) { return kits[((h*2+d)*3+g)*2+o]; }

function makeBlueprint(unit) {
  function id() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
  }
  const design=kitOf(unit).design;
  const block=id(), parts=design.parts.map(()=>id());
  return {
    schema_version:1, module_layout_version:2, blueprint_id:id(), revision:1,
    name:unitName(unit.name), production_category_id:"ground_medium", computer_id:"close_assault",
    hull_placed:true, hull_shape:design.hull_shape, body_size:design.body_size,
    hull_blocks:[{block_id:block, shape:"turret_cap", size:[1.02,.46,1.18], parent_block_id:"",
      mount:[0,1,0],attachment_offset:[0,0,slides[unit.z]],yaw_degrees:0}],
    parts:design.parts.map(({mirror,turret,...part},i)=>({
      ...part,part_id:parts[i],yaw_degrees:0,
      ...(mirror!==undefined ? {mirror_id:parts[mirror]} : {}),
      ...(turret ? {hull_block_id:block} : {})
    }))
  };
}
