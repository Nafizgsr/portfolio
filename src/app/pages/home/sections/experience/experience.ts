import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { JOBS } from '../../../../data/portfolio.data';
import { SplitHeadingDirective } from '../../../../directives/split-heading.directive';
import { FrameService } from '../../../../services/frame.service';
import { isDesktop, pinProgress, scrollGate } from '../../../../utils/motion';

@Component({
  imports: [SplitHeadingDirective],
  selector: 'app-experience',
  styleUrl: './experience.scss',
  templateUrl: './experience.html',
})
export class Experience {
  private destroyRef = inject(DestroyRef);
  private frame = inject(FrameService);

  sectionRef = viewChild.required<ElementRef<HTMLElement>>('section');
  trackRef = viewChild.required<ElementRef<HTMLElement>>('track');

  jobs = JOBS;

  activeIndex = signal(0);
  year = signal(JOBS[0].year);
  yearShift = signal('');

  constructor() {
    afterNextRender(() => {
      const changed = scrollGate();
      const stop = this.frame.add(() => {
        if (changed()) this.update();
      });
      this.destroyRef.onDestroy(stop);
    });
  }

  private update() {
    const track = this.trackRef().nativeElement;

    if (!isDesktop()) {
      track.style.transform = '';
      this.watchScrollable(track);
      return;
    }

    const section = this.sectionRef().nativeElement;
    const rect = section.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;

    const progress = pinProgress(section);
    const max = Math.max(0, track.scrollWidth - innerWidth);
    track.style.transform = `translateX(${-progress * max}px)`;

    this.setActive(track, innerWidth * 0.55);

    const shift = `translateX(${-progress * 8}vw)`;
    if (shift !== this.yearShift()) this.yearShift.set(shift);
  }

  private watchScrollable(track: HTMLElement) {
    const rect = track.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;
    this.setActive(track, rect.left + 40);
  }

  private setActive(track: HTMLElement, line: number) {
    let active = 0;

    Array.from(track.children).forEach((child, i) => {
      if (child.getBoundingClientRect().left < line) active = i;
    });

    if (active !== this.activeIndex()) {
      this.activeIndex.set(active);
      this.year.set(this.jobs[active].year);
    }
  }
}
