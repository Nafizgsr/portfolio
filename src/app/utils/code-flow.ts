const STREAM: [number, number, number] = [236 / 255, 233 / 255, 225 / 255];
const NAME: [number, number, number] = [242 / 255, 196 / 255, 109 / 255];
const FONT_SIZE = 10.5;
const STRIDE = 7;
const STEPS = 26;

const VERTEX = `#version 300 es
in vec2 a_corner;
in vec2 a_pos;
in vec2 a_dir;
in float a_alpha;
in float a_glyph;
in float a_named;
uniform vec2 u_res;
uniform vec2 u_cell;
uniform float u_glyphs;
out vec2 v_uv;
out float v_alpha;
out float v_named;
void main() {
  vec2 c = a_corner * u_cell;
  vec2 p = a_pos + vec2(c.x * a_dir.x - c.y * a_dir.y, c.x * a_dir.y + c.y * a_dir.x);
  vec2 clip = p / u_res * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = vec2((a_glyph + a_corner.x + 0.5) / u_glyphs, a_corner.y + 0.5);
  v_alpha = a_alpha;
  v_named = a_named;
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
uniform sampler2D u_tex;
uniform vec3 u_stream;
uniform vec3 u_name;
in vec2 v_uv;
in float v_alpha;
in float v_named;
out vec4 color;
void main() {
  float a = texture(u_tex, v_uv).a * v_alpha;
  color = vec4(mix(u_stream, u_name, v_named) * a, a);
}`;

interface Seed {
  x: number;
  y: number;
  offset: number;
}

export class CodeFlow {
  private gl: WebGL2RenderingContext | null;
  private program: WebGLProgram | null = null;
  private instanceBuffer: WebGLBuffer | null = null;
  private texture: WebGLTexture | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private data = new Float32Array(0);

  private width = 0;
  private height = 0;
  private ratio = 1;
  private mask: Uint8Array | null = null;
  private seeds: Seed[] = [];
  private glyphIndex = new Map<string, number>();
  private cellW = 0;
  private cellH = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private code: string,
    private reduceMotion: boolean,
  ) {
    this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (this.gl) this.setup(this.gl);
  }

  draw(pointerX: number, pointerY: number, time: number) {
    const gl = this.gl;
    if (!gl || !this.program) return;

    this.fit(gl);
    if (!this.mask) return;

    const { width: w, height: h } = this;
    const t = this.reduceMotion ? 0 : time;
    const rect = this.canvas.getBoundingClientRect();
    const px = pointerX - rect.left;
    const py = pointerY - rect.top;
    const inside = px >= 0 && py >= 0 && px <= w && py <= h;

    const T = t * 0.00005;
    const step = 6.6;
    const length = this.code.length;
    const shift = t * 0.012;
    const shiftChars = Math.floor(shift / step);
    const frac = shift % step;
    const data = this.data;
    let n = 0;

    for (const seed of this.seeds) {
      let x = seed.x;
      let y = seed.y;

      for (let k = 0; k < STEPS; k++) {
        const a = this.angle(x, y, T) * 0.55;
        let dx = Math.cos(a);
        let dy = Math.sin(a);

        if (inside) {
          const ex = x - px;
          const ey = y - py;
          const dist = Math.hypot(ex, ey);
          if (dist < 110 && dist > 0) {
            const force = (1 - dist / 110) * 1.6;
            dx += (-ey / dist) * force;
            dy += (ex / dist) * force;
            const len = Math.hypot(dx, dy);
            dx /= len;
            dy /= len;
          }
        }

        x += dx * step;
        y += dy * step;
        if (x < -10 || y < -10 || x > w + 10 || y > h + 10) break;

        const glyph = this.glyphIndex.get(this.code[(((seed.offset + k - shiftChars) % length) + length) % length]);
        if (glyph === undefined) continue;

        const fade = Math.sin((Math.PI * (k + 0.5)) / STEPS);
        const named = this.inName(x, y);
        const o = n * STRIDE;
        data[o] = x - dx * frac;
        data[o + 1] = y - dy * frac;
        data[o + 2] = dx;
        data[o + 3] = dy;
        data[o + 4] = named ? 0.6 + 0.4 * fade : 0.07 + 0.2 * fade;
        data[o + 5] = glyph;
        data[o + 6] = named ? 1 : 0;
        n++;
      }
    }

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!n) return;

    gl.useProgram(this.program);
    gl.uniform2f(this.uniforms['u_res'], w, h);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * STRIDE);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  }

  private setup(gl: WebGL2RenderingContext) {
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };

    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    this.program = program;

    ['u_res', 'u_cell', 'u_glyphs', 'u_tex', 'u_stream', 'u_name'].forEach(
      (name) => (this.uniforms[name] = gl.getUniformLocation(program, name)),
    );

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]),
      gl.STATIC_DRAW,
    );
    const corner = gl.getAttribLocation(program, 'a_corner');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    this.instanceBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer);
    const bytes = STRIDE * 4;
    const attributes: [string, number, number][] = [
      ['a_pos', 2, 0],
      ['a_dir', 2, 2],
      ['a_alpha', 1, 4],
      ['a_glyph', 1, 5],
      ['a_named', 1, 6],
    ];
    attributes.forEach(([name, size, offset]) => {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, bytes, offset * 4);
      gl.vertexAttribDivisor(location, 1);
    });

    gl.useProgram(program);
    gl.uniform1i(this.uniforms['u_tex'], 0);
    gl.uniform3fv(this.uniforms['u_stream'], STREAM);
    gl.uniform3fv(this.uniforms['u_name'], NAME);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  private angle(x: number, y: number, T: number) {
    return (
      (Math.sin(x * 0.004 + T * 3) + Math.cos(y * 0.005 - T * 2) + Math.sin((x + y) * 0.002 + T)) *
      1.4
    );
  }

  private inName(x: number, y: number) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return false;
    return this.mask![(y | 0) * this.width + (x | 0)] === 1;
  }

  private fit(gl: WebGL2RenderingContext) {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (width === this.width && height === this.height && ratio === this.ratio && this.mask) return;

    this.width = width;
    this.height = height;
    this.ratio = ratio;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    if (!width || !height) return;

    this.buildAtlas(gl);
    this.buildMask();
    this.buildSeeds();

    this.data = new Float32Array(this.seeds.length * STEPS * STRIDE);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
  }

  private buildAtlas(gl: WebGL2RenderingContext) {
    const chars = [...new Set(this.code.replace(/ /g, ''))];
    const scale = this.ratio * 2;
    this.cellW = Math.ceil(FONT_SIZE * 0.8);
    this.cellH = Math.ceil(FONT_SIZE * 1.5);

    const atlas = document.createElement('canvas');
    atlas.width = chars.length * this.cellW * scale;
    atlas.height = this.cellH * scale;
    const ctx = atlas.getContext('2d')!;
    ctx.scale(scale, scale);
    ctx.font = `500 ${FONT_SIZE}px 'Geist Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';

    this.glyphIndex.clear();
    chars.forEach((char, i) => {
      this.glyphIndex.set(char, i);
      ctx.fillText(char, i * this.cellW + this.cellW / 2, this.cellH / 2);
    });

    if (this.texture) gl.deleteTexture(this.texture);
    this.texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.useProgram(this.program);
    gl.uniform2f(this.uniforms['u_cell'], this.cellW, this.cellH);
    gl.uniform1f(this.uniforms['u_glyphs'], chars.length);
  }

  private buildMask() {
    const { width: w, height: h } = this;
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const ctx = off.getContext('2d', { willReadFrequently: true })!;
    const lines = ['NAFIZ', 'AHMED'];
    const box = { x: w * 0.08, y: h * 0.22, w: w * 0.84, h: h * 0.52 };

    ctx.font = '700 100px Geist, sans-serif';
    const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
    const size = Math.min((box.w / widest) * 100, box.h / (lines.length * 0.88));

    ctx.font = `700 ${size}px Geist, sans-serif`;
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, i) =>
      ctx.fillText(
        line,
        box.x + box.w / 2,
        box.y + box.h / 2 + (i - (lines.length - 1) / 2) * size * 0.88,
      ),
    );

    const data = ctx.getImageData(0, 0, w, h).data;
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3] > 120 ? 1 : 0;
    this.mask = mask;
  }

  private buildSeeds() {
    const gx = 26;
    const gy = 22;
    this.seeds = [];

    for (let y = gy / 2; y < this.height; y += gy) {
      for (let x = gx / 2 - 60; x < this.width; x += gx) {
        this.seeds.push({
          x: x + (this.hash(x, y) - 0.5) * gx,
          y: y + (this.hash(y, x) - 0.5) * gy,
          offset: Math.floor(this.hash(x * 3, y) * this.code.length),
        });
      }
    }
  }

  private hash(a: number, b: number) {
    const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
    return s - Math.floor(s);
  }
}
