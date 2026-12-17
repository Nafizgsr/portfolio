import { Injectable, NgZone, inject } from '@angular/core';
import { clamp, reducedMotion } from '../utils/motion';

@Injectable({ providedIn: 'root' })
export class SmoothScrollService {
  private zone = inject(NgZone);
  private target = 0;
  private current = 0;
  private running = false;
  private ownScroll = false;
  private started = false;
  private reduceMotion = false;

  start() {
    if (this.started) return;
    this.started = true;
    this.reduceMotion = reducedMotion();
    this.target = this.current = scrollY;

    this.zone.runOutsideAngular(() => {
      document.addEventListener('click', this.onClick);

      if (this.reduceMotion || matchMedia('(hover: none)').matches) return;

      window.addEventListener('wheel', this.onWheel, { passive: false });
      window.addEventListener('scroll', this.onScroll, { passive: true });
    });
  }

  scrollTo(y: number) {
    this.target = clamp(y, 0, this.maxScroll());

    if (this.reduceMotion) {
      window.scrollTo(0, this.target);
      return;
    }

    this.current = scrollY;
    this.run();
  }

  scrollToElement(element: HTMLElement) {
    const sheetOffset = element.classList.contains('sheet') ? 28 : 0;
    this.scrollTo(element.getBoundingClientRect().top + scrollY + sheetOffset);
  }

  private onClick = (e: MouseEvent) => {
    const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || link.hasAttribute('data-no-scroll')) return;

    const id = link.getAttribute('href')!.slice(1);
    const element = id ? document.getElementById(id) : null;
    if (!element) return;

    e.preventDefault();
    this.scrollToElement(element);
  };

  private onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || document.body.classList.contains('no-scroll')) return;

    e.preventDefault();
    if (!this.running) this.current = this.target = scrollY;

    this.target = clamp(this.target + e.deltaY, 0, this.maxScroll());
    this.run();
  };

  private onScroll = () => {
    if (this.ownScroll) {
      this.ownScroll = false;
      return;
    }

    if (!this.running) this.target = this.current = scrollY;
  };

  private run() {
    if (this.running) return;
    this.running = true;
    requestAnimationFrame(this.step);
  }

  private step = () => {
    this.current += (this.target - this.current) * 0.1;
    this.ownScroll = true;
    window.scrollTo(0, this.current);

    if (Math.abs(this.target - this.current) > 0.5) {
      requestAnimationFrame(this.step);
    } else {
      this.running = false;
    }
  };

  private maxScroll() {
    return document.documentElement.scrollHeight - innerHeight;
  }
}
