import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { PROJECTS } from '../../../../data/portfolio.data';
import { SplitHeadingDirective } from '../../../../directives/split-heading.directive';
import { Project } from '../../../../models/portfolio.model';
import { FrameService } from '../../../../services/frame.service';
import { ProjectDrawerService } from '../../../../services/project-drawer.service';
import { scrollGate } from '../../../../utils/motion';
import { SmoothScrollService } from '../../../../services/smooth-scroll.service';
import { ProjectCard } from './project-card/project-card';

@Component({
  imports: [SplitHeadingDirective, ProjectCard],
  selector: 'app-work',
  styleUrl: './work.scss',
  templateUrl: './work.html',
})
export class Work {
  private drawer = inject(ProjectDrawerService);
  private frame = inject(FrameService);
  private smoothScroll = inject(SmoothScrollService);
  private destroyRef = inject(DestroyRef);

  shotRefs = viewChildren(ProjectCard, { read: ElementRef });

  featured = PROJECTS.filter((project) => project.featured);
  others = PROJECTS.filter((project) => !project.featured);

  active = signal(0);

  constructor() {
    afterNextRender(() => {
      const changed = scrollGate();
      const stop = this.frame.add(() => {
        if (changed()) this.trackActive();
      });
      this.destroyRef.onDestroy(stop);
    });
  }

  openProject(project: Project) {
    this.drawer.open(project);
  }

  scrollTo(index: number) {
    const shot = this.shotRefs()[index]?.nativeElement as HTMLElement | undefined;
    if (!shot) return;

    const rect = shot.getBoundingClientRect();
    this.smoothScroll.scrollTo(rect.top + scrollY - (innerHeight - rect.height) / 2);
  }

  private trackActive() {
    const shots = this.shotRefs().map((ref) => ref.nativeElement as HTMLElement);
    if (!shots.length) return;

    const first = shots[0].getBoundingClientRect();
    const last = shots[shots.length - 1].getBoundingClientRect();
    if (last.bottom < 0 || first.top > innerHeight) return;

    let best = 0;
    let bestDistance = Infinity;

    shots.forEach((shot, i) => {
      const rect = shot.getBoundingClientRect();
      const distance = Math.abs(rect.top + rect.height / 2 - innerHeight / 2);

      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    });

    if (best !== this.active()) this.active.set(best);
  }
}
