import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { FrameService } from '../../services/frame.service';
import { clamp, isDesktop, reducedMotion, scrollGate } from '../../utils/motion';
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
      const changed = scrollGate();
      const stop = this.frame.add(() => {
        if (changed()) this.stackSheets(sections);
      });

      this.destroyRef.onDestroy(stop);
    });
  }

  private applied = new WeakMap<HTMLElement, string>();

  private set(element: HTMLElement, transform: string, filter: string) {
    const key = transform + '|' + filter;
    if (this.applied.get(element) === key) return;
    this.applied.set(element, key);
    element.style.transform = transform;
    element.style.filter = filter;
  }

  private setShade(shade: HTMLElement | null, value: number) {
    if (!shade) return;
    const opacity = value.toFixed(3);
    if (shade.style.opacity !== opacity) shade.style.opacity = opacity;
  }

  private stackSheets(sections: HTMLElement[]) {
    const desktop = isDesktop();
    const tops = sections.map((section) => section.getBoundingClientRect().top);

    sections.forEach((section, i) => {
      const next = sections[i + 1];
      if (!next || section.hasAttribute('data-no-stack')) return;

      const pinned = section.querySelector<HTMLElement>(':scope > [data-pin]');
      const target = pinned ?? section;
      const shade = section.querySelector<HTMLElement>(':scope > .sheet__shade');
      const k = desktop && next.classList.contains('sheet') ? clamp(1 - tops[i + 1] / innerHeight, 0, 1) : 0;

      if (k <= 0) {
        this.set(target, '', '');
        this.setShade(shade, 0);
        return;
      }

      if (pinned) {
        this.set(target, `scale(${(1 - k * 0.06).toFixed(4)})`, `brightness(${(1 - k * 0.5).toFixed(3)})`);
      } else {
        this.set(target, `scale(${(1 - k * 0.04).toFixed(4)})`, '');
        this.setShade(shade, k * 0.5);
      }
    });
  }
}
