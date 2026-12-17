import { GLYPHS, MONO, fitCanvas } from '../../../../utils/motion';
import { drawMockup } from './mockup';

export function compileMockup(canvas: HTMLCanvasElement, index: number, reduceMotion: boolean) {
  return new Promise<void>((resolve) => {
    const { width, height, ratio } = fitCanvas(canvas);
    const source = document.createElement('canvas');
    source.width = canvas.width;
    source.height = canvas.height;

    const sourceCtx = source.getContext('2d', { willReadFrequently: true })!;
    sourceCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawMockup(sourceCtx, width, height, index);

    const ctx = canvas.getContext('2d')!;
    const cell = Math.max(9, Math.round(width / 80));
    const cols = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);
    const pixels = sourceCtx.getImageData(0, 0, source.width, source.height).data;
    const cells: { x: number; y: number; value: number; reveal: number }[] = [];

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = Math.min(source.width - 1, Math.floor((x + 0.5) * cell * ratio));
        const py = Math.min(source.height - 1, Math.floor((y + 0.5) * cell * ratio));
        const k = (py * source.width + px) * 4;
        const value = (pixels[k] + pixels[k + 1] + pixels[k + 2]) / 765;
        cells.push({ x, y, value, reveal: Math.random() * 0.7 + (x / cols) * 0.3 });
      }
    }

    const size = cell * ratio;
    const duration = reduceMotion ? 1 : 1600;
    let start: number | null = null;

    const step = (time: number) => {
      start ??= time;
      const k = Math.min(1, (time - start) / duration);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#171a18';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${size * 1.05}px ${MONO}`;
      ctx.textBaseline = 'top';

      for (const c of cells) {
        const x = c.x * size;
        const y = c.y * size;

        if (c.reveal < k * 1.05) {
          ctx.drawImage(source, x, y, size, size, x, y, size, size);
        } else if (c.value > 0.1 || Math.random() < 0.15) {
          ctx.fillStyle =
            c.value > 0.35 ? '#7CF0B2' : `rgba(236, 233, 225, ${0.12 + c.value * 1.4})`;
          ctx.fillText(GLYPHS[Math.floor(Math.random() * GLYPHS.length)], x, y);
        }
      }

      if (k < 1) {
        requestAnimationFrame(step);
      } else {
        ctx.drawImage(source, 0, 0);
        resolve();
      }
    };

    requestAnimationFrame(step);
  });
}
