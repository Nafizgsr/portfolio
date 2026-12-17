import { Injectable, NgZone, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class PointerService {
  private zone = inject(NgZone);
  private started = false;

  x = -10000;
  y = -10000;

  start() {
    if (this.started) return;
    this.started = true;

    this.zone.runOutsideAngular(() => {
      window.addEventListener(
        'pointermove',
        (e) => {
          this.x = e.clientX;
          this.y = e.clientY;
        },
        { passive: true },
      );
    });
  }
}
