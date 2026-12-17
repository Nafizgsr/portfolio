import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { HERO_META, PROFILE } from '../../../../data/portfolio.data';
import { FrameService } from '../../../../services/frame.service';
import { InViewService } from '../../../../services/in-view.service';
import { PointerService } from '../../../../services/pointer.service';
import { clamp, ease, isDesktop, reducedMotion } from '../../../../utils/motion';
import { FieldBox, ParticleField } from '../../../../utils/particle-field';

@Component({
  imports: [],
  selector: 'app-hero',
  styleUrl: './hero.scss',
  templateUrl: './hero.html',
})
export class Hero {
  private destroyRef = inject(DestroyRef);
  private frame = inject(FrameService);
  private pointer = inject(PointerService);
  private inView = inject(InViewService);

  sectionRef = viewChild.required<ElementRef<HTMLElement>>('section');
  canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  eyebrowRef = viewChild.required<ElementRef<HTMLElement>>('eyebrow');
  sheetRef = viewChild.required<ElementRef<HTMLElement>>('sheet');

  profile = PROFILE;
  meta = HERO_META;

  ready = signal(false);
  photoFailed = signal(false);

  constructor() {
    afterNextRender(() => {
      document.fonts.ready.then(() => {
        this.ready.set(true);
        this.start();
      });
    });
  }

  private start() {
    const canvas = this.canvasRef().nativeElement;
    const section = this.sectionRef().nativeElement;
    const sheet = this.sheetRef().nativeElement;
    const reduceMotion = reducedMotion();
    let visible = true;

    const field = new ParticleField(
      canvas,
      {
        lines: ['NAFIZ', 'AHMED'],
        color: '#ECE9E1',
        box: () => this.textBox(),
      },
      reduceMotion,
    );

    field.build();
    this.inView.watch(section, (value) => (visible = value), this.destroyRef);

    const stop = this.frame.add(() => {
      if (!visible) return;

      const desktop = isDesktop() && !reduceMotion;
      const scrolled = desktop ? clamp(-section.getBoundingClientRect().top, 0, Infinity) : 0;
      const progress = clamp(scrolled / 450, 0, 1);

      field.draw(this.pointer.x, this.pointer.y, ease(clamp((progress - 0.04) / 0.8, 0, 1)));
      this.exit(sheet, progress);
    });

    this.destroyRef.onDestroy(stop);
  }

  private exit(sheet: HTMLElement, progress: number) {
    if (!progress) {
      sheet.style.height = '';
      sheet.style.borderRadius = '';
      return;
    }

    const grow = ease(clamp((progress - 0.05) / 0.95, 0, 1));
    const radius = 28 * (1 - grow);

    sheet.style.height = `${30 + grow * 70}%`;
    sheet.style.borderRadius = `${radius}px ${radius}px 0 0`;
  }

  private textBox(): FieldBox | null {
    const canvas = this.canvasRef().nativeElement;
    const pad = clamp(innerWidth * 0.034, 20, 48);

    if (!isDesktop()) {
      return {
        x: pad,
        y: 10,
        width: canvas.clientWidth - pad * 2,
        height: canvas.clientHeight - 20,
      };
    }

    const canvasRect = canvas.getBoundingClientRect();
    const top =
      this.eyebrowRef().nativeElement.getBoundingClientRect().bottom - canvasRect.top + 20;

    return {
      x: pad,
      y: top,
      width: canvas.clientWidth - pad * 2,
      height: canvas.clientHeight - top - 30,
    };
  }
}
