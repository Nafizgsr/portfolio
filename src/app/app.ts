import { Component, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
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
    afterNextRender(() => {
      this.pointer.start();
      this.smoothScroll.start();
    });
  }
}
