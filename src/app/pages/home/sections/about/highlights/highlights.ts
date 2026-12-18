import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { HIGHLIGHTS, MARQUEE_ROWS } from '../../../../../data/portfolio.data';
import { FrameService } from '../../../../../services/frame.service';
import { clamp, ease, reducedMotion, scrollGate } from '../../../../../utils/motion';

@Component({
  imports: [],
  selector: 'app-highlights',
  styleUrl: './highlights.scss',
  templateUrl: './highlights.html',
})
export class Highlights {
  private destroyRef = inject(DestroyRef);
  private frame = inject(FrameService);

  rootRef = viewChild.required<ElementRef<HTMLElement>>('root');
  rowRefs = viewChildren<ElementRef<HTMLElement>>('row');

  items = HIGHLIGHTS;
  rows = MARQUEE_ROWS;
  copies = [0, 1, 2];

  counts = signal(HIGHLIGHTS.map(() => 0));

  constructor() {
    afterNextRender(() => {
      const reduceMotion = reducedMotion();

      const changed = scrollGate();

      const stop = this.frame.add(() => {
        if (!changed()) return;
        const root = this.rootRef().nativeElement;
        const rect = root.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > innerHeight) return;

        const progress = reduceMotion
          ? 1
          : clamp((innerHeight - rect.top) / (innerHeight * 0.9), 0, 1);
        const counts = this.items.map((item, i) =>
          Math.round(item.value * ease(clamp((progress - i * 0.08) / 0.6, 0, 1))),
        );
        if (counts.join() !== this.counts().join()) this.counts.set(counts);

        if (reduceMotion) return;

        const travel = innerHeight - rect.top;
        this.rowRefs().forEach((ref, i) => {
          const row = ref.nativeElement;
          const third = row.scrollWidth / 3;
          const x = i % 2 ? -third + ((travel * 0.4) % third) : -((travel * 0.4) % third);
          row.style.transform = `translateX(${x}px)`;
        });
      });

      this.destroyRef.onDestroy(stop);
    });
  }
}
