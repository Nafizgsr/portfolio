const INK = '21,21,21';
const MINT = '31,157,92';

export class LensField {
  private width = 0;
  private height = 0;
  private ratio = 1;
  private grid: string[] = [];
  private lensX = 0;
  private lensY = 0;
  private placed = false;
  private fontKey = 0;
  private styles = new Map<string, string>();

  constructor(
    private canvas: HTMLCanvasElement,
    private text: string,
    private reduceMotion: boolean,
  ) {}

  draw(pointerX: number, pointerY: number, time: number) {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;

    this.fit();
    const { width: w, height: h, ratio: d } = this;
    const fontSize = 12;
    const charWidth = fontSize * 0.62;
    const lineHeight = 19;
    const padX = 36;
    const padY = 110;
    const t = this.reduceMotion ? 0 : time;

    if (!this.grid.length) this.layout(Math.floor((w - padX * 2) / charWidth), Math.floor((h - padY - 80) / lineHeight));

    const rect = this.canvas.getBoundingClientRect();
    const px = pointerX - rect.left;
    const py = pointerY - rect.top;
    const inside = px >= 0 && py >= 0 && px <= w && py <= h;
    const tx = inside ? px : w * (0.5 + 0.3 * Math.sin(t / 2600));
    const ty = inside ? py : h * (0.52 + 0.22 * Math.sin(t / 1900));

    if (!this.placed) {
      this.lensX = tx;
      this.lensY = ty;
      this.placed = true;
    }
    this.lensX += (tx - this.lensX) * 0.12;
    this.lensY += (ty - this.lensY) * 0.12;

    const lx = this.lensX;
    const ly = this.lensY;
    const radius = Math.min(130, w * 0.18);
    const zoom = 1.5;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    this.fontKey = 0;

    this.grid.forEach((line, row) => {
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === ' ') continue;

        const x = padX + i * charWidth + charWidth / 2;
        const y = padY + row * lineHeight;
        const dx = x - lx;
        const dy = y - ly;
        const dist = Math.hypot(dx, dy);

        if (dist < radius) {
          const k = 1 + zoom * (1 - dist / radius) ** 2;
          const X = lx + dx * k;
          const Y = ly + dy * k;
          if (Math.hypot(X - lx, Y - ly) > radius * 1.18) continue;

          this.font(ctx, fontSize * (1 + (k - 1) * 0.9));
          ctx.fillStyle = this.style(0.55 + 0.45 * (1 - dist / radius));
          ctx.setTransform(d, 0, 0, d, d * X, d * Y);
        } else {
          this.font(ctx, fontSize);
          ctx.fillStyle = this.style(dist < radius * 1.25 ? 0.06 : 0.26);
          ctx.setTransform(d, 0, 0, d, d * x, d * y);
        }
        ctx.fillText(char, 0, 0);
      }
    });

    const ring = radius * 1.2;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.lineWidth = 1;

    ctx.strokeStyle = this.style(0.35);
    ctx.beginPath();
    ctx.arc(lx, ly, ring, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = this.style(0.7, true);
    ctx.beginPath();
    ctx.arc(lx, ly, ring, -1.2 + t * 0.001, -0.4 + t * 0.001);
    ctx.stroke();

    ctx.strokeStyle = this.style(0.4);
    for (let a = 0; a < 4; a++) {
      const angle = (a * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(lx + Math.cos(angle) * ring, ly + Math.sin(angle) * ring);
      ctx.lineTo(lx + Math.cos(angle) * (ring + 8), ly + Math.sin(angle) * (ring + 8));
      ctx.stroke();
    }
  }

  private fit() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (width === this.width && height === this.height && ratio === this.ratio) return;

    this.width = width;
    this.height = height;
    this.ratio = ratio;
    this.canvas.width = width * ratio;
    this.canvas.height = height * ratio;
    this.grid = [];
  }

  private layout(cols: number, rows: number) {
    const words = this.text.split(' ').filter(Boolean);
    let line = '';
    let i = 0;

    while (this.grid.length < rows && cols > 10) {
      const word = words[i++ % words.length];
      if ((line + word).length > cols) {
        this.grid.push(line);
        line = '';
      }
      line += word + ' ';
    }
  }

  private font(ctx: CanvasRenderingContext2D, size: number) {
    const key = Math.round(size * 2) / 2;
    if (key === this.fontKey) return;
    this.fontKey = key;
    ctx.font = `500 ${key}px 'Geist Mono', monospace`;
  }

  private style(alpha: number, mint = false) {
    const q = Math.round(Math.max(0, Math.min(1, alpha)) * 40);
    const key = (mint ? 'm' : 'i') + q;
    let value = this.styles.get(key);
    if (!value) {
      value = `rgba(${mint ? MINT : INK},${(q / 40).toFixed(3)})`;
      this.styles.set(key, value);
    }
    return value;
  }
}
