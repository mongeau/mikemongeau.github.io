// The same physical parts in drafting mode. Sample the surface slope and
// elevation from orthographic Blender passes instead of outlining the photograph.
(() => {
  const maps = window.deskFields;
  if (!maps || !document.querySelector("#mat[data-renderer=webgl]")) return;
  const sheet = document.createElement("canvas");
  const gl = sheet.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
    depth: false,
  });
  if (!gl) return;
  const program = gl.createProgram();
  function add(type, code) {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return false;
    gl.attachShader(program, s);
    gl.deleteShader(s);
    return true;
  }
  if (
    !add(
      gl.VERTEX_SHADER,
      `#version 300 es
    out vec2 uv;
    void main(){
      vec2 corner=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      uv=vec2(corner.x,1.-corner.y);
      gl_Position=vec4(2.*corner-1.,0.,1.);
    }`,
    )
  )
    return;
  if (
    !add(
      gl.FRAGMENT_SHADER,
      `#version 300 es
    precision highp float;
    uniform sampler2D relief;
    uniform vec2 size;
    uniform vec2 light;
    in vec2 uv;
    out vec4 color;

    vec4 readField(vec2 offset){
      vec2 p=uv+offset/size;
      if(min(p.x,p.y)<0.||max(p.x,p.y)>1.)return vec4(0.);
      return texture(relief,p);
    }
    float dif(vec4 a,vec4 b){
      return max(max(abs(a.a-b.a),length(a.xy-b.xy)*.98),abs(a.b-b.b)*4.);
    }
    float edge(vec4 a,vec2 delta){
      return max(dif(a,readField(delta)),dif(a,readField(-delta)));
    }
    void main(){
      vec4 f=readField(vec2(0));
      vec2 n=(f.xy-.5)*2.;
      float facing=sqrt(max(0.,1.-dot(n,n)));
      float line=max(edge(f,vec2(2.,0.)),edge(f,vec2(0.,2.)));
      float contour=smoothstep(.075,.42,line);
      float rim=1.-smoothstep(.14,.75,facing);
      vec2 px=uv*size;
      float crosshatch=smoothstep(.69,.91,fract((px.x+px.y)/10.));
      float depth=clamp((f.b-.32)*1.35,0.,1.);
      float reliefLight=dot(n,normalize(light-uv+vec2(.001)));
      float sheen=exp(-10.*dot(light-uv, light-uv));
      float elevation=1.-smoothstep(0.,.11,abs(fract(f.b*14.)-.5));
      vec3 ink=vec3(.027,.124,.117)+vec3(.035,.17,.145)*(depth+rim+.31*crosshatch+.32*reliefLight);
      ink+=vec3(.1,.2,.18)*sheen;
      ink+=vec3(.49,.76,.64)*(contour+.53*rim+elevation*rim*.38);
      color=vec4(ink,f.a);
    }`,
    )
  )
    return;
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const size = gl.getUniformLocation(program, "size"),
    light = gl.getUniformLocation(program, "light");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  function ink(name, source) {
    const part = document.querySelector("#desk ." + name);
    const image = new Image();
    image.onload = () => {
      const stamp = document.createElement("canvas");
      stamp.setAttribute("aria-hidden", "true");
      stamp.className = "etch";
      const w = (stamp.width = image.width),
        h = (stamp.height = image.height);
      const ctx = stamp.getContext("2d");
      const map = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      let frame = 0;
      function paint(x = 0.38, y = 0.24) {
        if (sheet.width !== w || sheet.height !== h) {
          sheet.width = w;
          sheet.height = h;
          gl.viewport(0, 0, w, h);
        }
        gl.bindTexture(gl.TEXTURE_2D, map);
        gl.uniform2f(size, w, h);
        gl.uniform2f(light, x, y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        ctx.globalCompositeOperation = "copy";
        ctx.drawImage(sheet, 0, 0);
      }
      paint();
      part.prepend(stamp);
      part.addEventListener(
        "pointermove",
        (e) => {
          if (
            frame ||
            reduce.matches ||
            e.pointerType !== "mouse" ||
            !document.body.classList.contains("marked")
          )
            return;
          frame = requestAnimationFrame(() => {
            frame = 0;
            const r = part.getBoundingClientRect();
            paint((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
          });
        },
        { passive: true },
      );
    };
    image.src = source;
  }
  for (const [name, src] of Object.entries(maps)) ink(name, src);
  delete window.deskFields;
})();
