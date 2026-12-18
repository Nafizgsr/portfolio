import {
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { SECTIONS } from '../../data/portfolio.data';
import { dhakaTime } from '../../utils/motion';

@Component({
  imports: [],
  selector: 'app-navbar',
  styleUrl: './navbar.scss',
  templateUrl: './navbar.html',
})
export class Navbar {
  private zone = inject(NgZone);
  private destroyRef = inject(DestroyRef);

  links = SECTIONS.filter((section) => section.inNav);
  linkRefs = viewChildren<ElementRef<HTMLAnchorElement>>('link');

  time = signal('--:--');
  activeId = signal('top');
  hovered = signal<string | null>(null);
  menuOpen = signal(false);
  blob = signal({ left: 0, width: 0 });

  litId = computed(() => this.hovered() ?? this.activeId());

  constructor() {
    effect(() => {
      const id = this.litId();
      this.linkRefs();
      requestAnimationFrame(() => this.moveBlob(id));
    });

    afterNextRender(() => {
      this.updateClock();
      const clockTimer = setInterval(() => this.updateClock(), 15000);

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) this.zone.run(() => this.activeId.set(entry.target.id));
          });
        },
        { rootMargin: '-45% 0px -50% 0px' },
      );

      const watched = new Set<string>();
      const attach = () => {
        SECTIONS.forEach((section) => {
          const element = document.getElementById(section.id);
          if (!element || watched.has(section.id)) return;
          watched.add(section.id);
          observer.observe(element);
        });
        if (watched.size === SECTIONS.length) mutations.disconnect();
      };

      const mutations = new MutationObserver(attach);
      mutations.observe(document.body, { childList: true, subtree: true });
      attach();

      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && this.menuOpen()) this.zone.run(() => this.closeMenu());
      };

      const onResize = () => {
        this.moveBlob(this.litId());
        if (innerWidth > 900 && this.menuOpen()) this.zone.run(() => this.closeMenu());
      };

      this.zone.runOutsideAngular(() => window.addEventListener('resize', onResize));
      window.addEventListener('keydown', onKey);
      document.fonts.ready.then(() => this.moveBlob(this.litId()));

      this.destroyRef.onDestroy(() => {
        clearInterval(clockTimer);
        observer.disconnect();
        mutations.disconnect();
        window.removeEventListener('resize', onResize);
        window.removeEventListener('keydown', onKey);
        document.body.classList.remove('no-scroll');
      });
    });
  }

  toggleMenu() {
    this.menuOpen() ? this.closeMenu() : this.openMenu();
  }

  openMenu() {
    this.menuOpen.set(true);
    document.body.classList.add('no-scroll');
  }

  closeMenu() {
    this.menuOpen.set(false);
    document.body.classList.remove('no-scroll');
  }

  private moveBlob(id: string) {
    const link = this.linkRefs().find((ref) => ref.nativeElement.dataset['id'] === id)?.nativeElement;
    const current = this.blob();

    if (!link) {
      if (current.width) this.blob.set({ left: current.left, width: 0 });
      return;
    }

    this.blob.set({ left: link.offsetLeft, width: link.offsetWidth });
  }

  private updateClock() {
    this.time.set(dhakaTime());
  }
}
