import { Component, ElementRef, computed, input, output, signal, viewChild } from '@angular/core';
import { InViewDirective } from '../../../../../directives/in-view.directive';
import { Project } from '../../../../../models/portfolio.model';
import { reducedMotion } from '../../../../../utils/motion';
import { compileMockup } from '../compile-canvas';

@Component({
  imports: [InViewDirective],
  selector: 'app-project-card',
  styleUrl: './project-card.scss',
  templateUrl: './project-card.html',
})
export class ProjectCard {
  project = input.required<Project>();
  index = input.required<number>();
  open = output<void>();

  canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  info = computed(() => this.project().featured!);
  numberText = computed(() => String(this.index() + 1).padStart(2, '0'));
  compiled = signal(false);
  imageLoaded = signal(false);

  private started = false;

  async compile() {
    if (this.started) return;
    this.started = true;

    await compileMockup(this.canvasRef().nativeElement, this.info().mock, reducedMotion());
    this.compiled.set(true);

    const image = new Image();
    image.onload = () => this.imageLoaded.set(true);
    image.src = this.info().image;
  }
}
