import { MONO, SANS, fitCanvas, randomGlyph } from './motion';

interface Particle {
  targetX: number;
  targetY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  char: string;
  accent: boolean;
  seed: number;
  alpha: number;
  dying: boolean;
}

export interface FieldBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FieldOptions {
  lines: string[];
  color: string;
  align?: 'left' | 'center';
  sizeBy?: () => string[] | null;
  step?: number;
  box?: () => FieldBox | null;
}

export class ParticleField {
  private particles: Particle[] = [];
  private step = 6;
  private width = 0;
  private height = 0;
  private ratio = 1;
  private lines: string[];

  constructor(
    private canvas: HTMLCanvasElement,
    private options: FieldOptions,
    private reduceMotion: boolean,
  ) {
    this.lines = options.lines;
  }

  setLines(lines: string[]) {
    this.lines = lines;
    this.build();
  }

  build() {
    const size = fitCanvas(this.canvas);
    this.width = size.width;
    this.height = size.height;
    this.ratio = size.ratio;

    if (!this.width || !this.height) return;

    const points = this.targets();
    const next: Particle[] = [];

    points.forEach(([x, y], i) => {
      const old = this.particles[i];

      if (old) {
        old.targetX = x;
        old.targetY = y;
        old.dying = false;
        next.push(old);
        return;
      }

      next.push({
        targetX: x,
        targetY: y,
        x: Math.random() * this.width,
        y: Math.random() < 0.5 ? -20 : this.height + 20,
        vx: 0,
        vy: 0,
        char: randomGlyph(),
        accent: Math.random() < 0.06,
        seed: Math.random(),
        alpha: 0,
        dying: false,
      });
    });

    this.particles.slice(points.length).forEach((p) => {
      p.dying = true;
      p.targetX = p.x + (Math.random() - 0.5) * 200;
      p.targetY = p.y + (Math.random() - 0.5) * 200;
      next.push(p);
    });

    this.particles = next;
  }

  draw(mouseX: number, mouseY: number, scatter = 0) {
    const size = fitCanvas(this.canvas);
    if (size.changed || size.width !== this.width || size.height !== this.height) this.build();

    const ctx = this.canvas.getContext('2d')!;
    const { width, height, ratio } = this;
    const rect = this.canvas.getBoundingClientRect();
    const localX = mouseX - rect.left;
    const localY = mouseY - rect.top;
    const radius = Math.max(80, width * 0.09);
    const alive: Particle[] = [];

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.font = `500 ${Math.max(8, this.step * 1.35)}px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const p of this.particles) {
      let targetX = p.targetX;
      let targetY = p.targetY;

      if (scatter > 0) {
        const angle = p.seed * Math.PI * 2;
        targetX += Math.cos(angle) * scatter * width * 0.6 * (0.4 + p.seed);
        targetY +=
          Math.sin(angle) * scatter * height * 0.5 * (0.4 + p.seed) - scatter * height * 0.3;
      }

      p.vx += (targetX - p.x) * 0.05;
      p.vy += (targetY - p.y) * 0.05;

      const dx = p.x - localX;
      const dy = p.y - localY;
      const distance = Math.hypot(dx, dy);

      if (distance < radius && !this.reduceMotion) {
        const force = (1 - distance / radius) * 6;
        const safe = distance || 1;

        p.vx += (dx / safe) * force;
        p.vy += (dy / safe) * force;

        if (Math.random() < 0.02) p.char = randomGlyph();
      }

      p.vx *= 0.8;
      p.vy *= 0.8;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha = p.dying ? p.alpha - 0.05 : Math.min(1, p.alpha + 0.05);

      if (p.dying && p.alpha <= 0) continue;
      alive.push(p);

      const highlight = p.accent || distance < radius * 1.26;

      ctx.globalAlpha = p.alpha * (1 - scatter * 0.9) * (highlight ? 1 : 0.82);
      ctx.fillStyle = highlight ? '#7CF0B2' : this.options.color;
      ctx.fillText(p.char, p.x, p.y);
    }

    this.particles = alive;
    ctx.globalAlpha = 1;

    if (!this.reduceMotion && Math.random() < 0.3) {
      const p = this.particles[Math.floor(Math.random() * this.particles.length)];
      if (p) p.char = randomGlyph();
    }
  }

  private targets() {
    const { width, height } = this;
    const box = this.options.box?.() ?? { x: 0, y: 0, width, height };
    const lines = this.lines;
    const sizing = this.options.sizeBy?.() ?? lines;

    const buffer = document.createElement('canvas');
    buffer.width = width;
    buffer.height = height;

    const ctx = buffer.getContext('2d', { willReadFrequently: true })!;
    ctx.font = `700 100px ${SANS}`;

    const fit = (set: string[]) => {
      const widest = Math.max(...set.map((line) => ctx.measureText(line).width));
      return Math.min((box.width / widest) * 100, box.height / (set.length * 0.86));
    };

    const fontSize = Math.min(fit(sizing), fit(lines));
    const left = this.options.align === 'left';

    ctx.font = `700 ${fontSize}px ${SANS}`;
    ctx.fillStyle = '#fff';
    ctx.textAlign = left ? 'left' : 'center';
    ctx.textBaseline = 'middle';

    lines.forEach((line, i) => {
      const offset = (i - (lines.length - 1) / 2) * fontSize * 0.86;
      ctx.fillText(
        line,
        left ? box.x : box.x + box.width / 2,
        box.y + box.height / 2 + offset + fontSize * 0.04,
      );
    });

    const pixels = ctx.getImageData(0, 0, width, height).data;
    const points: [number, number][] = [];

    this.step = this.options.step ?? Math.max(width < 700 ? 4 : 5, Math.round(fontSize / 21));

    for (let y = 0; y < height; y += this.step) {
      for (let x = 0; x < width; x += this.step) {
        if (pixels[(y * width + x) * 4 + 3] > 130) points.push([x, y]);
      }
    }

    for (let i = points.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [points[i], points[j]] = [points[j], points[i]];
    }

    return points;
  }
}
