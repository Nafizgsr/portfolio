import { DestroyRef, Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class InViewService {
  once(element: Element, callback: () => void, threshold = 0.2, destroyRef?: DestroyRef) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          callback();
        }
      },
      { threshold },
    );

    observer.observe(element);
    destroyRef?.onDestroy(() => observer.disconnect());
  }

  watch(element: Element, callback: (visible: boolean) => void, destroyRef: DestroyRef) {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((entry) => callback(entry.isIntersecting)),
    );

    observer.observe(element);
    destroyRef.onDestroy(() => observer.disconnect());
  }
}
