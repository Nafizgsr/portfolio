import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { Project } from '../../models/portfolio.model';
import { ProjectDrawerService } from '../../services/project-drawer.service';

@Component({
  imports: [],
  selector: 'app-project-drawer',
  styleUrl: './project-drawer.scss',
  templateUrl: './project-drawer.html',
})
export class ProjectDrawer {
  private destroyRef = inject(DestroyRef);

  private drawer = inject(ProjectDrawerService);

  project = this.drawer.selected;
  total = this.drawer.total;

  closeButton = viewChild<ElementRef<HTMLButtonElement>>('closeButton');

  current = linkedSignal<Project | null, Project | null>({
    source: this.project,
    computation: (next, previous) => next ?? previous?.value ?? null,
  });

  numberText = computed(() => this.drawer.number().toString().padStart(2, '0'));

  close() {
    this.drawer.close();
  }

  private lastFocus: HTMLElement | null = null;

  constructor() {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && this.project()) this.close();
    };

    window.addEventListener('keydown', onKey);
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('no-scroll');
    });

    effect(() => {
      if (this.project()) {
        this.lastFocus = document.activeElement as HTMLElement;
        document.body.classList.add('no-scroll');
        setTimeout(() => this.closeButton()?.nativeElement.focus(), 300);
      } else {
        document.body.classList.remove('no-scroll');
        this.lastFocus?.focus();
        this.lastFocus = null;
      }
    });
  }
}
