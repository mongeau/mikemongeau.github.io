// WebGL work surface. The mat, cut marks, raking window light and pointer light
// are shaded in screen space. The objects above it remain native controls.
(() => {
  const canvas = document.getElementById("mat");
  canvas.dataset.renderer = "css";
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
  if (!gl) return;
  const program = gl.createProgram();
  function shader(type, src) {
    const part = gl.createShader(type);
    gl.shaderSource(part, src);
    gl.compileShader(part);
    if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) return;
    gl.attachShader(program, part);
    gl.deleteShader(part);
  }
  shader(
    gl.VERTEX_SHADER,
    `#version 300 es
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(p*2.-1.,0.,1.);
}`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 resolution;
uniform vec2 focus;
uniform float pitch, ratio, lift, scan;
float hash(vec2 v){vec3 p=fract(vec3(v.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec2 v){
 vec2 i=floor(v);vec2 f=fract(v);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
float rule(vec2 p,float sz,float thick){
 vec2 q=abs(fract(p/sz+.5)-.5)*sz;
 return 1.-smoothstep(0.,thick,min(q.x,q.y));
}
float cuts(vec2 p,float z){
 vec2 q=mat2(cos(z),sin(z),-sin(z),cos(z))*p;
 return smoothstep(.67,.87,noise(q*vec2(.022,1.15)))*.027;
}
void main(){
 vec2 p=gl_FragCoord.xy; p.y=resolution.y-p.y;
 vec2 xy=p/resolution,u=p/pitch;
 float grain=hash(p)*.056-.028;
 vec3 mat=mix(vec3(.046,.123,.1),vec3(.135,.28,.233),.4+.21*noise(u*.33)+.08*noise(u*3.));
 float line=rule(p,pitch,1.07*ratio)*.083+rule(p,pitch*5.,1.12*ratio)*.032;
 vec2 dist=abs(fract(u/5.+.5)-.5)*5.;
 float crosshair=(1.-smoothstep(.012,.036,min(dist.x,dist.y)))*(1.-smoothstep(.12,.155,max(dist.x,dist.y)));
 mat+=vec3(.76,.84,.76)*(line+crosshair*.235);
 mat+=cuts(p/ratio,.74)+cuts(p/ratio,-1.22)+cuts(p/ratio,.21);
 float beam=xy.x-.42*xy.y;
 float shade=.68+.32*smoothstep(-.16,.025,beam)-.25*smoothstep(.64,.99,beam);
 shade+=.25*(smoothstep(-.29,-.19,beam)-smoothstep(-.12,.03,beam));
 shade+=.10*(smoothstep(.05,.13,beam)-smoothstep(.19,.3,beam));
 float window=1.15-.84*distance(xy,vec2(.32,.23));
 float glow=exp(-2.7*dot((p-focus*resolution)/resolution.y,(p-focus*resolution)/resolution.y));
 mat*=shade*(window+glow*.19);
 mat+=glow*vec3(.023,.027,.015);
 mat=mix(mat,vec3(.018,.052,.050)+vec3(.32,.75,.66)*(line*1.7+crosshair*.26)+glow*vec3(.012,.045,.04),lift);
 mat+=vec3(.044,.135,.081)*exp(-82.*abs(xy.x-scan));
 color=vec4(mat+grain,1.);
}`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  canvas.dataset.renderer = "webgl";
  gl.useProgram(program);
  const uniforms = {};
  for (const u of ["resolution", "ratio", "pitch", "focus", "lift", "scan"])
    uniforms[u] = gl.getUniformLocation(program, u);
  const reduce = matchMedia("(prefers-reduced-motion:reduce)");
  let began = -2000,
    scheduled = false,
    x = 0.38,
    y = 0.3,
    ratio = 1,
    pitch = 36;
  function paint(now) {
    scheduled = false;
    const t = reduce.matches ? 1 : Math.min(1, (now - began) / 585);
    gl.uniform1f(uniforms.scan, t * 1.32 - 0.16);
    gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
    gl.uniform2f(uniforms.focus, x, y);
    gl.uniform1f(uniforms.ratio, ratio);
    gl.uniform1f(uniforms.pitch, pitch);
    gl.uniform1f(uniforms.lift, document.body.classList.contains("marked") ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (t < 1) refresh();
  }
  function refresh() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(paint);
    }
  }
  function size() {
    ratio = Math.min(1.65, devicePixelRatio, 2000 / innerWidth);
    pitch = Math.max(22, Math.min(innerWidth, innerHeight * 1.55) / 38) * ratio;
    canvas.width = Math.round(innerWidth * ratio);
    canvas.height = Math.round(innerHeight * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    refresh();
  }
  size();
  window.addEventListener("resize", size);
  window.addEventListener(
    "pointermove",
    (e) => {
      if (reduce.matches || e.pointerType !== "mouse") return;
      x = e.clientX / innerWidth;
      y = e.clientY / innerHeight;
      refresh();
    },
    { passive: true },
  );
  document.addEventListener("desk-light", () => {
    began = document.body.classList.contains("marked") ? performance.now() : -2000;
    refresh();
  });
  canvas.addEventListener("webglcontextlost", () => {
    canvas.hidden = true;
    canvas.dataset.renderer = "css";
  });
})();
