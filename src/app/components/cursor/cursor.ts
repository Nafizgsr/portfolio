import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FrameService } from '../../services/frame.service';
import { PointerService } from '../../services/pointer.service';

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

  crossRef = viewChild.required<ElementRef<HTMLElement>>('cross');
  coordsRef = viewChild.required<ElementRef<HTMLElement>>('coords');

  big = signal(false);

  constructor() {
    afterNextRender(() => {
      if (matchMedia('(hover: none)').matches) return;

      const cross = this.crossRef().nativeElement;
      const coords = this.coordsRef().nativeElement;
      let lastX = -1;
      let lastY = -1;

      const onOver = (e: PointerEvent) => {
        const target = e.target as HTMLElement;
        this.big.set(!!target.closest('a, button, canvas.stack-graph'));
      };

      document.addEventListener('pointerover', onOver);

      const stop = this.frame.add(() => {
        const { x, y } = this.pointer;
        if (x === lastX && y === lastY) return;

        lastX = x;
        lastY = y;
        cross.style.transform = `translate(${x}px, ${y}px)`;
        coords.textContent = `x ${this.pad(x)} y ${this.pad(y)}`;
      });

      this.destroyRef.onDestroy(() => {
        stop();
        document.removeEventListener('pointerover', onOver);
      });
    });
  }

  private pad(value: number) {
    return String(Math.max(0, Math.round(value))).padStart(4, '0');
  }
}
