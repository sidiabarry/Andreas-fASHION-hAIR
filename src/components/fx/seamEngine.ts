/**
 * Goldnaht: Punktfeld in WebGL2. Jeder Punkt hat Ort und Geschwindigkeit (Bildschirm-Pixel) und wird auf der
 * Grafikkarte weitergerechnet (Transform Feedback, zwei Zustandspuffer im Wechsel). Gezeichnet wird in einem
 * Draw-Call, auf Wunsch mit einem zweiten als Schatten darunter.
 *
 * Kräfte je Bild:
 * - Feder zum Ziel: exakte Lösung der gedämpften Schwingung (Eigenfrequenz 8,5 rad/s ± 15 %, Dämpfungsgrad 0,62),
 *   daher unabhängig von der Bildrate: ein kleines Überschwingen, Ruhe nach etwa 0,9 s.
 * - Zeiger (Stoß nach außen und 45 % quer), Tippen (Ringwelle 520 px/s, 0,5 s), Wirbel unterwegs zwischen zwei
 *   Figuren, Ruhezonen (Punkte werden aus Rechtecken gedrückt und sind dort unsichtbar).
 * Figuren liegen als Formraum-Puffer A (alt) und B (neu) vor; jeder Punkt löst sich mit eigenem Versatz von A.
 * Mischung: vormultipliziertes „über“ – Dichte macht das Gold tiefer statt heller.
 */

const UPDATE_VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 aState;
layout(location=1) in vec4 aSeed;
layout(location=2) in vec4 aA;
layout(location=3) in vec4 aB;
uniform float uDt;
uniform float uT;
uniform float uSw;
uniform float uDir;
uniform vec4 uPA;
uniform vec4 uPB;
uniform vec2 uSway;
uniform float uShift;
uniform vec4 uPtr;
uniform float uPtrR;
uniform vec4 uWave;
uniform vec4 uQ[6];
uniform int uQN;
uniform float uLoose;
uniform float uGather;
uniform vec2 uClip;
out vec4 vState;
out vec4 vLook;
void main() {
  float along = clamp((uDir > 0.0 ? aA.x : -aA.x) * 0.5 + 0.5, 0.0, 1.0);
  bool b = uSw >= aSeed.w * 0.45 + along * 0.25;
  vec4 S = b ? aB : aA;
  vec4 P = b ? uPB : uPA;
  vec2 tgt = P.xy + vec2(S.x * P.z, -S.y * P.w);
  float ph = aSeed.y * 6.2832;
  if (S.w >= 1.0) {
    float t = S.w - 1.0;
    tgt.x += sin(uT * 0.8 + t * 3.0 + ph) * (b ? uSway.y : uSway.x) * t;
  } else if (S.w < 0.0) {
    tgt += vec2(sin(uT * (0.11 + aSeed.x * 0.08) + ph), cos(uT * (0.09 + aSeed.z * 0.07) + ph * 1.7)) * 10.0;
  }
  if (uLoose > 0.0) tgt += vec2(sin(ph * 3.0 + uT * 0.4), cos(ph * 5.0 + uT * 0.33) - 0.5) * 64.0 * uLoose;
  vec2 pos = aState.xy + vec2(0.0, uShift);
  vec2 vel = aState.zw;
  vec2 acc = vec2(0.0);
  vec2 d = pos - uPtr.xy;
  float dl = length(d);
  float sp = min(length(uPtr.zw), 900.0);
  if (dl < uPtrR && sp > 4.0) {
    vec2 n = d / max(dl, 1.0);
    float f = 1.0 - dl / uPtrR;
    vec2 pv = uPtr.zw / max(length(uPtr.zw), 1.0);
    float side = n.x * pv.y - n.y * pv.x < 0.0 ? -1.0 : 1.0;
    acc += (n + vec2(-n.y, n.x) * side * 0.45) * sp * f * f * 9.0;
  }
  if (uWave.w > 0.0) {
    vec2 dw = pos - uWave.xy;
    float r = length(dw);
    float g = (r - 520.0 * uWave.z) / 18.0;
    acc += dw / max(r, 1.0) * 6200.0 * exp(-g * g) * (1.0 - uWave.z * 2.0) * uWave.w;
  }
  vec2 to = tgt - pos;
  float dist = length(to);
  float tr = smoothstep(24.0, 220.0, dist);
  float w0 = 8.5 * (0.85 + aSeed.x * 0.3) * uGather;
  if (tr > 0.0) {
    vec2 u = to / dist;
    float s = sin(pos.x * 0.006 + pos.y * 0.0045 + uT * 0.5 + ph);
    acc += vec2(-u.y, u.x) * s * 0.35 * w0 * w0 * min(dist, 600.0) * tr;
  }
  float qa = smoothstep(uClip.x, uClip.x + 16.0, pos.y) * (1.0 - smoothstep(uClip.y - 16.0, uClip.y, pos.y));
  for (int i = 0; i < 6; i++) {
    if (i >= uQN) break;
    vec4 q = uQ[i];
    vec2 c = (q.xy + q.zw) * 0.5;
    vec2 e = abs(pos - c) - ((q.zw - q.xy) * 0.5 + 12.0);
    float sd = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0);
    qa = min(qa, smoothstep(0.0, 24.0, sd));
    if (sd < 0.0) acc += (e.x > e.y ? vec2(pos.x < c.x ? -1.0 : 1.0, 0.0) : vec2(0.0, pos.y < c.y ? -1.0 : 1.0)) * (12.0 - sd) * 400.0;
  }
  vel += acc * uDt;
  float wd = w0 * 0.78460;
  vec2 x0 = pos - tgt;
  float ex = exp(-0.62 * w0 * uDt);
  float c = cos(wd * uDt);
  float s = sin(wd * uDt);
  vec2 xn = ex * (x0 * c + (vel + 0.62 * w0 * x0) / wd * s);
  vec2 vn = ex * (vel * c - (w0 * w0 * x0 + 0.62 * w0 * vel) / wd * s);
  float vl = length(vn);
  if (vl > 2600.0) vn *= 2600.0 / vl;
  vState = vec4(tgt + xn, vn);
  vLook = vec4(S.z, S.w, qa, tr);
}`;

const UPDATE_FS = `#version 300 es
precision mediump float;
out vec4 o;
void main() { o = vec4(0.0); }`;

const DRAW_VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 aState;
layout(location=1) in vec4 aSeed;
layout(location=4) in vec4 aLook;
uniform vec3 uView;
uniform float uDpr;
uniform float uAlpha;
uniform float uHeat;
uniform float uT;
uniform float uShadow;
uniform float uBlurPx;
out vec4 vCol;
out vec2 vR;
const vec3 DEEP = vec3(0.549, 0.369, 0.024);
const vec3 OLD = vec3(0.725, 0.522, 0.102);
const vec3 LIGHT = vec3(0.839, 0.643, 0.212);
const vec3 CHAMP = vec3(0.914, 0.812, 0.588);
const vec3 COPPER = vec3(0.643, 0.282, 0.110);
const vec3 SHADE = vec3(0.353, 0.239, 0.039);
void main() {
  float w = aLook.y;
  float blur = smoothstep(0.55, 1.0, abs(aLook.x));
  float size = mix(1.6 + aSeed.y, uBlurPx, blur);
  float a = mix(0.55 + 0.35 * aSeed.x, 0.12, blur);
  if (w < 0.0) a = min(a, 0.25);
  if (w >= 1.0) a *= 1.0 - 0.55 * (w - 1.0) * (w - 1.0);
  a *= 1.0 - 0.45 * aLook.w;
  vec3 c = aSeed.z < 0.55 ? DEEP : aSeed.z < 0.85 ? OLD : LIGHT;
  c = mix(c, CHAMP, blur);
  if (uHeat > 0.0) {
    float h = clamp(aState.x / uView.x, 0.0, 1.0);
    c = mix(c, h < 0.5 ? mix(DEEP, COPPER, h * 2.0) : mix(COPPER, CHAMP, h * 2.0 - 1.0), uHeat);
  }
  if (aSeed.x > 0.985) {
    float per = 7.0 + aSeed.y * 6.0;
    float on = step(fract(uT / per + aSeed.z), 0.25 / per);
    c = mix(c, vec3(1.0, 0.957, 0.85), on * 0.85);
    size *= 1.0 + on * 0.4;
  }
  vec2 p = aState.xy;
  if (uShadow > 0.5) {
    p += 1.5;
    c = SHADE;
    a = 0.07 * (1.0 - blur);
  }
  a *= aLook.z * uAlpha;
  float px = size * uDpr;
  gl_PointSize = px + 2.0;
  vR = vec2(px * 0.5, blur);
  vCol = vec4(c, a);
  gl_Position = a < 0.003 ? vec4(2.0, 2.0, 0.0, 1.0) : vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - (p.y - uView.z) / uView.y * 2.0, 0.0, 1.0);
}`;

const DRAW_FS = `#version 300 es
precision mediump float;
in vec4 vCol;
in vec2 vR;
out vec4 o;
void main() {
  float r = length(gl_PointCoord * 2.0 - 1.0) * (vR.x + 1.0);
  float disc = clamp((vR.x + 0.5 - r) / 1.2, 0.0, 1.0);
  float soft = exp(-2.2 * r * r / max(vR.x * vR.x, 1.0));
  float a = mix(disc, soft, vR.y) * vCol.a;
  if (a < 0.002) discard;
  o = vec4(vCol.rgb * a, a);
}`;

/** Startet Übersetzen und Binden, ohne auf das Ergebnis zu warten (das prüft `linked`). */
function program(gl: WebGL2RenderingContext, vs: string, fs: string, varyings?: string[]) {
  const p = gl.createProgram();
  if (!p) throw new Error("program");
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) throw new Error("shader");
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(p, sh);
  }
  if (varyings) gl.transformFeedbackVaryings(p, varyings, gl.INTERLEAVED_ATTRIBS);
  gl.linkProgram(p);
  return p;
}

function linked(gl: WebGL2RenderingContext, p: WebGLProgram) {
  if (gl.getProgramParameter(p, gl.LINK_STATUS)) return;
  const logs = (gl.getAttachedShaders(p) ?? []).map((sh) => gl.getShaderInfoLog(sh)).join(" ");
  throw new Error(`${gl.getProgramInfoLog(p) ?? "link"} ${logs}`);
}

function uniforms(gl: WebGL2RenderingContext, p: WebGLProgram, names: string[]) {
  const out: Record<string, WebGLUniformLocation | null> = {};
  for (const n of names) out[n] = gl.getUniformLocation(p, n);
  return out;
}

/** Werte für ein Bild. Orte in Bildschirm-Pixeln (CSS), Platzierung je Figur: [Mitte x, Mitte y, Maß x, Maß y]. */
export type SeamFrame = {
  dt: number;
  t: number;
  /** Sekunden seit dem letzten Figurwechsel (groß = alle Punkte bei B) */
  sw: number;
  dir: number;
  pa: [number, number, number, number];
  pb: [number, number, number, number];
  sway: [number, number];
  shift: number;
  ptr: [number, number, number, number];
  ptrR: number;
  wave: [number, number, number, number];
  quiet: Float32Array;
  quietN: number;
  loose: number;
  gather: number;
  clip: [number, number];
  alpha: number;
  heat: number;
  blurPx: number;
};

const STRIDE = 32; // vState + vLook

export class SeamEngine {
  private gl: WebGL2RenderingContext;
  private upd: WebGLProgram;
  private drw: WebGLProgram;
  private uu: Record<string, WebGLUniformLocation | null>;
  private ud: Record<string, WebGLUniformLocation | null>;
  private state: WebGLBuffer[];
  private shapes: WebGLBuffer[];
  private updVao: WebGLVertexArrayObject[];
  private drwVao: WebGLVertexArrayObject[];
  private tf: WebGLTransformFeedback;
  private src = 0;
  private slotA = 0;
  private slotB = 1;
  readonly max: number;
  count: number;
  shadow = true;
  private dpr = 1;
  private w = 1;
  private h = 1;
  private top = 0;

  /**
   * Baut das Feld auf. Übersetzt die Shader parallel (KHR_parallel_shader_compile), damit das Einhängen keinen langen
   * Task erzeugt; ohne die Erweiterung wird direkt geprüft. Wirft ohne WebGL2 oder bei Fehlern.
   */
  static async create(canvas: HTMLCanvasElement, max: number) {
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: "high-performance" });
    if (!gl) throw new Error("webgl2");
    const upd = program(gl, UPDATE_VS, UPDATE_FS, ["vState", "vLook"]);
    const drw = program(gl, DRAW_VS, DRAW_FS);
    const ext = gl.getExtension("KHR_parallel_shader_compile");
    if (ext) {
      const done = (p: WebGLProgram) => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR);
      for (let i = 0; i < 400 && !(done(upd) && done(drw)); i++) await new Promise((r) => setTimeout(r, 16));
    }
    linked(gl, upd);
    linked(gl, drw);
    return new SeamEngine(canvas, gl, max, upd, drw);
  }

  private constructor(
    private canvas: HTMLCanvasElement,
    gl: WebGL2RenderingContext,
    max: number,
    upd: WebGLProgram,
    drw: WebGLProgram,
  ) {
    this.gl = gl;
    this.max = max;
    this.count = max;
    this.upd = upd;
    this.drw = drw;
    this.uu = uniforms(gl, this.upd, ["uDt", "uT", "uSw", "uDir", "uPA", "uPB", "uSway", "uShift", "uPtr", "uPtrR", "uWave", "uQ", "uQN", "uLoose", "uGather", "uClip"]);
    this.ud = uniforms(gl, this.drw, ["uView", "uDpr", "uAlpha", "uHeat", "uT", "uShadow", "uBlurPx"]);

    const buf = (data: ArrayBufferView | number, usage: number) => {
      const b = gl.createBuffer();
      if (!b) throw new Error("buffer");
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      if (typeof data === "number") gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      else gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      return b;
    };
    const seeds = new Float32Array(max * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    const seedBuf = buf(seeds, gl.STATIC_DRAW);
    this.state = [buf(max * STRIDE, gl.DYNAMIC_COPY), buf(max * STRIDE, gl.DYNAMIC_COPY)];
    this.shapes = [buf(max * 16, gl.DYNAMIC_DRAW), buf(max * 16, gl.DYNAMIC_DRAW)];

    const attr = (b: WebGLBuffer, loc: number, stride: number, offset: number) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, stride, offset);
    };
    const vao = () => {
      const v = gl.createVertexArray();
      if (!v) throw new Error("vao");
      return v;
    };
    this.updVao = [0, 1].map((i) => {
      const v = vao();
      gl.bindVertexArray(v);
      attr(this.state[i], 0, STRIDE, 0);
      attr(seedBuf, 1, 16, 0);
      attr(this.shapes[0], 2, 16, 0);
      attr(this.shapes[1], 3, 16, 0);
      return v;
    });
    this.drwVao = [0, 1].map((i) => {
      const v = vao();
      gl.bindVertexArray(v);
      attr(this.state[i], 0, STRIDE, 0);
      attr(seedBuf, 1, 16, 0);
      attr(this.state[i], 4, STRIDE, 16);
      return v;
    });
    gl.bindVertexArray(null);
    const tf = gl.createTransformFeedback();
    if (!tf) throw new Error("tf");
    this.tf = tf;
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
  }

  /** Neue Figur in einen Platz laden. */
  load(slot: number, data: Float32Array) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.shapes[slot]);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, this.max * 4));
  }

  /** Welche Plätze A (alt) und B (neu) sind. */
  order(slotA: number, slotB: number) {
    if (slotA === this.slotA && slotB === this.slotB) return;
    this.slotA = slotA;
    this.slotB = slotB;
    const gl = this.gl;
    for (const v of this.updVao) {
      gl.bindVertexArray(v);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.shapes[slotA]);
      gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 16, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.shapes[slotB]);
      gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 16, 0);
    }
    gl.bindVertexArray(null);
  }

  /** Orte neu setzen (Erscheinen): xy je Punkt, Geschwindigkeit 0. */
  seed(xy: Float32Array) {
    const data = new Float32Array(this.max * 8);
    for (let i = 0; i < this.max; i++) {
      data[i * 8] = xy[i * 2];
      data[i * 8 + 1] = xy[i * 2 + 1];
      data[i * 8 + 6] = 0; // unsichtbar bis zum ersten Rechenschritt
    }
    const gl = this.gl;
    for (const b of this.state) {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    }
  }

  resize(cssW: number, cssH: number, top: number, dpr: number) {
    this.w = cssW;
    this.h = cssH;
    this.top = top;
    this.dpr = dpr;
    const bw = Math.max(1, Math.round(cssW * dpr));
    const bh = Math.max(1, Math.round(cssH * dpr));
    if (this.canvas.width !== bw || this.canvas.height !== bh) {
      this.canvas.width = bw;
      this.canvas.height = bh;
    }
    this.gl.viewport(0, 0, bw, bh);
  }

  clear() {
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
  }

  frame(f: SeamFrame) {
    const gl = this.gl;
    const n = this.count;
    const dst = 1 - this.src;
    const u = this.uu;
    // Der Zielpuffer darf nirgends sonst gebunden sein (WebGL verweigert sonst das Schreiben)
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.useProgram(this.upd);
    gl.uniform1f(u.uDt, f.dt);
    gl.uniform1f(u.uT, f.t);
    gl.uniform1f(u.uSw, f.sw);
    gl.uniform1f(u.uDir, f.dir);
    gl.uniform4fv(u.uPA, f.pa);
    gl.uniform4fv(u.uPB, f.pb);
    gl.uniform2fv(u.uSway, f.sway);
    gl.uniform1f(u.uShift, f.shift);
    gl.uniform4fv(u.uPtr, f.ptr);
    gl.uniform1f(u.uPtrR, f.ptrR);
    gl.uniform4fv(u.uWave, f.wave);
    gl.uniform4fv(u.uQ, f.quiet);
    gl.uniform1i(u.uQN, f.quietN);
    gl.uniform1f(u.uLoose, f.loose);
    gl.uniform1f(u.uGather, f.gather);
    gl.uniform2fv(u.uClip, f.clip);
    gl.bindVertexArray(this.updVao[this.src]);
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, this.tf);
    gl.bindBufferRange(gl.TRANSFORM_FEEDBACK_BUFFER, 0, this.state[dst], 0, n * STRIDE);
    gl.enable(gl.RASTERIZER_DISCARD);
    gl.beginTransformFeedback(gl.POINTS);
    gl.drawArrays(gl.POINTS, 0, n);
    gl.endTransformFeedback();
    gl.disable(gl.RASTERIZER_DISCARD);
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
    this.src = dst;

    const d = this.ud;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.drw);
    gl.uniform3f(d.uView, this.w, this.h, this.top);
    gl.uniform1f(d.uDpr, this.dpr);
    gl.uniform1f(d.uAlpha, f.alpha);
    gl.uniform1f(d.uHeat, f.heat);
    gl.uniform1f(d.uT, f.t);
    gl.uniform1f(d.uBlurPx, f.blurPx);
    gl.bindVertexArray(this.drwVao[dst]);
    if (this.shadow) {
      gl.uniform1f(d.uShadow, 1);
      gl.drawArrays(gl.POINTS, 0, n);
    }
    gl.uniform1f(d.uShadow, 0);
    gl.drawArrays(gl.POINTS, 0, n);
    gl.bindVertexArray(null);
  }

  destroy() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
