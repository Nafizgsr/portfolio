import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
} from '@angular/core';
import { InViewService } from '../services/in-view.service';

@Directive({
  selector: '[appInView]',
})
export class InViewDirective {
  private element = inject<ElementRef<HTMLElement>>(ElementRef);
  private destroyRef = inject(DestroyRef);
  private inView = inject(InViewService);

  threshold = input(0.3);
  appInView = output<void>();

  constructor() {
    afterNextRender(() => {
      const host = this.element.nativeElement;
      this.inView.once(
        host,
        () => {
          host.classList.add('is-visible');
          this.appInView.emit();
        },
        this.threshold(),
        this.destroyRef,
      );
    });
  }
}
