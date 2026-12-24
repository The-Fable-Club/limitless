// A small WebGL2 renderer for one job: crisp, screen-space vector lines and flat fills in 3D.

const LINE_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 a0;
layout(location=1) in vec3 a1;
layout(location=2) in vec3 aT;            // t at start, t at end, part index
uniform mat4 uV, uP, uM;
uniform vec4 uPart[10];                   // per-part offset xyz and rotation
uniform vec2 uCen[10];                    // per-part pivot
uniform vec4 uA, uB;
uniform vec2 uRes, uDraw, uFog;
uniform float uW, uCap, uBias, uPersp, uTime, uNear;
uniform int uMode;
out vec2 vQ; out float vLen, vW, vFog;

float wob(float x, float s){ return sin(x*2.1+s)*.5 + sin(x*4.7-s*1.3)*.3 + sin(x*9.1+s*2.1)*.2; }

vec3 shape(vec3 p, int part){
  if(uMode==0){                           // rigid parts
    vec4 o=uPart[part]; vec2 c=uCen[part], d=p.xy-c; float s=sin(o.w), k=cos(o.w);
    return vec3(c+vec2(d.x*k-d.y*s, d.x*s+d.y*k), p.z)+o.xyz;
  }
  if(uMode==1){                           // the woven field from the key art; p.x 0..1, p.y -1..1
    float u=p.x, j=p.y, t=uTime;
    float s=(u-.085+.02*sin(t*.31))*(.89-u+.02*sin(t*.23))*6.;
    s*=1.+.9*smoothstep(.86,1.,u);
    float c=-1.6+.42*sin(u*5.6-.9+t*.22)+.12*u + .13*sin(u*12.+t*.6+j*1.9)*smoothstep(0.,.25,u);
    s+=.16*sin(u*8.+j*2.6+t*.35)*sin(3.1416*u);
    return vec3(mix(uA.x,uA.y,u), c*uA.z+j*s*uA.w, 0.);
  }
  if(uMode==2){                           // the day curve; p.x is hours, p.y is the harmonic
    float y=cos(6.2831853*(p.x-12.25)/24.);
    return vec3((p.x-uA.x)*uA.y+uA.w, y*p.y*uA.z+uB.x + uB.y*sin(p.x*1.3+uTime*.7+p.y*3.)*(1.-p.y*p.y), 0.);
  }
  if(uMode==3){                           // voice waveform; p.x -1..1
    float e=exp(-pow(p.x*1.55,2.))*(.35+.65*abs(sin(p.x*3.4+uTime*.6+uB.x*.05)));
    float y=e*wob(p.x*7.+uB.x*.035, uTime*2.2-uB.x*.12)*uA.y;
    return vec3(p.x*uA.x, y, 0.);
  }
  if(uMode==4){                           // registration grid; uA.x is the head of the wave
    float d=aT.x-uA.x; float w=exp(-d*d*uA.z)*uA.y;
    return vec3(p.xy, p.z+w);
  }
  return p;
}
void main(){
  float s=max(uDraw.x,aT.x), e=min(uDraw.y,aT.y);
  if(e<s || (e==s && aT.y>aT.x)){ gl_Position=vec4(2.,2.,2.,1.); return; }
  float L=max(aT.y-aT.x,1e-6);
  int part=int(aT.z+.5);
  vec3 q0=aT.y>aT.x?mix(a0,a1,(s-aT.x)/L):a0, q1=aT.y>aT.x?mix(a0,a1,(e-aT.x)/L):a1;
  vec3 v0=(uV*uM*vec4(shape(q0,part),1.)).xyz, v1=(uV*uM*vec4(shape(q1,part),1.)).xyz;
  if(v0.z>-uNear && v1.z>-uNear){ gl_Position=vec4(2.,2.,2.,1.); return; }
  if(v0.z>-uNear) v0=mix(v0,v1,(-uNear-v0.z)/(v1.z-v0.z));
  if(v1.z>-uNear) v1=mix(v1,v0,(-uNear-v1.z)/(v0.z-v1.z));
  v0*=1.-uBias; v1*=1.-uBias;
  vec4 c0=uP*vec4(v0,1.), c1=uP*vec4(v1,1.);
  vec3 n0=c0.xyz/c0.w, n1=c1.xyz/c1.w;
  vec2 p0=n0.xy*.5*uRes, p1=n1.xy*.5*uRes, d=p1-p0; float len=length(d);
  d=len>1e-4?d/len:vec2(1.,0.); vec2 n=vec2(-d.y,d.x);
  float ex=float(gl_VertexID&1), sy=float(gl_VertexID>>1)*2.-1.;
  float z=ex<.5?-v0.z:-v1.z;
  float w=uW*mix(1.,clamp(9./z,.45,5.),uPersp), hw=w+1.;
  float cap=uCap>.5?hw:.0;
  vec2 pos=mix(p0,p1,ex)+d*(ex*2.-1.)*cap+n*sy*hw;
  vQ=vec2(ex<.5?-cap:len+cap, sy*hw); vLen=len; vW=w;
  vFog=uFog.y>uFog.x?1.-smoothstep(uFog.x,uFog.y,z):1.;
  gl_Position=vec4(pos/(.5*uRes), ex<.5?n0.z:n1.z, 1.);
}`;

const LINE_FS = `#version 300 es
precision highp float;
in vec2 vQ; in float vLen, vW, vFog;
uniform vec3 uCol, uBg; uniform float uAlpha, uCap;
out vec4 o;
void main(){
  float d=uCap>.5?length(vec2(vQ.x-clamp(vQ.x,0.,vLen),vQ.y)):abs(vQ.y);
  float a=clamp(vW+.5-d,0.,1.)*min(1.,vW*2.)*uAlpha;
  if(a<.004) discard;
  o=vec4(mix(uBg,uCol,vFog)*a,a);
}`;

const FILL_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 a0;
layout(location=1) in vec2 aT;            // t, part index
uniform mat4 uV, uP, uM; uniform vec4 uPart[10]; uniform vec2 uCen[10]; uniform vec2 uDraw; uniform vec4 uA; uniform int uMode;
void main(){
  if(aT.x<uDraw.x||aT.x>uDraw.y){ gl_Position=vec4(2.,2.,2.,1.); return; }
  vec3 p=a0;
  if(uMode==0){ int i=int(aT.y+.5); vec4 o=uPart[i]; vec2 c=uCen[i], d=p.xy-c; float s=sin(o.w), k=cos(o.w);
    p=vec3(c+vec2(d.x*k-d.y*s, d.x*s+d.y*k), p.z)+o.xyz; }
  else if(uMode==4){ float d=aT.x-uA.x; p.z+=exp(-d*d*uA.z)*uA.y; }
  gl_Position=uP*uV*uM*vec4(p,1.);
}`;
const FILL_FS = `#version 300 es
precision highp float; uniform vec3 uCol; uniform float uAlpha; out vec4 o; void main(){ o=vec4(uCol*uAlpha,uAlpha); }`;

export const M4 = {
  id: () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]),
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  // translate * rotZ * rotX * rotY * scale
  trs(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const cx = Math.cos(rx), sX = Math.sin(rx), cy = Math.cos(ry), sY = Math.sin(ry), cz = Math.cos(rz), sZ = Math.sin(rz);
    const m00 = cz * cy - sZ * sX * sY, m01 = -sZ * cx, m02 = cz * sY + sZ * sX * cy;
    const m10 = sZ * cy + cz * sX * sY, m11 = cz * cx, m12 = sZ * sY - cz * sX * cy;
    const m20 = -cx * sY, m21 = sX, m22 = cx * cy;
    return new Float32Array([m00 * sx, m10 * sx, m20 * sx, 0, m01 * sy, m11 * sy, m21 * sy, 0, m02 * sz, m12 * sz, m22 * sz, 0, x, y, z, 1]);
  },
  persp(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); },
  view(px, py, pz, yaw, pitch, roll) { // inverse of a camera transform
    const r = M4.trs(0, 0, 0, pitch, yaw, roll), o = new Float32Array(16);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 4 + j] = r[j * 4 + i];
    o[12] = -(r[0] * px + r[1] * py + r[2] * pz); o[13] = -(r[4] * px + r[5] * py + r[6] * pz); o[14] = -(r[8] * px + r[9] * py + r[10] * pz); o[15] = 1; return o;
  },
  apply(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], m[3] * x + m[7] * y + m[11] * z + m[15]]; },
};

const ID = M4.id(), P0 = new Float32Array(40), C0 = new Float32Array(20), FULL = [0, 1], Z4 = [0, 0, 0, 0], Z2 = [0, 0];

export class GL {
  constructor(canvas) {
    const g = this.g = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' });
    if (!g) throw new Error('webgl2 unavailable');
    this.canvas = canvas; this.dpr = 1; this.r = 1; this.lw = 1; this.bg = [0, 0, 0];
    this.L = this.program(LINE_VS, LINE_FS); this.F = this.program(FILL_VS, FILL_FS);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.disable(g.CULL_FACE); g.depthFunc(g.LEQUAL);
  }
  program(vs, fs) {
    const g = this.g, p = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) {
      const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h);
      if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(h));
      g.attachShader(p, h);
    }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(g.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = g.getUniformLocation(p, a.name); }
    return { p, u };
  }
  // rows of [x0,y0,z0, x1,y1,z1, t0,t1, part]
  lineBatch(rows) {
    const g = this.g, v = g.createVertexArray(), b = g.createBuffer(), d = new Float32Array(rows.flat());
    g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW);
    [[0, 0], [1, 12], [2, 24]].forEach(([l, o]) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 3, g.FLOAT, false, 36, o); g.vertexAttribDivisor(l, 1); });
    g.bindVertexArray(null); return { v, n: rows.length };
  }
  // rows of [x,y,z, t, part], three per triangle
  fillBatch(rows) {
    const g = this.g, v = g.createVertexArray(), b = g.createBuffer();
    g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(rows.flat()), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 20, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 2, g.FLOAT, false, 20, 12);
    g.bindVertexArray(null); return { v, n: rows.length };
  }
  size(w, h, dpr) {
    this.dpr = dpr; this.w = w; this.h = h; const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    this.g.viewport(0, 0, W, H); this.lw = dpr * Math.min(1.7, Math.max(.8, h / 900));
  }
  begin(V, P, near) {
    const g = this.g; g.depthMask(true); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); this.camera(V, P, near); this.depth(false, false);
  }
  camera(V, P, near) {
    // on phones the canvas is taller than the page area above the browser bar: frame the shot in that area, and let it run on underneath
    if (this.r < 1) { P = P.slice(); for (let c = 0; c < 16; c += 4) P[c + 1] = P[c + 1] * this.r + (1 - this.r) * P[c + 3]; }
    const g = this.g; this.V = V; this.P = P;
    for (const q of [this.F, this.L]) { g.useProgram(q.p); g.uniformMatrix4fv(q.u.uV, false, V); g.uniformMatrix4fv(q.u.uP, false, P); }
    g.uniform2f(this.L.u.uRes, this.canvas.width, this.canvas.height); g.uniform1f(this.L.u.uNear, near); this.cur = this.L;
  }
  clearDepth() { this.g.depthMask(true); this.g.clear(this.g.DEPTH_BUFFER_BIT); }
  depth(test, write) { const g = this.g; test ? g.enable(g.DEPTH_TEST) : g.disable(g.DEPTH_TEST); g.depthMask(write); }
  use(q) { if (this.cur !== q) { this.g.useProgram(q.p); this.cur = q; } }
  lines(b, o) {
    const g = this.g, u = this.L.u, a = o.a ?? 1; if (a <= .003) return; this.use(this.L);
    g.uniformMatrix4fv(u.uM, false, o.M || ID); g.uniform4fv(u.uPart, o.P || P0); g.uniform2fv(u.uCen, o.C || C0);
    g.uniform4fv(u.uA, o.A || Z4); g.uniform4fv(u.uB, o.B || Z4); g.uniform2fv(u.uDraw, o.d || FULL); g.uniform2fv(u.uFog, o.fog || Z2);
    g.uniform1f(u.uW, (o.w ?? 1.3) * .5 * this.lw); g.uniform1f(u.uCap, o.cap ?? 1); g.uniform1f(u.uBias, o.bias || 0); g.uniform1f(u.uPersp, o.persp || 0);
    g.uniform1f(u.uTime, o.time || 0); g.uniform1i(u.uMode, o.mode || 0); g.uniform3fv(u.uCol, o.c); g.uniform3fv(u.uBg, this.bg); g.uniform1f(u.uAlpha, a);
    g.bindVertexArray(b.v); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, b.n);
  }
  fill(b, o) {
    const g = this.g, u = this.F.u, a = o.a ?? 1; if (a <= .003) return; this.use(this.F);
    g.uniformMatrix4fv(u.uM, false, o.M || ID); g.uniform4fv(u.uPart, o.P || P0); g.uniform2fv(u.uCen, o.C || C0); g.uniform2fv(u.uDraw, o.d || FULL); g.uniform4fv(u.uA, o.A || Z4); g.uniform1i(u.uMode, o.mode || 0);
    g.uniform3fv(u.uCol, o.c); g.uniform1f(u.uAlpha, a); g.bindVertexArray(b.v); g.drawArrays(g.TRIANGLES, 0, b.n);
  }
  project(x, y, z) { const v = M4.apply(this.V, x, y, z), c = M4.apply(this.P, v[0], v[1], v[2]); return [(c[0] / c[3] * .5 + .5) * this.w, (.5 - c[1] / c[3] * .5) * this.h, -v[2]]; }
}
