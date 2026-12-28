"use strict";
// Геометрия загружается один раз. Меняем только список деталей и их смещения.
// Камера, свет и подиум используют одни координаты (метры, ось Y вверх).
function createViewer(canvas) {
  const gl = canvas.getContext("webgl2", {alpha:true, antialias:true, premultipliedAlpha:false});
  if (!gl) return null;
  function program(vertex,fragment) {
    const p = gl.createProgram();
    for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s,"#version 300 es\nprecision highp float;\n"+source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);
      gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {};
    for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++) {
      const name = gl.getActiveUniform(p,i).name;
      u[name] = gl.getUniformLocation(p,name);
    }
    return {p,u};
  }
  const light = `
    const vec3 sun = normalize(vec3(-.76,1.65,-.78));
    const vec3 sx = normalize(cross(vec3(0,1,0),sun));
    const vec3 sy = cross(sun,sx);
    vec3 sunView(vec3 p) {return vec3(dot(p,sx),dot(p,sy),-dot(p,sun))/3.65;}
  `;
  const shadow = light + `
    uniform highp sampler2DShadow depthMap;
    float visibility(vec3 p,float bias){
      vec3 q = sunView(p)*.5+.5;
      q.z -= bias;
      if(max(abs(q.x-.5),abs(q.y-.5))>.495)return 1.;
      vec2 t=vec2(.00065,.00028);
      vec2 r=vec2(-t.y,t.x);
      return .25*(texture(depthMap,q+vec3(t,0))+texture(depthMap,q-vec3(t,0))
        +texture(depthMap,q+vec3(r,0))+texture(depthMap,q-vec3(r,0)));
    }
  `;
  const camera = `
    uniform mat3 axes;
    uniform vec3 eye;
    uniform vec2 lens;
  `;
  const transform = `
    layout(location=0) in vec3 position;
    uniform vec3 offset;
    vec3 world(){return position/8000.+offset;}
  `;
  const depth = program(transform+light+`
    void main(){gl_Position=vec4(sunView(world()),1.);}
  `,`void main(){}`);
  const model = program(transform+camera+`
    layout(location=1) in vec3 normal;
    layout(location=2) in vec3 color;
    out vec3 P,N,C;
    void main(){
      P=world(); N=normal; C=color;
      vec3 v=(P-eye)*axes;
      gl_Position=vec4(v.xy*lens,-v.z*1.002-.18,-v.z);
    }
  `,shadow+`
    in vec3 P,N,C;
    uniform vec3 eye;
    uniform bool preview;
    uniform bool hostile;
    out vec4 pixel;
    void main(){
      vec3 n=normalize(N);
      vec3 v=normalize(eye-P);
      float key=max(0.,dot(n,sun));
      float lit=preview?1.:visibility(P,.0008+.0016*(1.-key));
      vec3 halfV=normalize(v+sun);
      float fres=pow(1.-max(0.,dot(v,n)),3.);
      float edge=max(0.,dot(n,normalize(vec3(.7,.35,.85))));
      vec3 env=vec3(.51,.63,.79)*(.8+.32*n.y);
      env+=vec3(.82,.82,.78)*key*lit;
      env+=vec3(.36,.55,.77)*edge;
      float ao=preview?1.:smoothstep(.0,.65,P.y)*.21+.79;
      vec3 metal=C*env*ao;
      metal+=vec3(.4,.5,.62)*pow(max(0.,dot(n,halfV)),32.)*lit;
      metal+=vec3(.24,.57,.84)*edge*fres;
      metal=min(metal,vec3(.84))+.16*(1.-exp(-max(metal-.84,vec3(0.))*5.));
      if(C.g>.80 && C.b>.6 && C.r<.68)metal+=C*.35;
      if(hostile){
        float trim=smoothstep(.05,.22,C.b-C.r);
        metal=mix(metal.bgr*vec3(1.,.88,.81),vec3(1.,.24,.10)*metal.b,trim);
      }
      pixel=vec4(metal,1.);
    }
  `);
  const floor = program(`
    out vec2 uv;
    void main(){
      uv=vec2((gl_VertexID==1)?3.:-1.,(gl_VertexID==2)?3.:-1.);
      gl_Position=vec4(uv,0.,1.);
    }
  `,shadow+camera+`
    in vec2 uv;
    out vec4 pixel;
    uniform vec2 fan;
    float stripe(float v,float w){
      float f=max(fwidth(v),.0005);
      return 1.-smoothstep(w-f*.6,w+f*.6,abs(v));
    }
    void main(){
      vec3 ray=axes*vec3(uv/lens,-1.);
      vec3 p=eye-ray*eye.y/min(-.001,ray.y);
      float r=length(p.xz);
      float a=atan(p.x,p.z)/6.2831853+.5;
      float sector=fract(a*12.+.5)-.5;
      float fade=exp(-r*r*.029);
      vec2 grid=fract(p.xz)-.5;
      vec3 base=vec3(.031,.070,.126);
      vec3 deck=base+vec3(.07,.14,.21)*fade;
      deck+=vec3(.05,.105,.17)*stripe(min(abs(grid.x),abs(grid.y)),.005)*fade;
      deck+=vec3(.01,.067,.10)*exp(-abs(r-2.53)*7.);
      float gap=stripe(sector,.006);
      vec3 blue=vec3(.10,.68,.91);
      vec3 gold=vec3(.94,.62,.22);
      if(r<2.54){
        float ao=smoothstep(.5,1.65,length(p.xz*vec2(.93,1.06)));
        deck=vec3(.155,.25,.336)*(.63+.37*ao);
        deck*=.92+.08*cos(a*37.699);
        vec2 cells=abs(fract(p.xz*1.4+.5)-.5);
        deck+=.022*stripe(min(cells.x,cells.y),.003);
        deck-=vec3(.052)*gap*smoothstep(1.38,1.55,r);
        deck+=vec3(.10,.16,.19)*(stripe(r-1.63,.004)+stripe(r-1.69,.003));
        deck-=vec3(.065)*stripe(r-1.97,.016);
        if(r>2.045){
          deck=vec3(.085,.145,.212);
          if(r>2.155 && r<2.405)deck+=vec3(.053,.083,.123);
          deck*=1.-.65*gap;
          float tile=fract(a*8.);
          if(tile<.24 && r>2.227 && r<2.324){
            deck=mix(deck,gold,step(.47,fract(tile*36.+(r-2.24)*2.6)));
          }
          if(r>2.46)deck*=.5;
        }
        deck*=mix(.46,1.,visibility(p,.0007));
        if(fan.x>0.){
          float dist=length(abs(p.xz)-fan);
          deck+=blue*(.37*exp(-dist*dist*9.)+.2*stripe(dist-.24,.012));
        }
        deck+=blue*(.42*stripe(r-2.107,.008)+.18*exp(-abs(r-2.107)*23.));
        if(abs(sector)<.30){
          deck+=blue*(stripe(r-2.44,.017)+.4*exp(-abs(r-2.44)*18.));
        }
        deck+=vec3(.28,.46,.58)*stripe(r-1.93,.032)*stripe(fract(a*120.)-.5,.06);
      }
      deck=mix(deck,base,smoothstep(3.,8.,r));
      deck*=1.-.36*dot(uv,uv);
      pixel=vec4(deck,1.);
    }
  `);
  const geometry = {};
  for (const [key,[count,encoded]] of Object.entries(meshes)) {
    const raw = Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,raw.subarray(0,count*14),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,raw.subarray(count*14),gl.STATIC_DRAW);
    gl.vertexAttribPointer(0,3,gl.SHORT,false,14,0);
    gl.vertexAttribPointer(1,3,gl.BYTE,true,14,6);
    gl.vertexAttribPointer(2,3,gl.UNSIGNED_BYTE,true,14,9);
    for (let i=0;i<3;i++) gl.enableVertexAttribArray(i);
    const view = new DataView(raw.buffer);
    const min=[4,4,4],max=[-4,-4,-4];
    for(let i=0;i<count;i++) for(let j=0;j<3;j++){
      const v=view.getInt16(14*i+j*2,true)/8000;
      min[j]=Math.min(min[j],v);
      max[j]=Math.max(max[j],v);
    }
    geometry[key]={vao,indices:(raw.length-count*14)/2,min,max};
  }
  const texture=gl.createTexture(), fbo=gl.createFramebuffer();
  const resolution=1024;
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,resolution,resolution);
  for(const prop of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D,prop,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,texture,0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.frontFace(gl.CW);
  let objects=[], focus, radius, fan, aim=-.94, pitch=.44, zoom=1;
  function drawPieces(program,list) {
    for (const {key,offset} of list) {
      const mesh=geometry[key];
      gl.uniform3fv(program.u.offset,offset);
      gl.bindVertexArray(mesh.vao);
      gl.drawElements(gl.TRIANGLES,mesh.indices,gl.UNSIGNED_SHORT,0);
    }
  }
  function set(kit,slide) {
    let low=0;
    const hover=kit.parts.find(([k])=>k==="hover_pod");
    fan=hover ? [Math.abs(hover[1]),Math.abs(hover[3])] : [0,0];
    objects=kit.parts.map(([key,x,y,z])=>{
      low=Math.min(low,y+geometry[key].min[1]);
      if (!key.startsWith("body") && key!=="tracks_unit" && key!=="hover_pod") z+=slide;
      return {key,offset:[x,y,z]};
    });
    for (const o of objects) o.offset[1]+=(hover ? .31 : 0)-low;
    focus=[0,.70,kit.parts[2][0]==="tank_cannon"?-.29:-.13];
    radius=kit.parts[2][0]==="tank_cannon"?2.08:1.92;
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
    gl.viewport(0,0,resolution,resolution);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(depth.p);
    drawPieces(depth,objects);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  function render(list,center,distance,yaw,elevation,thumb,hostile=false) {
    const w=canvas.width,h=canvas.height;
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(elevation),s=Math.sin(elevation);
    const axes=[-a,0,-b,-b*s,c,a*s,b*c,s,-a*c];
    const eye=center.map((v,i)=>v+axes[i+6]*distance);
    const f=thumb?4.7:3.23;
    function bind(program) {
      gl.useProgram(program.p);
      gl.uniform3fv(program.u.eye,eye);
      gl.uniformMatrix3fv(program.u.axes,false,axes);
      gl.uniform2f(program.u.lens,f*h/w,f);
    }
    if (!thumb) {
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(null);
      bind(floor);
      gl.uniform2fv(floor.u.fan,fan);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    bind(model);
    gl.uniform1i(model.u.preview,thumb?1:0);
    gl.uniform1i(model.u.hostile,hostile?1:0);
    drawPieces(model,list);
  }
  function thumbnail(key) {
    canvas.width=288; canvas.height=136;
    const {min,max}=geometry[key];
    const center=min.map((v,i)=>(v+max[i])/2);
    const yaw=key==="hover_pod"?-.46:-.97;
    const pitch=key.startsWith("body")?.52:.38;
    const sx=max[0]-min[0],sy=max[1]-min[1],sz=max[2]-min[2];
    const vertical=sy*Math.cos(pitch)+Math.sin(pitch)*(.78*sx+.56*sz);
    const distance=Math.max((.65*sx+.85*sz)/2.1,vertical)*2.44;
    render([{key,offset:[0,0,0]}],center,distance,yaw,pitch,true);
    return canvas.toDataURL("image/webp",.94);
  }
  function draw(){
    const ratio=Math.min(Math.max(1.4,devicePixelRatio),2,1700/Math.max(1,canvas.clientWidth));
    const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
    if (!w || !h || !focus) return;
    if (canvas.width!==w || canvas.height!==h) {canvas.width=w; canvas.height=h;}
    const distance=Math.max(5.9,radius*4.20*h/w)/zoom;
    render(objects,focus,distance,aim,pitch,false);
  }
  let pending=false;
  function queue(){
    if(pending)return;
    pending=true;
    requestAnimationFrame(()=>{pending=false; draw();});
  }
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function magnify(scale) { zoom=clamp(zoom*scale,.72,1.84); queue(); }
  function orbit(dx,dy) {
    aim+=dx;
    pitch=clamp(pitch+dy,.11,1.48);
    queue();
  }
  function home() {aim=-.94;pitch=.44;zoom=1;queue();}
  const pointers=new Map();
  const gap=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y);};
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  canvas.onpointermove=e=>{
    const old=pointers.get(e.pointerId);
    if(!old)return;
    const a=pointers.size===2?gap():0;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(a>5)magnify(gap()/a);
    else if(pointers.size===1)orbit((e.clientX-old.x)*.009,(e.clientY-old.y)*.007);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
  canvas.addEventListener("wheel",e=>{
    e.preventDefault();magnify(Math.exp(-e.deltaY*.001));
  },{passive:false});
  canvas.ondblclick=home;
  canvas.onkeydown=e=>{
    const delta={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];
    if (delta){e.preventDefault();orbit(...delta);}
  };
  new ResizeObserver(queue).observe(canvas);
  // На полигоне весь отряд использует один снимок своей реальной сборки.
  // Захватываем его с карты цвета до следующего кадра WebGL.
  function squadSprite(unit,hostile) {
    set(kitOf(unit),slides[unit.z]);
    canvas.width=240;canvas.height=240;
    render(objects,[0,.65,0],11.5,Math.PI/2,1.05,true,hostile);
    const sprite=document.createElement("canvas");
    sprite.width=sprite.height=240;
    sprite.getContext("2d").drawImage(canvas,0,0);
    return sprite;
  }
  return {thumbnail,squadSprite,home,orbit,magnify,show(kit,slide){set(kit,slide);queue();}};
}
