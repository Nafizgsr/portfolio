import {
  Component,
  DestroyRef,
  NgZone,
  afterNextRender,
  computed,
  inject,
  signal,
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

  time = signal('--:--');
  activeId = signal('top');
  progress = signal(0);
  menuOpen = signal(false);

  sectionLabel = computed(() => {
    const index = SECTIONS.findIndex((section) => section.id === this.activeId());
    const section = SECTIONS[Math.max(index, 0)];
    return `${String(Math.max(index, 0)).padStart(2, '0')} / ${section.label}`;
  });

  progressText = computed(() => `${String(Math.round(this.progress())).padStart(3, '0')}%`);

  constructor() {
    afterNextRender(() => {
      this.updateClock();
      const clockTimer = setInterval(() => this.updateClock(), 15000);

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) this.activeId.set(entry.target.id);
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

      const onScroll = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        const value = max > 0 ? (scrollY / max) * 100 : 0;
        if (Math.round(value) !== Math.round(this.progress()))
          this.zone.run(() => this.progress.set(value));
      };

      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && this.menuOpen()) this.zone.run(() => this.closeMenu());
      };

      const onResize = () => {
        if (innerWidth > 900 && this.menuOpen()) this.zone.run(() => this.closeMenu());
      };

      this.zone.runOutsideAngular(() => {
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onResize);
      });
      window.addEventListener('keydown', onKey);
      onScroll();

      this.destroyRef.onDestroy(() => {
        clearInterval(clockTimer);
        observer.disconnect();
        mutations.disconnect();
        window.removeEventListener('scroll', onScroll);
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

  private updateClock() {
    this.time.set(dhakaTime());
  }
}
