import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Cases } from './sections/cases';
import { Cta, Faq, Footer } from './sections/closing';
import { Header } from './sections/header';
import { Hero } from './sections/hero/hero';
import { Pricing } from './sections/pricing';
import { InviteStory } from './sections/story/invite-story';
import { MenuDemo } from './sections/menu-demo';

/** Página completa. El orden de las secciones es el de esta plantilla. */
@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Header, Hero, MenuDemo, InviteStory, Pricing, Faq, Cases, Cta, Footer],
  host: { '(window:scroll)': 'onScroll()' },
  template: `
    <div class="progress" [style.transform]="'scaleX(' + progress() + ')'" aria-hidden="true"></div>
    <app-header />
    <main>
      <app-hero />
      <app-menu-demo />
      <app-invite-story />
      <app-pricing />
      <app-faq />
      <app-cases />
      <app-cta />
    </main>
    <app-footer />
  `,
})
export class App {
  /** Cuánto se ha leído de la página (0 a 1). */
  protected readonly progress = signal(0);

  onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    this.progress.set(max > 0 ? Math.min(1, window.scrollY / max) : 0);
  }
}
