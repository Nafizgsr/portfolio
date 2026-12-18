import {
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FrameService } from '../../services/frame.service';
import { PointerService } from '../../services/pointer.service';
import { reducedMotion } from '../../utils/motion';

type CursorMode = 'idle' | 'hover' | 'label';

@Component({
  imports: [],
  selector: 'app-cursor',
  styleUrl: './cursor.scss',
  templateUrl: './cursor.html',
})
export class Cursor {
  private destroyRef = inject(DestroyRef);
  private frame = inject(FrameService);
  private pointer = inject(PointerService);
  private zone = inject(NgZone);

  dotRef = viewChild.required<ElementRef<HTMLElement>>('dot');
  ringRef = viewChild.required<ElementRef<HTMLElement>>('ring');

  mode = signal<CursorMode>('idle');
  label = signal('');
  down = signal(false);
  hidden = signal(false);

  constructor() {
    afterNextRender(() => {
      if (matchMedia('(hover: none)').matches) return;

      document.documentElement.classList.add('has-cursor');

      const dot = this.dotRef().nativeElement;
      const ring = this.ringRef().nativeElement;
      const follow = reducedMotion() ? 1 : 0.18;
      let ringX = this.pointer.x;
      let ringY = this.pointer.y;

      const onOver = (e: PointerEvent) => {
        const target = e.target as HTMLElement;
        const labelled = target.closest<HTMLElement>('[data-cursor]');
        const interactive = target.closest('a, button, [role="button"]');
        const typing = target.closest('input, textarea, select');

        this.zone.run(() => {
          this.hidden.set(!!typing);
          if (labelled && (!interactive || labelled.contains(interactive))) {
            this.mode.set('label');
            this.label.set(labelled.dataset['cursor'] ?? '');
          } else if (interactive) {
            this.mode.set('hover');
            this.label.set('');
          } else {
            this.mode.set('idle');
            this.label.set('');
          }
        });
      };

      const onDown = () => this.zone.run(() => this.down.set(true));
      const onUp = () => this.zone.run(() => this.down.set(false));
      const onLeave = () => this.zone.run(() => this.hidden.set(true));
      const onEnter = () => this.zone.run(() => this.hidden.set(false));

      document.addEventListener('pointerover', onOver);
      document.addEventListener('pointerdown', onDown);
      document.addEventListener('pointerup', onUp);
      document.documentElement.addEventListener('pointerleave', onLeave);
      document.documentElement.addEventListener('pointerenter', onEnter);

      let dotX = NaN;
      let dotY = NaN;

      const stop = this.frame.add(() => {
        const { x, y } = this.pointer;
        if (x !== dotX || y !== dotY) {
          dotX = x;
          dotY = y;
          dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        }
        if (Math.abs(x - ringX) < 0.1 && Math.abs(y - ringY) < 0.1) return;
        ringX += (x - ringX) * follow;
        ringY += (y - ringY) * follow;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      });

      this.destroyRef.onDestroy(() => {
        stop();
        document.documentElement.classList.remove('has-cursor');
        document.removeEventListener('pointerover', onOver);
        document.removeEventListener('pointerdown', onDown);
        document.removeEventListener('pointerup', onUp);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        document.documentElement.removeEventListener('pointerenter', onEnter);
      });
    });
  }
}
