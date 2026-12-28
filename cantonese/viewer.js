(() => {
  const canvas = document.querySelector('canvas');
  const stage = canvas.parentElement;
  const hint = document.querySelector('.hint');
  const gl = canvas.getContext('webgl2', {alpha:true, antialias:false});
  const model = window.boxMesh;
  if (!gl || !model) {
    hint.textContent = 'Static preview';
    return;
  }
  const program = gl.createProgram();
  const vertex = `#version 300 es
  layout(location=0) in vec3 position;
  layout(location=1) in vec3 normal;
  layout(location=3) in float glassFlag; out float bead; layout(location=2) in vec3 color;
  uniform mat3 camera;
  uniform vec2 scale;
  out vec3 N, tint, point;
  void main(){
    vec3 eye = camera * (position-vec3(0.,1.22,0.));
    gl_Position=vec4(eye.xy*scale,-eye.z*.16,1.);
    bead=glassFlag; N=normal; tint=color; point=position;
  }`;
  const fragment = `#version 300 es
  precision highp float;
  in float bead; in vec3 N, tint, point;
  uniform mat3 camera;
  uniform sampler2D opaqueScene;
  uniform float blurPixels;
  uniform bool frosted;
  out vec4 outputColor;
  void main(){
    vec3 n = normalize(gl_FrontFacing ? N : -N);
    float key = max(0., dot(n, normalize(vec3(-.55, .8, .75))));
    float fill = max(0., dot(n, normalize(vec3(.65, .64, -.5))));
    if(frosted){
      vec2 pixel=1./vec2(textureSize(opaqueScene,0));
      vec2 uv=gl_FragCoord.xy*pixel;
      vec3 viewNormal=camera*n;
      float rim=pow(1.-abs(viewNormal.z),3.);
      float transmission=mix(.46,.22,rim);
      float radius=blurPixels*mix(1.,.68,rim);
      vec4 behind=vec4(0.);
      // Sample the scene behind the wall using two offset rings and the center.
      for(int i=0;i<24;i++){
        float angle=float(i)*2.39996323;
        float distance=sqrt((float(i)+.5)/24.);
        vec2 offset=vec2(cos(angle),sin(angle))*distance;
        behind+=texture(opaqueScene,uv+(offset*radius+viewNormal.xy*radius*.085)*pixel);
      }
      behind=(behind+texture(opaqueScene,uv)*2.)/26.;
      vec3 milky=mix(tint*vec3(.935,.935,.935),vec3(.981,.99,1.),.24+.28*key+.18*fill+.22*rim);
      milky*=mix(vec3(.87,.91,.95),vec3(.97,.985,1.),rim);
      outputColor=vec4(milky*(1.-transmission)+behind.rgb*transmission,
                       1.-transmission+behind.a*transmission);
      return;
    }
    if(bead>.5){
      vec3 q=camera*n;
      float edge=pow(1.-abs(q.z),2.);
      vec2 pixel=1./vec2(textureSize(opaqueScene,0));
      vec4 bg=texture(opaqueScene,(gl_FragCoord.xy-q.xy*blurPixels*.63)*pixel);
      float shine=pow(max(0.,dot(q,normalize(vec3(-.42,.58,.73)))),65.);
      float glint=pow(max(0.,dot(q,normalize(vec3(.55,-.62,.56)))),20.);
      float a=clamp(.36+.56*edge+.32*max(q.y,0.)+shine+glint,.0,1.);
      vec3 c=tint*(.88-.47*edge-.18*q.y)+shine+.49*glint+.31*pow(edge,5.);
      outputColor=vec4(min(c,vec3(1.))*a+bg.rgb*(1.-a),a+bg.a*(1.-a));
      return;
    }
    float bounce = .615 + .31*key + .18*fill + .08*max(0.,n.y);
    float cavity = smoothstep(.14,1.52,point.y);
    float inside = (1.-smoothstep(.85,1.50,abs(point.x)))*(1.-smoothstep(.60,1.0,abs(point.z)));
    bounce *= 1.-.23*inside*(1.-cavity);
    outputColor = vec4(tint*bounce,1.);
  }`;
  function compile(type, source) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  let draw;
  try {
    compile(gl.VERTEX_SHADER,vertex);
    compile(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    function decode(encoded) {
      if(Uint8Array.fromBase64)return Uint8Array.fromBase64(encoded);
      const binary=atob(encoded);
      const bytes=new Uint8Array(binary.length);
      for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i);
      return bytes;
    }
    const vertices=decode(model.vertices), indices=decode(model.indices);
    delete window.boxMesh;
    function buffer(target,data) {
      gl.bindBuffer(target,gl.createBuffer());
      gl.bufferData(target,data,gl.STATIC_DRAW);
    }
    buffer(gl.ARRAY_BUFFER,vertices);
    buffer(gl.ELEMENT_ARRAY_BUFFER,indices);
    function attribute(index,type,normalized,offset) {
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index,3,type,normalized,20,offset);
    }
    attribute(0,gl.FLOAT,false,0);
    attribute(1,gl.BYTE,true,12);
    attribute(2,gl.UNSIGNED_BYTE,true,15); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3,1,gl.UNSIGNED_BYTE,false,20,18);
    const camera=gl.getUniformLocation(program,'camera'), scale=gl.getUniformLocation(program,'scale');
    const frosted=gl.getUniformLocation(program,'frosted'), blur=gl.getUniformLocation(program,'blurPixels');
    const framebuffer=gl.createFramebuffer();
    const depth=gl.createRenderbuffer();
    function colorTexture() {
      const texture=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      return texture;
    }
    const color=colorTexture(), opaqueScene=colorTexture();
    const opaqueCount=model.opaqueCount;
    gl.enable(gl.DEPTH_TEST);
    let renderWidth=0,renderHeight=0;
    draw=()=>{
      const w=canvas.clientWidth,h=canvas.clientHeight;
      const dpr=Math.min(Math.max(1.5,devicePixelRatio),2);
      const width=Math.max(1,Math.round(w*dpr)),height=Math.max(1,Math.round(h*dpr));
      gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
      if(renderWidth!==width||renderHeight!==height){
        renderWidth=canvas.width=width;renderHeight=canvas.height=height;
        for(const texture of [color,opaqueScene]){
          gl.bindTexture(gl.TEXTURE_2D,texture);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        }
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);
        gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
        gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,width,height);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
        gl.viewport(0,0,width,height);
      }
      const a=Math.cos(yaw),b=Math.sin(yaw),s=Math.sin(pitch),c=Math.cos(pitch);
      gl.uniformMatrix3fv(camera,false,[a,-b*s,b*c,0,c,s,-b,-a*s,a*c]);
      const factor=Math.min(w/2.38,h/2.15)*zoom;
      gl.uniform2f(scale,factor/w,factor/h);
      gl.uniform1f(blur,Math.max(3,factor*dpr*.073));
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1i(frosted,0);
      gl.drawElements(gl.TRIANGLES,opaqueCount,gl.UNSIGNED_INT,0);
      gl.bindTexture(gl.TEXTURE_2D,opaqueScene);
      gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,width,height);
      gl.enable(gl.CULL_FACE);
      gl.drawElements(gl.TRIANGLES,model.glassCount,gl.UNSIGNED_INT,opaqueCount*4);
      gl.disable(gl.CULL_FACE);
      gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,width,height);
      gl.uniform1i(frosted,1);
      gl.drawElements(gl.TRIANGLES,indices.byteLength/4-opaqueCount-model.glassCount,gl.UNSIGNED_INT,(opaqueCount+model.glassCount)*4);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);
      gl.blitFramebuffer(0,0,width,height,0,0,width,height,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    };
  } catch(error) {
    console.warn(error);
    hint.textContent='Static preview';
    return;
  }
  const initial=[.48,.42,1];
  let [yaw,pitch,zoom]=initial;
  const pointers=new Map();
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  let frame=0;
  function refresh() {
    if(frame)return;
    frame=requestAnimationFrame(()=>{frame=0;draw()});
  }
  function change(x,y,factor=1) {
    yaw=(yaw+x)%(2*Math.PI);
    pitch=clamp(pitch+y,-1.5,1.5);
    zoom=clamp(zoom*factor,.55,2.8);
    refresh();
  }
  function reset() {
    [yaw,pitch,zoom]=initial;
    refresh();
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0||pointers.size>=2)return;
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId,[event.clientX,event.clientY]);
  });
  canvas.addEventListener('pointermove',event=>{
    const before=pointers.get(event.pointerId);
    if(!before)return;
    const after=[event.clientX,event.clientY];
    pointers.set(event.pointerId,after);
    if(pointers.size===2){
      const other=[...pointers].find(([id])=>id!==event.pointerId)[1];
      const distance=p=>Math.max(5,Math.hypot(p[0]-other[0],p[1]-other[1]));
      change(0,0,distance(after)/distance(before));
    } else change((before[0]-after[0])*.009,(after[1]-before[1])*.009);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    canvas.addEventListener(type,e=>pointers.delete(e.pointerId));
  canvas.addEventListener('wheel',event=>{
    event.preventDefault();
    const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?canvas.clientHeight:1);
    change(0,0,Math.exp(clamp(-delta*.0015,-.35,.35)));
  },{passive:false});
  canvas.addEventListener('keydown',event=>{
    const actions={
      ArrowLeft:()=>change(-.18,0), ArrowRight:()=>change(.18,0),
      ArrowUp:()=>change(0,.14), ArrowDown:()=>change(0,-.14),
      '+':()=>change(0,0,1.16), '=':()=>change(0,0,1.16),
      '-':()=>change(0,0,1/1.16), Home:reset
    };
    if(!Object.hasOwn(actions,event.key))return;
    event.preventDefault();
    actions[event.key]();
  });
  const buttons=document.querySelectorAll('button');
  document.getElementById('reset').addEventListener('click',reset);
  document.querySelectorAll('[data-zoom]').forEach(button=>{
    button.addEventListener('click',()=>change(0,0,Math.pow(1.16,Number(button.dataset.zoom))));
  });
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    stage.classList.remove('live');
    buttons.forEach(button=>button.disabled=true);
    hint.textContent='Static preview';
  });
  canvas.addEventListener('webglcontextrestored',()=>location.reload());
  window.startOrbit?.(delta=>change(delta,0));
  new ResizeObserver(refresh).observe(stage);
  stage.classList.add('live');
  buttons.forEach(button=>button.disabled=false);
  draw();
})();



