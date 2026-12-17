import { Injectable, computed, signal } from '@angular/core';
import { PROJECTS } from '../data/portfolio.data';
import { Project } from '../models/portfolio.model';

@Injectable({ providedIn: 'root' })
export class ProjectDrawerService {
  selected = signal<Project | null>(null);
  number = computed(() => {
    const project = this.selected();
    return project ? PROJECTS.indexOf(project) + 1 : 0;
  });
  total = PROJECTS.length;

  open(project: Project) {
    this.selected.set(project);
  }

  close() {
    this.selected.set(null);
  }
}
