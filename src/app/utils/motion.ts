export const GLYPHS = '{}[]<>/;=+*01#$';
export const MONO = "'Geist Mono', ui-monospace, monospace";
export const SANS = 'Geist, system-ui, sans-serif';

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function ease(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function randomGlyph() {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
}

export function reducedMotion() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isDesktop() {
  return innerWidth > 900;
}

export function pinProgress(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  const scrollable = element.offsetHeight - innerHeight;
  return scrollable > 0 ? clamp(-rect.top / scrollable, 0, 1) : 0;
}

export function viewProgress(element: HTMLElement, start = 0.85, end = 0.35) {
  const rect = element.getBoundingClientRect();
  const height = innerHeight;
  return clamp(
    (height * start - rect.top) / (height * start - height * end + rect.height * 0.5),
    0,
    1,
  );
}

export interface CanvasSize {
  width: number;
  height: number;
  ratio: number;
  changed: boolean;
}

export function fitCanvas(canvas: HTMLCanvasElement): CanvasSize {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const changed =
    canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio);

  if (changed) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }

  return { width, height, ratio, changed };
}

export function dhakaTime() {
  return new Date().toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Dhaka',
  });
}

export function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export function scrollGate() {
  let y = NaN;
  let w = NaN;
  let h = NaN;

  return () => {
    if (scrollY === y && innerWidth === w && innerHeight === h) return false;
    y = scrollY;
    w = innerWidth;
    h = innerHeight;
    return true;
  };
}
