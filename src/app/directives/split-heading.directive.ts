import { Directive, ElementRef, afterNextRender, inject } from '@angular/core';
import { InViewService } from '../services/in-view.service';

@Directive({
  selector: '[appSplitHeading]',
  host: { class: 'split-heading' },
})
export class SplitHeadingDirective {
  private element = inject<ElementRef<HTMLElement>>(ElementRef);
  private inView = inject(InViewService);

  constructor() {
    afterNextRender(() => {
      const host = this.element.nativeElement;
      const words = (host.textContent ?? '').trim().split(/\s+/);

      host.textContent = '';

      words.forEach((word, i) => {
        const wrapper = document.createElement('span');
        const inner = document.createElement('span');

        wrapper.className = 'word';
        inner.textContent = word;
        inner.style.setProperty('--delay', `${i * 0.06}s`);

        wrapper.appendChild(inner);
        host.appendChild(wrapper);
        if (i < words.length - 1) host.appendChild(document.createTextNode(' '));
      });

      this.inView.once(host, () => host.classList.add('is-visible'), 0.5);
    });
  }
}
