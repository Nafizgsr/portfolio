import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  DEPLOY_COMMAND,
  DEPLOY_LOG,
  DEPLOY_STAGES,
  PROFILE,
} from '../../../../data/portfolio.data';
import { InViewDirective } from '../../../../directives/in-view.directive';
import { FrameService } from '../../../../services/frame.service';
import { InViewService } from '../../../../services/in-view.service';
import { clamp, ease, pinProgress, reducedMotion, wait } from '../../../../utils/motion';

interface StageView {
  name: string;
  fill: number;
  state: 'waiting' | 'running' | 'passed';
  status: string;
}

@Component({
  imports: [InViewDirective],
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

  command = signal('');
  progress = signal(0);
  reveal = signal(0);

  percent = computed(() => Math.round(this.progress() * 100));
  logState = computed(() =>
    this.progress() >= 1 ? 'done' : this.progress() > 0 ? 'running' : 'waiting',
  );
  visibleLog = computed(() => DEPLOY_LOG.filter((line) => line.at <= this.progress()));
  doneClip = computed(() => `inset(${(1 - this.reveal()) * 100}% 0 0 0)`);

  stages = computed<StageView[]>(() =>
    DEPLOY_STAGES.map((stage, i) => {
      const fill = clamp(this.progress() * 4 - i, 0, 1);
      const state = fill >= 1 ? 'passed' : fill > 0 ? 'running' : 'waiting';
      const status =
        state === 'passed' ? '✓ passed' : state === 'running' ? `${stage.verb}…` : 'waiting';
      return { name: stage.name, fill, state, status };
    }),
  );

  private typed = false;

  constructor() {
    afterNextRender(() => {
      const section = this.sectionRef().nativeElement;
      const reduceMotion = reducedMotion();
      let visible = false;

      this.inView.watch(section, (value) => (visible = value), this.destroyRef);

      const stop = this.frame.add(() => {
        if (!visible) return;

        const progress = pinProgress(section);
        const k = Math.round(clamp(progress / 0.8, 0, 1) * 100) / 100;
        const reveal = reduceMotion
          ? progress > 0.85
            ? 1
            : 0
          : ease(clamp((progress - 0.82) / 0.16, 0, 1));

        if (k !== this.progress()) this.progress.set(k);
        if (Math.abs(reveal - this.reveal()) > 0.001) this.reveal.set(reveal);
      });

      this.destroyRef.onDestroy(stop);
    });
  }

  async typeCommand() {
    if (this.typed) return;
    this.typed = true;

    const delay = reducedMotion() ? 0 : 45;
    for (const char of DEPLOY_COMMAND) {
      this.command.update((text) => text + char);
      await wait(delay);
    }
  }

  stamp(i: number) {
    return `${String((i * 7) % 60).padStart(2, '0')}.${String((i * 37) % 1000).padStart(3, '0')}`;
  }
}
