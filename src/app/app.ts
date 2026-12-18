import { Component, afterNextRender, inject, isDevMode } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { Cursor } from './components/cursor/cursor';
import { Navbar } from './components/navbar/navbar';
import { ProjectDrawer } from './components/project-drawer/project-drawer';
import { PointerService } from './services/pointer.service';
import { SmoothScrollService } from './services/smooth-scroll.service';

@Component({
  imports: [RouterOutlet, Navbar, Cursor, ProjectDrawer],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private pointer = inject(PointerService);
  private smoothScroll = inject(SmoothScrollService);

  constructor() {
    injectSpeedInsights({
      framework: 'angular',
      debug: isDevMode(),
    });

    afterNextRender(() => {
      this.pointer.start();
      this.smoothScroll.start();
    });
  }
}
