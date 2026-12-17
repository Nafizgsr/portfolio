import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { FrameService } from '../../services/frame.service';
import { clamp, isDesktop, reducedMotion } from '../../utils/motion';
import { About } from './sections/about/about';
import { Capabilities } from './sections/capabilities/capabilities';
import { Contact } from './sections/contact/contact';
import { Deploy } from './sections/deploy/deploy';
import { Experience } from './sections/experience/experience';
import { Hero } from './sections/hero/hero';
import { Stack } from './sections/stack/stack';
import { Work } from './sections/work/work';

@Component({
  imports: [Hero, About, Experience, Work, Capabilities, Stack, Deploy, Contact],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {
  private element = inject<ElementRef<HTMLElement>>(ElementRef);
  private destroyRef = inject(DestroyRef);
  private frame = inject(FrameService);

  constructor() {
    afterNextRender(() => {
      if (reducedMotion()) return;

      const sections = Array.from(
        this.element.nativeElement.querySelectorAll<HTMLElement>('main > * > section'),
      );
      const stop = this.frame.add(() => this.stackSheets(sections));

      this.destroyRef.onDestroy(stop);
    });
  }

  private stackSheets(sections: HTMLElement[]) {
    const desktop = isDesktop();

    sections.forEach((section, i) => {
      const next = sections[i + 1];
      if (!next || section.hasAttribute('data-no-stack')) return;

      const pinned = section.querySelector<HTMLElement>(':scope > [data-pin]');
      const target = pinned ?? section;
      const shade = section.querySelector<HTMLElement>(':scope > .sheet__shade');

      if (!desktop || !next.classList.contains('sheet')) {
        target.style.transform = '';
        target.style.filter = '';
        if (shade) shade.style.opacity = '0';
        return;
      }

      const top = next.getBoundingClientRect().top;
      const k = clamp(1 - top / innerHeight, 0, 1);

      if (k <= 0) {
        target.style.transform = '';
        target.style.filter = '';
        if (shade) shade.style.opacity = '0';
        return;
      }

      if (pinned) {
        target.style.transform = `scale(${1 - k * 0.06})`;
        target.style.filter = `brightness(${1 - k * 0.5})`;
      } else {
        target.style.transform = `scale(${1 - k * 0.04})`;
        if (shade) shade.style.opacity = String(k * 0.5);
      }
    });
  }
}
