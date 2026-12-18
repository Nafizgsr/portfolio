import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ABOUT_STORY, PROFILE, STATEMENT, TERMINAL } from '../../../../data/portfolio.data';
import { InViewDirective } from '../../../../directives/in-view.directive';
import { TerminalStep } from '../../../../models/portfolio.model';
import { FrameService } from '../../../../services/frame.service';
import { Highlights } from './highlights/highlights';
import { dhakaTime, reducedMotion, scrollGate, viewProgress, wait } from '../../../../utils/motion';

@Component({
  imports: [InViewDirective, Highlights],
  selector: 'app-about',
  styleUrl: './about.scss',
  templateUrl: './about.html',
})
export class About {
  private destroyRef = inject(DestroyRef);
  private frame = inject(FrameService);

  statementRef = viewChild.required<ElementRef<HTMLElement>>('statement');

  profile = PROFILE;
  story = ABOUT_STORY;
  words = STATEMENT.split(' ');

  litCount = signal(0);
  time = signal(dhakaTime());
  lines = signal<TerminalStep[]>([]);
  finished = signal(false);
  photoFailed = signal(false);

  private terminalStarted = false;

  constructor() {
    afterNextRender(() => {
      const reduceMotion = reducedMotion();
      const clock = setInterval(() => this.time.set(dhakaTime()), 15000);

      const changed = scrollGate();

      const stop = this.frame.add(() => {
        if (!changed()) return;
        const progress = reduceMotion ? 1 : viewProgress(this.statementRef().nativeElement);
        const count = Math.ceil(progress * this.words.length);
        if (count !== this.litCount()) this.litCount.set(count);
      });

      this.destroyRef.onDestroy(() => {
        clearInterval(clock);
        stop();
      });
    });
  }

  async runTerminal() {
    if (this.terminalStarted) return;
    this.terminalStarted = true;

    const speed = reducedMotion() ? 0 : 1;

    for (const step of TERMINAL) {
      if (step.type === 'cmd') {
        const line: TerminalStep = { type: 'cmd', text: '' };
        this.lines.update((lines) => [...lines, line]);

        for (const char of step.text ?? '') {
          line.text += char;
          this.lines.update((lines) => [...lines]);
          await wait(38 * speed);
        }

        await wait(220 * speed);
      } else if (step.type === 'kv') {
        const rows = step.rows?.map((row) =>
          row.value === '__TIME__' ? { ...row, value: `${dhakaTime()} GMT+6` } : row,
        );
        this.lines.update((lines) => [...lines, { type: 'kv', rows }]);
        await wait(300 * speed);
      } else {
        this.lines.update((lines) => [...lines, step]);
        await wait(240 * speed);
      }
    }

    this.finished.set(true);
  }
}
