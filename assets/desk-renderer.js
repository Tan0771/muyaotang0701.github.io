/* Muyao's desk. Packed Blender geometry, Y up, distances in metres. */
(function () {
'use strict';
const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float materialID;
layout(location=3) in vec2 uv;
layout(location=4) in float visibility;
uniform mat3 view;
uniform vec2 offset, scale;
uniform bool ground;
uniform highp sampler2D palette;
out vec3 point, N;
out vec2 st;
out float ao;
flat out vec4 surface;
flat out float roughness;
flat out int kind;
void main() {
  point=position;
  st=uv;
  N=normal;
  ao=visibility;
  kind=int(materialID);
  surface=texelFetch(palette,ivec2(0,kind),0);
  roughness=texelFetch(palette,ivec2(1,kind),0).r;
  if(ground){
    const vec2 corners[6]=vec2[6](vec2(0,0),vec2(1,0),vec2(0,1),vec2(0,1),vec2(1,0),vec2(1,1));
    st=corners[gl_VertexID];
    point=vec3((st.x-.5)*5.+.25,-.0049,(st.y-.5)*5.+.4);
    kind=-1;
  }
  vec3 world=view*point;
  gl_Position=vec4((world.xy-offset)*scale,-world.z*.16,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 point, N;
in vec2 st;
in float ao;
flat in vec4 surface;
flat in float roughness;
flat in int kind;
uniform sampler2D floorShadow, tableShadow, matPrint, monitor;
uniform vec3 eye;
uniform float hover;
uniform bool glassBacking;
out vec4 outColor;

float light(vec3 n, vec3 l) { return max(dot(n,l),0.); }
float gloss(vec3 n, vec3 l) {
  return pow(max(dot(n,normalize(l+eye)),0.),mix(64.,9.,roughness));
}
void main() {
  if (kind<0) {
    float g=texture(floorShadow,st).r;
    vec2 edge=min(st,1.-st);
    g=mix(1.,g,smoothstep(.0,.11,min(edge.x,edge.y)));
    outColor=vec4(0.,0.,0.,1.-g*g);
    return;
  }
  if (glassBacking) {
    outColor=vec4(1.);
    return;
  }
  if (kind==10) {
    vec3 display=texture(monitor,st).rgb;
    display=mix(display,display*vec3(1.,.956,.826),hover);
    outColor=vec4(display*display,1.);
    return;
  }
  vec3 n=normalize(N);
  if (dot(n,eye)<0.) n=-n;
  vec3 k=normalize(vec3(-1.4,3.8,1.6)-point*.66);
  vec3 fill=normalize(vec3(2.2,2.8,2.1)-point*.55);
  vec3 back=normalize(vec3(.0,3.2,-2.2)-point*.78);
  float key=light(n,k);
  vec3 albedo=surface.rgb;
  float metal=surface.a;
  vec3 studio=vec3(.42+.15*n.y)+key*vec3(1.27,1.15,1.03)
       +light(n,fill)*vec3(.305,.328,.38)+light(n,back)*vec3(.46,.44,.416);
  float shine=gloss(n,k)*.78+gloss(n,fill)*.32+gloss(n,back)*.54;
  float rim=pow(1.-clamp(dot(n,eye),0.,1.),4.);
  float access=mix(.38,1.,ao);
  float penumbra=1.;
  if (kind==16) albedo=pow(texture(matPrint,st).rgb,vec3(2.18));
  if ((kind==1 || kind==16) && n.y>.46) {
    vec2 plane=vec2((point.x-.25)/2.4+.5,point.z+.5);
    penumbra=texture(tableShadow,plane).r;
  }
  vec3 diffuse=albedo*studio*mix(1.,.63,metal);
  vec3 reflection=(.036+.24*metal)*vec3(shine*(1.-roughness*.74)+rim*.44);
  vec3 rgb=(diffuse+reflection)*access;
  // Soft shoulder keeps the pale tabletop, pages, petals and dark mesh distinct.
  vec3 toned=pow(max(vec3(.0),rgb)/(rgb+vec3(.53)),vec3(.455))*1.045;
  toned=mix(toned,vec3(dot(toned,vec3(.25,.6,.15))),.115);
  // Warm studio bounce and gentle falloff across the large wood surfaces.
  if(kind==1 || (kind>=3 && kind<=5) || kind==21 || kind==22 || kind==57) {
    float bounce=.025+.044*clamp(point.y*1.3,0.,1.);
    toned=mix(toned,vec3(1.,.91,.86),.09);
    toned+=vec3(.026,.0,.019)+bounce*vec3(.44,.23,.45)-.018*length(point.xz);
    toned*=1.-.09*max(0.,.69-point.y);
  }
  if(kind==16 || kind==15) {
    toned=mix(toned*vec3(1.06,.987,1.05),vec3(.995,.885,.815),.19);
  }
  if(kind==26 || kind==27 || kind==28 || kind==30) {
    toned=mix(toned,vec3(1.,.928,.871),.33);
  }
  toned*=mix(.23,1.,penumbra);
  float alpha=1.;
  if (kind==32 || kind==33 || kind==49) {
    alpha=clamp((kind==33?.17:.28)+rim*.53+shine*.16,.12,.93);
    toned=mix(toned,vec3(.985,.98,.955),min(.85,.52*rim+.37*shine));
  }
  // Keep the original contrast entirely within the model's own layer.
  outColor=vec4(toned*toned,alpha);
}`;

function binary(input) {
  const str=atob(input), dst=new Uint8Array(str.length);
  for (let i=0;i<dst.length;i++) dst[i]=str.charCodeAt(i);
  return dst;
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
async function renderer(canvas,model,targets) {
  const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,powerPreference:'low-power'});
  if (!gl || !model) throw new Error('WebGL2 unavailable');
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc=Object.fromEntries(['view','offset','scale','ground','eye','hover','glassBacking'].map(n=>[n,gl.getUniformLocation(program,n)]));
  const vertices=binary(model.vertices);
  const xyz=new Float32Array(vertices.buffer);
  const indices=new Uint32Array(binary(model.indices).buffer);
  const stride=24;
  for (const [target,data] of [[gl.ARRAY_BUFFER,vertices],[gl.ELEMENT_ARRAY_BUFFER,indices]]) {
    gl.bindBuffer(target,gl.createBuffer());
    gl.bufferData(target,data,gl.STATIC_DRAW);
  }
  const attrib=(index,size,type,norm,off)=>{
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index,size,type,norm,stride,off);
  };
  attrib(0,3,gl.FLOAT,false,0);
  attrib(1,3,gl.BYTE,true,12);
  attrib(2,1,gl.UNSIGNED_BYTE,false,15);
  attrib(3,2,gl.UNSIGNED_SHORT,true,16);
  attrib(4,1,gl.UNSIGNED_BYTE,true,20);
  function bind(name,slot){
    gl.activeTexture(gl.TEXTURE0+slot);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.uniform1i(gl.getUniformLocation(program,name),slot);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  }
  bind('palette',0);
  const colors=new Float32Array(model.materials.flatMap(row=>[...row,0,0,0]));
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,2,model.materials.length,0,gl.RGBA,gl.FLOAT,colors);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  const anisotropy=gl.getExtension('EXT_texture_filter_anisotropic');
  function image(name,slot,img){
    bind(name,slot);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    if(anisotropy) gl.texParameterf(gl.TEXTURE_2D,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  }
  const font='400 131px "Another Typewriter"';
  await Promise.all([
    document.fonts.load(font).catch(()=>{}),
    ...['ground','tables','print'].map(async (key,slot)=>{
      const img=new Image();img.src=model[key];await img.decode();
      image(['floorShadow','tableShadow','matPrint'][slot],slot+1,img);
    })
  ]);
  const screen=document.createElement('canvas');
  screen.width=768;screen.height=456;
  const ctx=screen.getContext('2d',{alpha:false});
  ctx.fillStyle='#fffdf8';ctx.fillRect(0,0,768,456);
  ctx.textBaseline='middle';ctx.textAlign='center';ctx.font=font;
  ctx.fillStyle='#24231f';ctx.fillText('About me',384,232,664);
  image('monitor',4,screen);

  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.clearColor(0,0,0,0);
  let width,height,ratio;
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    ratio=Math.max(.6,Math.min(2.25,Math.max(1.25,devicePixelRatio),Math.sqrt(4200000/(width*height))));
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  resize();
  // Orthographic camera with a continuous azimuth and a fixed floor. Frame its
  // projection using an outer subset of real mesh vertices, never a rotating box.
  let R,U,V,cx,cy,units;
  function draw(yaw,pitch,zoom,hot){
    const sy=Math.sin(yaw),cyaw=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
    R=[cyaw,0,-sy]; U=[-sy*sp,cp,-cyaw*sp]; V=[sy*cp,sp,cyaw*cp];
    let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
    for(const p of model.hull){
      const x=dot(p,R), y=dot(p,U);
      l=Math.min(l,x);r=Math.max(r,x);t=Math.max(t,y);b=Math.min(b,y);
    }
    // Keep a constant orthographic scale throughout a turn. The lettering has
    // its own screen-space layer, so only the desk responds to wheel or pinch.
    const stage=Math.min(width,height*2.12)*(width<=height?1.85:1);
    units=stage*.17488*zoom;
    cx=(l+r)/2;
    cy=(t+b)/2+stage*.0118/units;
    gl.uniformMatrix3fv(loc.view,false,[R[0],U[0],V[0],0,cp,sp,R[2],U[2],V[2]]);
    gl.uniform2f(loc.scale,units*2/width,units*2/height);
    gl.uniform2f(loc.offset,cx,cy);
    gl.uniform3fv(loc.eye,V);
    gl.uniform1f(loc.hover,hot?1:0);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1i(loc.ground,1);
    gl.drawArrays(gl.TRIANGLES,0,6);
    gl.uniform1i(loc.ground,0);
    gl.drawElements(gl.TRIANGLES,model.opaque,gl.UNSIGNED_INT,0);
    gl.enable(gl.BLEND);gl.depthMask(false);gl.enable(gl.CULL_FACE);
    // Glass can reveal stems and other geometry, but never the page lettering.
    // Fill only the uncovered alpha behind glass with white before shading it.
    gl.uniform1i(loc.glassBacking,1);
    gl.blendFunc(gl.ONE_MINUS_DST_ALPHA,gl.ONE);
    gl.drawElements(gl.TRIANGLES,indices.length-model.opaque,gl.UNSIGNED_INT,model.opaque*4);
    gl.uniform1i(loc.glassBacking,0);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.drawElements(gl.TRIANGLES,indices.length-model.opaque,gl.UNSIGNED_INT,model.opaque*4);
    gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true);
  }

  // Quickly reject empty space. Still check the nearest opaque triangle across
  // the whole desk so a book hidden behind another object cannot be clicked.
  const boxes=model.groups.filter(g=>targets.has(g[0])).map(g=>g.slice(3));
  function pick(x,y) {
    if(!V)return null;
    const a=cx+(x-width/2)/units,b=cy-(y-height/2)/units;
    const ox=a*R[0]+b*U[0],oy=b*U[1],oz=a*R[2]+b*U[2];
    const vx=V[0],vy=V[1],vz=V[2];
    function crosses(x0,y0,z0,x1,y1,z1){
      const X=vx||1e-14,Y=vy||1e-14,Z=vz||1e-14;
      const ax=(x0-ox)/X,bx=(x1-ox)/X,ay=(y0-oy)/Y,by=(y1-oy)/Y,az=(z0-oz)/Z,bz=(z1-oz)/Z;
      return Math.max(Math.min(ax,bx),Math.min(ay,by),Math.min(az,bz))<=Math.min(Math.max(ax,bx),Math.max(ay,by),Math.max(az,bz));
    }
    if(!boxes.some(box=>crosses(...box)))return null;
    let best=-Infinity,owner=null;
    for(const [name,first,last,x0,y0,z0,x1,y1,z1] of model.groups){
      if(first>=model.opaque || !crosses(x0,y0,z0,x1,y1,z1))continue;
      for(let i=first;i<last;i+=3){
        const p=6*indices[i], q=6*indices[i+1], s=6*indices[i+2];
        const px=xyz[p],py=xyz[p+1],pz=xyz[p+2];
        const ex=xyz[q]-px,ey=xyz[q+1]-py,ez=xyz[q+2]-pz,fx=xyz[s]-px,fy=xyz[s+1]-py,fz=xyz[s+2]-pz;
        const hx=vy*fz-vz*fy,hy=vz*fx-vx*fz,hz=vx*fy-vy*fx;
        const det=ex*hx+ey*hy+ez*hz;
        if(Math.abs(det)<1e-12)continue;
        const tx=ox-px,ty=oy-py,tz=oz-pz;
        const u=(tx*hx+ty*hy+tz*hz)/det;
        if(u<0||u>1)continue;
        const jx=ty*ez-tz*ey,jy=tz*ex-tx*ez,jz=tx*ey-ty*ex;
        const v=(vx*jx+vy*jy+vz*jz)/det;
        if(v<0||v+u>1)continue;
        const depth=(fx*jx+fy*jy+fz*jz)/det;
        if(depth>best){best=depth;owner=name;}
      }
    }
    return targets.has(owner)?owner:null;
  }
  return {resize,draw,pick};
}
window.createDeskRenderer=renderer;
})();
