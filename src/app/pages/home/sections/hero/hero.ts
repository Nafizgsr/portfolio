import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { HERO_CODE_LINES, PROFILE } from '../../../../data/portfolio.data';
import { InViewService } from '../../../../services/in-view.service';

@Component({
  imports: [],
  selector: 'app-hero',
  host: { '[class.covered]': 'covered()' },
  styleUrl: './hero.scss',
  templateUrl: './hero.html',
})
export class Hero {
  private destroyRef = inject(DestroyRef);
  private inView = inject(InViewService);

  sectionRef = viewChild.required<ElementRef<HTMLElement>>('section');

  profile = PROFILE;
  columns = [0, 1, 2].map((k) => {
    const shift = k * 11;
    const lines = [...HERO_CODE_LINES.slice(shift), ...HERO_CODE_LINES.slice(0, shift)];
    return [...lines, ...lines];
  });

  ready = signal(false);
  playing = signal(true);
  photoFailed = signal(false);
  covered = signal(false);

  constructor() {
    afterNextRender(() => {
      document.fonts.ready.then(() => this.ready.set(true));
      this.inView.watch(this.sectionRef().nativeElement, (visible) => this.playing.set(visible), this.destroyRef);

      const section = this.sectionRef().nativeElement;
      const check = () => {
        const covered = scrollY > section.offsetHeight + 40;
        if (covered !== this.covered()) this.covered.set(covered);
      };
      addEventListener('scroll', check, { passive: true });
      addEventListener('resize', check);
      check();
      this.destroyRef.onDestroy(() => {
        removeEventListener('scroll', check);
        removeEventListener('resize', check);
      });
    });
  }
}
