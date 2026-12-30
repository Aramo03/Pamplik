'use strict';
// The coat is grown on a hemisphere. Each lock has its own bend, pigment and curl.
function grow(count, variation) {
  let seed = 977 + 3707 * variation;
  const r = () => (seed = Math.imul(48271, seed) >>> 0) / 4294967296;
  const rand = () => r() + r() + r() - 1.5;
  const data = new Float32Array(count * 12);
  const { sin, cos, sqrt, max, min, pow, abs } = Math;
  for (let i = 0; i < count; i++) {
    const z = r() * 1.39 - 0.39,
      a = 6.283185 * r(),
      rr = sqrt(1 - z * z),
      x = rr * cos(a),
      y = rr * sin(a);
    const w = x * 7 + z,
      v = y * 7 - z * 3;
    const wave =
      sin(w + 1.5 * sin(v) + z * 3) * 0.51 +
      cos(v * 2 + sin(w * 2)) * sin(w * 2.1 + v) * 0.36 +
      0.19 * cos(5 * w + 2 * v + 2 * sin(v * 3));
    const curl =
      cos(1.6 * v + z * 2 + sin(w)) * 0.48 +
      sin(w * 1.8 + cos(v * 1.4) + z * 4) * 0.53 +
      0.22 * cos(w * 3 - v * 3);
    const frizz = 0.5 * sin(v * 4 + w * 2 + sin(w * 3) * 3) + 0.5 * sin(w * 6 - v * 2 + cos(v * 4));
    const u = variation === 1 ? 1.48 : variation === 2 ? 0.68 : variation === 3 ? 1.17 : 1;
    const len =
      (0.196 + 0.039 * wave + 0.026 * frizz + 0.062 * rand() + (r() < 0.06 ? 0.075 * r() : 0)) * u;
    const b =
      0.818 -
      (u - 1) * 0.155 +
      0.017 * wave +
      0.006 * curl +
      (variation === 1 ? 0.024 * sin(3 * a) * rr : 0);
    let tx = 0.55 * wave + 0.29 * frizz + 0.54 * rand() + 0.25 * x + 0.16 * y;
    let ty = -0.65 + 0.5 * curl + 0.25 * frizz + 0.49 * rand();
    if (variation === 1) {
      tx += 0.34 * sin(v * 3);
      ty += 0.32 * cos(w * 3);
    }
    if (variation === 2) {
      tx *= 0.62;
      ty *= 0.45;
    }
    if (variation === 3) {
      tx -= y * 0.58;
      ty += x * 0.58;
    }
    const dot = tx * x + ty * y;
    tx = (tx - x * dot) * len;
    ty = (ty - y * dot) * len;
    const bend = (0.047 + 0.016 * wave) * u;
    const fx = bend * (rand() + 0.8 * curl),
      fy = bend * (rand() + 0.45 * wave);
    const light = min(
      1.3,
      max(
        0,
        0.5 + 0.37 * y - 0.183 * x + 0.18 * z + 0.044 * wave + 0.044 * curl + 0.053 * frizz + 0.15 * rand(),
      ),
    );
    const mark = variation === 2 ? 0.19 * cos(a * 8 + z * 4) * rr : 0;
    data.set([x * b, y * b, z * b, len, tx, ty, fx, fy, light + mark, r(), rand(), r() * 6.283], i * 12);
  }
  return data;
}
function createCoat(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    preserveDrawingBuffer: true,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  if (
    debug &&
    /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  )
    return null;
  const vertex = `#version 300 es
 precision highp float;
 layout(location=0) in vec4 root;
 layout(location=1) in vec4 tilt;
 layout(location=2) in vec4 prop;
 uniform vec4 anim, gesture, drag;
 uniform vec3 palette[4];
 uniform vec2 focus, motion;
 out vec3 hair;
 void main(){
   float t = float(gl_VertexID / 2) / 5.;
   float side=float(gl_VertexID%2)*2.-1.;
   float clock=anim.x, shock=anim.y, gust=anim.z, beat=anim.w;
   vec3 n=root.xyz*1.218;
   vec2 xy=n.xy;
   float d=dot(xy,xy);
   float phase=clock*2.3+xy.y*6.+xy.x*4.+n.z*2.;
   float wa=sin(phase);
   float wb=cos(phase*.77+xy.y*8.);
   vec2 flow=tilt.xy;
   vec2 curl=tilt.zw;
   vec2 straight=n.xy*root.w;
   float prickle=shock*(.72+.45*prop.z+.19*sin(clock*37.+prop.w));
   straight+=xy*(.22*prickle+.045*beat);
   flow*=1.-.8*shock;
   curl*=1.+shock*.6;
   flow+=vec2(wa*.011,wb*.008) + motion * (.51+prop.y*.38);
   float sidewind=gust*(.81+.19*wa);
   flow+=vec2(drag.z,drag.w)*(.32*sidewind);
   flow+=gust*vec2(wb,wa)*(.062+.02*prop.z);
   straight-=xy*.066*gust;
   vec2 gap=xy-gesture.xy;
   float dist2=dot(gap,gap);
   float brush=exp(-4.*dist2)*gesture.z;
   flow=mix(flow,drag.xy*root.w*1.52,brush*.92);
   curl*=1.-brush*.6;
   float poke=gesture.w*exp(-4.2*dist2);
   flow+=gap*poke*.30;
   vec2 tip=straight + flow*.34;
   vec2 bend=flow*.66;
   float curve=t*(1.-t)*3.7;
   vec3 p=root.xyz;
   p.z+=n.z*root.w*t*.89-.085*poke;
   p.xy+=t*tip+t*t*bend+curve*curl;
   vec2 tan=tip+2.*t*bend+3.7*(1.-2.*t)*curl;
   float thick=(.0036+.0023*prop.y)*(.98-.88*t);
   p.xy+=normalize(vec2(tan.y,-tan.x)+.00001)*thick*side;
   p.xy+=focus*max(0.,p.z)*.25;
   gl_Position=vec4(p.xy/1.6,-p.z*.64,1.);
   float light=prop.x-.39+.445*t + .03*wa+.03*wb+.055*beat;
   float edge=pow(max(0.,1.-abs(n.z)),3.);
   light+=edge*.13+.07*prop.z+.14*shock;
   vec3 c=mix(palette[0],palette[1],smoothstep(-.15,.59,light));
   c=mix(c,palette[2],smoothstep(.45,.96,light));
   c=mix(c,palette[3],smoothstep(.89,1.46,light+edge*.21));
   hair=c*(.95+.09*t);
 }`;
  const fragment = `#version 300 es
 precision mediump float;
 in vec3 hair;
 out vec4 color;
 void main(){color=vec4(hair,1.);}
 `;
  const prog = gl.createProgram();
  function shader(src, kind) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
    gl.deleteShader(s);
  }
  shader(vertex, gl.VERTEX_SHADER);
  shader(fragment, gl.FRAGMENT_SHADER);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribDivisor(i, 1);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16);
  }
  const loc = (name) => gl.getUniformLocation(prog, name);
  const [anim, gesture, drag, palette, focus, motion] = [
    'anim',
    'gesture',
    'drag',
    'palette[0]',
    'focus',
    'motion',
  ].map(loc);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  let N = 49000;
  const beds = [];
  let current = -1;
  return function drawCoat(s) {
    if (current !== s.index) {
      current = s.index;
      beds[current] ||= grow(N, current);
      gl.bufferData(gl.ARRAY_BUFFER, beds[current], gl.STATIC_DRAW);
      gl.uniform3fv(palette, s.colors);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(anim, s.t, s.zap, s.wind, s.bounce);
    gl.uniform4f(gesture, s.px, s.py, s.comb, s.press);
    gl.uniform4f(drag, s.dx, s.dy, s.wx, s.wy);
    gl.uniform2f(focus, s.lookX, s.lookY);
    gl.uniform2f(motion, s.mx, s.my);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 12, N);
  };
}
