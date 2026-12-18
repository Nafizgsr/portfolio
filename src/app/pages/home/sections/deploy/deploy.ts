import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { OFFER_FIELDS, PROFILE } from '../../../../data/portfolio.data';
import { FrameService } from '../../../../services/frame.service';
import { InViewService } from '../../../../services/in-view.service';
import { clamp, ease, pinProgress, reducedMotion } from '../../../../utils/motion';

@Component({
  selector: 'app-deploy',
  styleUrl: './deploy.scss',
  templateUrl: './deploy.html',
})
export class Deploy {
  private destroyRef = inject(DestroyRef);
  private frame = inject(FrameService);
  private inView = inject(InViewService);

  sectionRef = viewChild.required<ElementRef<HTMLElement>>('section');

  profile = PROFILE;
  year = new Date().getFullYear();

  progress = signal(0);
  reveal = signal(0);

  percent = computed(() => Math.round(this.progress() * 100));
  fields = computed(() =>
    OFFER_FIELDS.map((field, i) => {
      const k = clamp((this.progress() - i * 0.08) / 0.1, 0, 1);
      return { label: field.label, text: field.value.slice(0, Math.round(field.value.length * k)) };
    }),
  );
  sign = computed(() => clamp((this.progress() - 0.5) / 0.18, 0, 1).toFixed(3));
  ink = computed(() => clamp((this.progress() - 0.66) / 0.05, 0, 1).toFixed(2));
  stamp = computed(() => ease(clamp((this.progress() - 0.7) / 0.06, 0, 1)).toFixed(3));
  doneClip = computed(() => `inset(${((1 - this.reveal()) * 100).toFixed(2)}% 0 0 0)`);

  constructor() {
    afterNextRender(() => {
      const section = this.sectionRef().nativeElement;
      const reduceMotion = reducedMotion();
      let visible = false;

      this.inView.watch(section, (value) => (visible = value), this.destroyRef);

      const stop = this.frame.add(() => {
        if (!visible) return;

        const p = pinProgress(section);
        const k = reduceMotion ? (p > 0.05 ? 1 : 0) : Math.round(clamp(p / 0.82, 0, 1) * 200) / 200;
        const reveal = reduceMotion ? (p > 0.85 ? 1 : 0) : ease(clamp((p - 0.84) / 0.14, 0, 1));

        if (k !== this.progress()) this.progress.set(k);
        if (Math.abs(reveal - this.reveal()) > 0.001) this.reveal.set(reveal);
      });

      this.destroyRef.onDestroy(stop);
    });
  }
}
