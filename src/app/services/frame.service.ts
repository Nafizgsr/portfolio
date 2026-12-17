import { Injectable, NgZone, inject } from '@angular/core';

type FrameCallback = (time: number) => void;

@Injectable({ providedIn: 'root' })
export class FrameService {
  private zone = inject(NgZone);
  private callbacks = new Set<FrameCallback>();
  private frameId = 0;

  add(callback: FrameCallback) {
    this.callbacks.add(callback);
    if (!this.frameId)
      this.zone.runOutsideAngular(() => (this.frameId = requestAnimationFrame(this.loop)));

    return () => {
      this.callbacks.delete(callback);
      if (!this.callbacks.size && this.frameId) {
        cancelAnimationFrame(this.frameId);
        this.frameId = 0;
      }
    };
  }

  private loop = (time: number) => {
    this.callbacks.forEach((callback) => callback(time));
    this.frameId = this.callbacks.size ? requestAnimationFrame(this.loop) : 0;
  };
}
