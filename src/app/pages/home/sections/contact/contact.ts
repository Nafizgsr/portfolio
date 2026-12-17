import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { PROFILE } from '../../../../data/portfolio.data';
import { FrameService } from '../../../../services/frame.service';
import { InViewService } from '../../../../services/in-view.service';
import { PointerService } from '../../../../services/pointer.service';
import { reducedMotion } from '../../../../utils/motion';
import { ParticleField } from '../../../../utils/particle-field';

@Component({
  imports: [],
  selector: 'app-contact',
  styleUrl: './contact.scss',
  templateUrl: './contact.html',
})
export class Contact {
  private destroyRef = inject(DestroyRef);
  private frame = inject(FrameService);
  private pointer = inject(PointerService);
  private inView = inject(InViewService);

  canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  profile = PROFILE;
  year = new Date().getFullYear();
  copyLabel = signal('Copy email');

  constructor() {
    afterNextRender(() => {
      document.fonts.ready.then(() => this.start());
    });
  }

  async copyEmail() {
    try {
      await navigator.clipboard.writeText(this.profile.email);
      this.copyLabel.set('Copied');
    } catch {
      this.copyLabel.set('Select & copy');
    }

    setTimeout(() => this.copyLabel.set('Copy email'), 2000);
  }

  private start() {
    const canvas = this.canvasRef().nativeElement;
    const narrow = innerWidth < 600;
    let visible = false;

    const field = new ParticleField(
      canvas,
      {
        lines: narrow ? ['SAY', 'HELLO.'] : ['SAY HELLO.'],
        color: '#151515',
        step: narrow ? 4 : 5,
      },
      reducedMotion(),
    );

    field.build();
    this.inView.watch(canvas, (value) => (visible = value), this.destroyRef);

    const stop = this.frame.add(() => {
      if (visible) field.draw(this.pointer.x, this.pointer.y);
    });

    this.destroyRef.onDestroy(stop);
  }
}
