import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { CAPABILITIES, TEXT_WALL } from '../../../../data/portfolio.data';
import { InViewDirective } from '../../../../directives/in-view.directive';
import { SplitHeadingDirective } from '../../../../directives/split-heading.directive';
import { FrameService } from '../../../../services/frame.service';
import { InViewService } from '../../../../services/in-view.service';
import { PointerService } from '../../../../services/pointer.service';
import { MONO, SANS, fitCanvas, reducedMotion } from '../../../../utils/motion';

interface WallRow {
  chars: string[];
  speed: number;
  offset: number;
}

interface Wall {
  charWidth: number;
  rowHeight: number;
  rows: WallRow[];
  cols: number;
  mask: Uint8Array[];
}

@Component({
  imports: [SplitHeadingDirective, InViewDirective],
  selector: 'app-capabilities',
  styleUrl: './capabilities.scss',
  templateUrl: './capabilities.html',
})
export class Capabilities {
  private destroyRef = inject(DestroyRef);
  private frame = inject(FrameService);
  private pointer = inject(PointerService);
  private inView = inject(InViewService);

  canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  capabilities = CAPABILITIES;

  private wall: Wall | null = null;
  private letters = TEXT_WALL.join('');

  constructor() {
    afterNextRender(() => {
      const canvas = this.canvasRef().nativeElement;
      const reduceMotion = reducedMotion();
      let visible = false;

      this.inView.watch(canvas, (value) => (visible = value), this.destroyRef);

      const stop = this.frame.add((time) => {
        if (visible) this.draw(canvas, time, reduceMotion);
      });

      this.destroyRef.onDestroy(stop);
    });
  }

  private build(canvas: HTMLCanvasElement, width: number, height: number): Wall {
    const ctx = canvas.getContext('2d')!;
    ctx.font = `500 12px ${MONO}`;

    const charWidth = ctx.measureText('M').width;
    const rowHeight = 17;
    const rowCount = Math.ceil(height / rowHeight) + 1;
    const cols = Math.ceil(width / charWidth) + 2;

    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    const rows: WallRow[] = [];
    for (let r = 0; r < rowCount; r++) {
      let text = '';
      while (text.length < cols * 3) {
        text +=
          TEXT_WALL[Math.floor(random() * TEXT_WALL.length)] + (random() < 0.5 ? '  ·  ' : '   ');
      }
      rows.push({
        chars: text.split(''),
        speed: (random() * 0.5 + 0.25) * (r % 2 ? 1 : -1),
        offset: random() * text.length * charWidth,
      });
    }

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = width;
    maskCanvas.height = height;
    const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true })!;
    const narrow = width < 700;
    const size = narrow
      ? Math.min(width * 0.6, height * 0.4)
      : Math.min(width * 0.36, height * 0.78);

    maskCtx.fillStyle = '#fff';
    maskCtx.textAlign = 'center';
    maskCtx.textBaseline = 'middle';
    maskCtx.font = `700 ${size}px ${SANS}`;
    maskCtx.fillText('</>', narrow ? width * 0.5 : width * 0.68, height * 0.5);

    const pixels = maskCtx.getImageData(0, 0, width, height).data;
    const mask: Uint8Array[] = [];
    for (let r = 0; r < rowCount; r++) {
      const row = new Uint8Array(cols);
      for (let c = 0; c < cols; c++) {
        const x = Math.min(width - 1, Math.floor(c * charWidth));
        const y = Math.min(height - 1, Math.floor(r * rowHeight + rowHeight / 2));
        row[c] = pixels[(y * width + x) * 4 + 3] > 100 ? 1 : 0;
      }
      mask.push(row);
    }

    return { charWidth, rowHeight, rows, cols, mask };
  }

  private draw(canvas: HTMLCanvasElement, time: number, reduceMotion: boolean) {
    const { width, height, ratio, changed } = fitCanvas(canvas);
    if (!width || !height) return;
    if (changed || !this.wall) this.wall = this.build(canvas, width, height);

    const ctx = canvas.getContext('2d')!;
    const { charWidth, rowHeight, rows, cols, mask } = this.wall;
    const rect = canvas.getBoundingClientRect();
    const pointerX = this.pointer.x - rect.left;
    const pointerY = this.pointer.y - rect.top;
    const loop = rows[0].chars.length * charWidth;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.font = `500 12px ${MONO}`;
    ctx.textBaseline = 'middle';

    rows.forEach((row, r) => {
      if (!reduceMotion) row.offset = (row.offset + row.speed + loop) % loop;

      const y = r * rowHeight + rowHeight / 2;
      const shift = row.offset % charWidth;
      const start = Math.floor(row.offset / charWidth);

      let line = '';
      for (let c = 0; c < cols; c++) line += row.chars[(start + c) % row.chars.length];

      ctx.fillStyle = 'rgba(236, 233, 225, 0.11)';
      ctx.fillText(line, -shift, y);

      for (let c = 0; c < cols; c++) {
        const x = c * charWidth - shift;
        const inMask = mask[r]?.[c];
        const dx = x - pointerX;
        const dy = y - pointerY;
        const nearPointer = dx * dx + dy * dy < 9000;
        if (!inMask && !nearPointer) continue;

        let char = row.chars[(start + c) % row.chars.length];
        const wave = Math.sin(time * 0.003 + c * 0.4 + r * 0.7);

        if ((inMask && wave > 0.6) || nearPointer) {
          char = this.letters[Math.floor(Math.random() * 120)] || '#';
        }
        if (char === ' ') char = '·';

        ctx.fillStyle = nearPointer
          ? '#7CF0B2'
          : `rgba(236, 233, 225, ${0.55 + (0.4 * (wave + 1)) / 2})`;
        ctx.fillText(char, x, y);
      }
    });
  }
}
