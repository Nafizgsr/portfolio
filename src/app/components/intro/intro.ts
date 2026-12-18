import { Component, afterNextRender, signal } from '@angular/core';
import { reducedMotion } from '../../utils/motion';

@Component({
  selector: 'app-intro',
  styleUrl: './intro.scss',
  templateUrl: './intro.html',
})
export class Intro {
  words = ['Hello', "I'm Nafiz", 'Full-stack developer'];
  playing = signal(false);

  constructor() {
    afterNextRender(() => {
      const seen = sessionStorage.getItem('intro-seen');
      if (seen || reducedMotion() || location.pathname !== '/' || location.hash) return;

      sessionStorage.setItem('intro-seen', '1');
      scrollTo(0, 0);
      document.documentElement.classList.add('intro');
      document.body.classList.add('no-scroll');
      this.playing.set(true);

      setTimeout(() => {
        document.documentElement.classList.remove('intro');
        document.body.classList.remove('no-scroll');
        this.playing.set(false);
      }, 2550);
    });
  }
}
