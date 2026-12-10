/**
 * WebGL transitions between wallpapers (no dependencies). One full-screen quad,
 * two textures and a progress uniform; the fragment shader decides how the old
 * image becomes the new one:
 *
 *   fundo → the old background liquefies (fbm domain warp) while the new one
 *           grows out of the H in a noisy front with chromatic fringes and a
 *           light rim; the area around the H barely moves.
 *   cor   → same geometry, new color: a radial wave of "ink" flows out of the
 *           H with a thin refracting, glowing front.
 *   sutil → a gentler `fundo` (signature on/off).
 *
 * A change requested mid-transition snapshots the current frame into a
 * framebuffer and morphs from there, so nothing jumps. Frames are drawn only
 * while something animates.
 */

export type MorphMode = "fundo" | "cor" | "sutil";

interface TextureEntry {
  texture: WebGLTexture;
  width: number;
  height: number;
}

interface Snapshot {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
}

type Source =
  | { kind: "image"; entry: TextureEntry; url: string }
  | { kind: "snapshot"; snapshot: Snapshot };

const DURATION: Record<MorphMode, number> = { fundo: 1500, cor: 950, sutil: 900 };
const MODE_ID: Record<MorphMode, number> = { fundo: 0, cor: 1, sutil: 2 };
const MAX_TEXTURES = 10;
const MAX_DPR = 2;

const VERTEX = /* glsl */ `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform vec2 uFromScale;
uniform vec2 uToScale;
uniform float uFromFlip;
uniform float uProgress;
uniform float uMode;
uniform vec2 uFocus;
uniform float uAspect;
uniform float uSeed;

// --- noise -------------------------------------------------------------
vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash2(i), f), dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
        dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y) * 0.5 + 0.5;
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return v;
}

// --- sampling ----------------------------------------------------------
vec3 sampleFrom(vec2 uv) {
  vec2 t = clamp((uv - 0.5) * uFromScale + 0.5, 0.0, 1.0);
  if (uFromFlip > 0.5) t.y = 1.0 - t.y;
  return texture2D(uFrom, t).rgb;
}
vec3 sampleTo(vec2 uv) {
  vec2 t = clamp((uv - 0.5) * uToScale + 0.5, 0.0, 1.0);
  return texture2D(uTo, t).rgb;
}

void main() {
  // Image coordinates, y down (textures are uploaded top row first).
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  float p = uProgress;

  if (p >= 1.0) { gl_FragColor = vec4(sampleTo(uv), 1.0); return; }
  if (p <= 0.0) { gl_FragColor = vec4(sampleFrom(uv), 1.0); return; }

  // Aspect-correct position relative to the H.
  vec2 rel = vec2((uv.x - uFocus.x) * uAspect, uv.y - uFocus.y);
  float dist = length(rel);
  vec2 dir = rel / max(dist, 1e-4);
  vec2 far = vec2(max(uFocus.x, 1.0 - uFocus.x) * uAspect, max(uFocus.y, 1.0 - uFocus.y));
  float reach = length(far);

  vec3 color;

  if (uMode > 0.5 && uMode < 1.5) {
    // ---- cor: ink wave ------------------------------------------------
    float n = fbm(rel * 3.2 + uSeed);
    float d = dist + (n - 0.5) * 0.28;
    float front = mix(-0.15, reach + 0.25, p);
    float m = 1.0 - smoothstep(front - 0.05, front + 0.05, d);
    float band = exp(-pow((d - front) / 0.07, 2.0));
    vec2 ripple = dir * band * 0.018;
    vec3 a = sampleFrom(uv + ripple);
    vec3 b = sampleTo(uv - ripple * 0.6);
    color = mix(a, b, m);
    // Glowing front tinted by the incoming color.
    color += band * (b * 0.9 + vec3(0.12)) * 0.85;
  } else {
    // ---- fundo / sutil: liquid transformation ---------------------------
    float amp = uMode > 1.5 ? 0.45 : 1.0;
    float n = fbm(rel * 2.4 + uSeed);
    float d = dist + (n - 0.5) * 0.42 * amp;
    // Starts just outside the H (identical in both images), so the change
    // shows from the first frames.
    float front = mix(0.1, reach + 0.26, p);
    float m = 1.0 - smoothstep(front - 0.09, front + 0.09, d);
    // Wide band drives the distortion; the thin one is the light rim.
    float band = exp(-pow((d - front) / 0.22, 2.0));
    float rim = exp(-pow((d - front) / 0.05, 2.0));

    // Flow field: two decorrelated fbm lookups drift with progress.
    vec2 q = rel * 2.6 + uSeed;
    vec2 flow = vec2(fbm(q + vec2(p * 1.7, 0.0) + 3.7), fbm(q + vec2(0.0, p * 1.7) + 9.1)) - 0.5;
    float swirl = sin(p * 3.14159);
    float protect = smoothstep(0.12, 0.34, dist);
    vec2 disp = (flow * 1.1 + dir * 0.45) * (band * 0.11 + swirl * 0.035) * protect * amp;

    // The old world is pushed outward and churned, the new one settles in.
    vec2 uvA = uv + disp * (0.6 + p * 1.4);
    vec2 uvB = uv - disp * (1.0 - p) * 1.6;
    vec3 a = sampleFrom(uvA);
    vec2 ca = dir * band * 0.014 * protect * amp;
    vec3 b = vec3(sampleTo(uvB + ca).r, sampleTo(uvB).g, sampleTo(uvB - ca).b);
    color = mix(a, b, m);

    // A thin rim of the incoming light riding the front.
    color += rim * protect * (0.06 + 0.85 * b) * amp;
    color *= 1.0 + swirl * 0.05 * amp;
  }

  gl_FragColor = vec4(color, 1.0);
}
`;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
/** Bursts out of the H at once, then settles slowly (a ripple). */
const easeOutRipple = (t: number) => 1 - Math.pow(1 - t, 2.2);

export interface ShowOptions {
  mode?: MorphMode | "instant";
  /** H position in 0–1 image coordinates (y down). */
  focus?: readonly [number, number];
}

export class MorphRenderer {
  private readonly gl: WebGLRenderingContext | WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly uniforms: Record<string, WebGLUniformLocation | null> = {};
  private readonly textures = new Map<string, TextureEntry>();
  private readonly loading = new Map<string, Promise<TextureEntry>>();
  private readonly snapshots: [Snapshot | null, Snapshot | null] = [null, null];
  private snapshotIndex = 0;

  private from: Source | null = null;
  private to: Source | null = null;
  private mode: MorphMode = "fundo";
  private focus: readonly [number, number] = [0.5, 0.5];
  private seed = 0;
  private start = 0;
  private duration = 0;
  private progress = 1;
  private frame = 0;
  private request = 0;
  private destroyed = false;
  private lost = false;

  /** Called when a transition starts and ends (for loading UI). */
  onStateChange?: (state: { animating: boolean }) => void;
  /** Called once the first image is on screen. */
  onReady?: () => void;
  /** Called when WebGL stops working (context lost); fall back to images. */
  onError?: () => void;

  static isSupported(): boolean {
    try {
      const canvas = document.createElement("canvas");
      return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
    } catch {
      return false;
    }
  }

  constructor(private readonly canvas: HTMLCanvasElement) {
    const attributes: WebGLContextAttributes = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
      powerPreference: "high-performance",
    };
    const gl =
      (canvas.getContext("webgl2", attributes) as WebGL2RenderingContext | null) ??
      (canvas.getContext("webgl", attributes) as WebGLRenderingContext | null);
    if (!gl) throw new Error("WebGL indisponível");
    this.gl = gl;
    this.program = this.createProgram();
    this.setupQuad();
    for (const name of [
      "uFrom", "uTo", "uFromScale", "uToScale", "uFromFlip", "uProgress",
      "uMode", "uFocus", "uAspect", "uSeed",
    ]) {
      this.uniforms[name] = gl.getUniformLocation(this.program, name);
    }
    gl.useProgram(this.program);
    gl.uniform1i(this.uniforms.uFrom, 0);
    gl.uniform1i(this.uniforms.uTo, 1);

    canvas.addEventListener("webglcontextlost", this.handleContextLost);
  }

  /** Match the canvas buffer to its CSS size (call from a ResizeObserver). */
  resize(cssWidth: number, cssHeight: number) {
    if (this.destroyed || this.lost) return;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    const width = Math.max(1, Math.round(cssWidth * dpr));
    const height = Math.max(1, Math.round(cssHeight * dpr));
    if (this.canvas.width === width && this.canvas.height === height) return;
    this.canvas.width = width;
    this.canvas.height = height;
    this.draw();
  }

  /** Warm the HTTP cache for images likely to be shown next. */
  prefetch(urls: readonly string[]) {
    for (const url of urls) {
      if (this.textures.has(url) || this.loading.has(url)) continue;
      void fetch(url, { priority: "low" } as RequestInit).catch(() => undefined);
    }
  }

  /**
   * Decode `url` into a texture ahead of time (an option under the pointer or
   * keyboard focus), so choosing it starts the transition at once.
   */
  warm(url: string) {
    if (this.destroyed || this.lost) return;
    void this.loadTexture(url).catch(() => undefined);
  }

  /** Transition to the image at `url`. Resolves when the transition starts. */
  async show(url: string, { mode = "fundo", focus }: ShowOptions = {}): Promise<void> {
    const request = ++this.request;
    const entry = await this.loadTexture(url);
    // A newer request arrived while this one was loading: it wins.
    if (request !== this.request || this.destroyed || this.lost) return;
    // Already showing (or heading to) this image.
    if (this.to?.kind === "image" && this.to.url === url) return;

    if (focus) this.focus = focus;
    const next: Source = { kind: "image", entry, url };

    if (mode === "instant" || !this.to) {
      this.from = next;
      this.to = next;
      this.progress = 1;
      this.draw();
      this.onReady?.();
      return;
    }

    // Mid-transition: freeze what is on screen and morph from it.
    this.from = this.progress < 1 ? this.snapshot() : this.to;
    this.to = next;
    this.mode = mode;
    this.seed = Math.random() * 100;
    this.duration = DURATION[mode];
    this.start = performance.now();
    this.progress = 0;
    this.onStateChange?.({ animating: true });
    this.loop();
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.frame);
    this.canvas.removeEventListener("webglcontextlost", this.handleContextLost);
    const gl = this.gl;
    if (!this.lost) {
      for (const entry of this.textures.values()) gl.deleteTexture(entry.texture);
      for (const snapshot of this.snapshots) {
        if (!snapshot) continue;
        gl.deleteTexture(snapshot.texture);
        gl.deleteFramebuffer(snapshot.framebuffer);
      }
      gl.deleteProgram(this.program);
    }
    this.textures.clear();
    // Free the context right away instead of waiting for GC (browsers cap
    // live contexts per page).
    (gl.getExtension("WEBGL_lose_context") as WEBGL_lose_context | null)?.loseContext();
  }

  // ------------------------------------------------------------------ //

  private handleContextLost = (event: Event) => {
    event.preventDefault();
    this.lost = true;
    cancelAnimationFrame(this.frame);
    if (!this.destroyed) this.onError?.();
  };

  private loop = () => {
    cancelAnimationFrame(this.frame);
    const tick = (now: number) => {
      if (this.destroyed || this.lost) return;
      const t = Math.min(1, (now - this.start) / this.duration);
      this.progress = this.mode === "cor" ? easeOutCubic(t) : easeOutRipple(t);
      if (t >= 1) this.progress = 1;
      this.draw();
      if (t < 1) {
        this.frame = requestAnimationFrame(tick);
      } else {
        this.from = this.to;
        this.onStateChange?.({ animating: false });
      }
    };
    this.frame = requestAnimationFrame(tick);
  };

  private draw(target: Snapshot | null = null) {
    if (!this.from || !this.to || this.destroyed || this.lost) return;
    const gl = this.gl;
    const width = target ? target.width : this.canvas.width;
    const height = target ? target.height : this.canvas.height;

    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.framebuffer : null);
    gl.viewport(0, 0, width, height);
    gl.useProgram(this.program);

    const aspect = width / height;
    this.bindSource(this.from, 0, aspect, "uFromScale", "uFromFlip");
    this.bindSource(this.to, 1, aspect, "uToScale", null);

    gl.uniform1f(this.uniforms.uProgress, this.progress);
    gl.uniform1f(this.uniforms.uMode, MODE_ID[this.mode]);
    gl.uniform2f(this.uniforms.uFocus, this.focus[0], this.focus[1]);
    gl.uniform1f(this.uniforms.uAspect, aspect);
    gl.uniform1f(this.uniforms.uSeed, this.seed);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    if (target) gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private bindSource(
    source: Source,
    unit: number,
    aspect: number,
    scaleUniform: string,
    flipUniform: string | null,
  ) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    if (source.kind === "image") {
      gl.bindTexture(gl.TEXTURE_2D, source.entry.texture);
      // "cover": crop the image to the canvas' aspect ratio.
      const imageAspect = source.entry.width / source.entry.height;
      const scale = imageAspect > aspect ? [aspect / imageAspect, 1] : [1, imageAspect / aspect];
      gl.uniform2f(this.uniforms[scaleUniform], scale[0], scale[1]);
      if (flipUniform) gl.uniform1f(this.uniforms[flipUniform], 0);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, source.snapshot.texture);
      gl.uniform2f(this.uniforms[scaleUniform], 1, 1);
      // Framebuffers store rows bottom-up, images top-down.
      if (flipUniform) gl.uniform1f(this.uniforms[flipUniform], 1);
    }
  }

  /** Renders the current frame into a framebuffer texture (ping-pong pair). */
  private snapshot(): Source {
    const gl = this.gl;
    // Never write into the texture the current frame reads from.
    let index = this.snapshotIndex;
    if (this.from?.kind === "snapshot" && this.from.snapshot === this.snapshots[index]) {
      index = 1 - index;
    }
    this.snapshotIndex = 1 - index;

    const width = this.canvas.width;
    const height = this.canvas.height;
    let snapshot = this.snapshots[index];
    if (!snapshot || snapshot.width !== width || snapshot.height !== height) {
      if (snapshot) {
        gl.deleteTexture(snapshot.texture);
        gl.deleteFramebuffer(snapshot.framebuffer);
      }
      const texture = this.createTexture();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const framebuffer = gl.createFramebuffer();
      if (!framebuffer) throw new Error("Framebuffer indisponível");
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      snapshot = { texture, framebuffer, width, height };
      this.snapshots[index] = snapshot;
    }

    this.draw(snapshot);
    return { kind: "snapshot", snapshot };
  }

  private loadTexture(url: string): Promise<TextureEntry> {
    const cached = this.textures.get(url);
    if (cached) {
      // Refresh its place in the LRU order.
      this.textures.delete(url);
      this.textures.set(url, cached);
      return Promise.resolve(cached);
    }
    const pending = this.loading.get(url);
    if (pending) return pending;

    const promise = (async () => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Falha ao carregar ${url}`);
      const bitmap = await createImageBitmap(await response.blob(), {
        premultiplyAlpha: "none",
        colorSpaceConversion: "none",
      });
      const gl = this.gl;
      const texture = this.createTexture();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
      const entry = { texture, width: bitmap.width, height: bitmap.height };
      bitmap.close();
      this.textures.set(url, entry);
      this.evict();
      return entry;
    })().finally(() => this.loading.delete(url));

    this.loading.set(url, promise);
    return promise;
  }

  /** Drop the least recently used textures that are not on screen. */
  private evict() {
    const inUse = new Set<string>();
    for (const source of [this.from, this.to]) {
      if (source?.kind === "image") inUse.add(source.url);
    }
    for (const [url, entry] of this.textures) {
      if (this.textures.size <= MAX_TEXTURES) break;
      if (inUse.has(url)) continue;
      this.gl.deleteTexture(entry.texture);
      this.textures.delete(url);
    }
  }

  private createTexture(): WebGLTexture {
    const gl = this.gl;
    const texture = gl.createTexture();
    if (!texture) throw new Error("Textura indisponível");
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  private createProgram(): WebGLProgram {
    const gl = this.gl;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("Shader indisponível");
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(`Shader: ${log}`);
      }
      return shader;
    };
    const program = gl.createProgram();
    if (!program) throw new Error("Programa WebGL indisponível");
    const vertex = compile(gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.bindAttribLocation(program, 0, "aPosition");
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`Programa: ${gl.getProgramInfoLog(program)}`);
    }
    return program;
  }

  private setupQuad() {
    const gl = this.gl;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
}
