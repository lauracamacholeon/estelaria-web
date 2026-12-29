import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CONFIG, FAQS, wa } from '../data/site';
import { Icon } from '../shared/icon';
import { Logo } from '../shared/logo';
import { Reveal } from '../shared/motion';

/** Preguntas frecuentes. */
@Component({
  selector: 'app-faq',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, Reveal],
  template: `
    <section id="preguntas" class="faq">
      <h2 class="big" appReveal>Preguntas.</h2>
      <div class="list">
        @for (f of faqs; track f.q; let i = $index) {
          <details [appReveal]="i * 60">
            <summary>{{ f.q }}<app-icon name="plus" /></summary>
            <p>{{ f.a }}</p>
          </details>
        }
      </div>
    </section>
  `,
  styles: `
    .faq { padding: clamp(6rem, 14vw, 10rem) 1.25rem; }
    .list { width: min(100%, 760px); margin: clamp(2.5rem, 6vw, 4rem) auto 0; }
    details { border-bottom: 1px solid var(--line); }
    summary { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1.5rem 0; cursor: pointer; list-style: none; font-size: clamp(1.1rem, 2vw, 1.35rem); font-weight: 600; letter-spacing: -.02em; }
    summary::-webkit-details-marker { display: none; }
    summary app-icon { flex: none; color: var(--muted); transition: transform .4s var(--ease), color .3s; }
    details[open] summary app-icon { transform: rotate(45deg); color: var(--c2); }
    details p { padding: 0 0 1.6rem; color: var(--muted); font-size: 1.05rem; max-width: 60ch; animation: open .5s var(--ease); }
    @keyframes open { from { opacity: 0; transform: translateY(-8px); } }
  `,
})
export class Faq {
  protected readonly faqs = FAQS;
}

/** Llamado final. */
@Component({
  selector: 'app-cta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, Reveal],
  template: `
    <section class="cta">
      <div class="cta__star" aria-hidden="true">
        <svg viewBox="0 0 100 100"><defs><linearGradient id="ctaS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fd8ff"/><stop offset=".5" stop-color="#4f7dff"/><stop offset="1" stop-color="#9b7bff"/></linearGradient></defs>
          <path fill="url(#ctaS)" d="M50 4 C53 38 62 47 96 50 C62 53 53 62 50 96 C47 62 38 53 4 50 C38 47 47 38 50 4 Z"/></svg>
      </div>
      <h2 class="big" appReveal>Tu estrella<br /><span class="grad">te está esperando.</span></h2>
      <p class="cta__lead" appReveal>Cuéntanos qué necesitas y te mostramos cómo quedaría. Sin compromiso.</p>
      <div class="cta__btns" appReveal>
        <a class="pill pill--blue" [href]="waUrl" target="_blank" rel="noopener"><app-icon name="wa" /> Hablemos por WhatsApp</a>
      </div>
    </section>
  `,
  styles: `
    .cta { position: relative; padding: clamp(7rem, 16vw, 12rem) 1.25rem; text-align: center; overflow: hidden; }
    .cta::before { content: ''; position: absolute; left: 50%; top: 40%; width: 900px; height: 900px; margin: -450px 0 0 -450px; z-index: -1;
      background: radial-gradient(circle, rgba(79, 125, 255, .22), transparent 60%); }
    .cta__star { width: 84px; height: 84px; margin: 0 auto 2rem; filter: drop-shadow(0 0 40px rgba(79, 125, 255, .9)); animation: turn 14s linear infinite; }
    .cta__lead { margin-top: 1.4rem; color: var(--muted); font-size: 1.2rem; }
    .cta__btns { display: flex; justify-content: center; margin-top: 2.2rem; }
    @keyframes turn { to { transform: rotate(360deg); } }
  `,
})
export class Cta {
  protected readonly waUrl = wa('¡Hola Estelaria! ✨ Quiero ver cómo quedaría.');
}

/** Pie de página. */
@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, Logo],
  template: `
    <footer class="footer">
      <div class="footer__in">
        <app-logo />
        <nav aria-label="Pie de página">
          <a href="#carta">Carta digital</a><a href="#invitacion">Invitaciones</a><a href="#precios">Precios</a><a href="#casos">Casos</a>
        </nav>
        <div class="footer__contact">
          <a [href]="waUrl" target="_blank" rel="noopener"><app-icon name="wa" /> {{ config.whatsappDisplay }}</a>
          <a [href]="config.instagram" target="_blank" rel="noopener"><app-icon name="instagram" /> {{ config.instagramHandle }}</a>
        </div>
      </div>
      <p class="footer__legal">© {{ year }} {{ config.brand }} · Hecho en {{ config.city }}</p>
    </footer>
  `,
  styles: `
    .footer { width: min(100% - 2.5rem, 1080px); margin-inline: auto; padding: 2.5rem 0; border-top: 1px solid var(--line); font-size: .85rem; color: var(--muted); }
    .footer__in { display: flex; flex-wrap: wrap; align-items: center; gap: 1.5rem 2.5rem; }
    nav, .footer__contact { display: flex; flex-wrap: wrap; gap: 1.4rem; }
    .footer__contact { margin-left: auto; }
    a { display: inline-flex; align-items: center; gap: .4rem; text-decoration: none; color: var(--muted); transition: color .2s; }
    a:hover { color: var(--ink); }
    .footer__legal { margin-top: 1.6rem; color: var(--dim); font-size: .78rem; }
  `,
})
export class Footer {
  protected readonly config = CONFIG;
  protected readonly year = new Date().getFullYear();
  protected readonly waUrl = wa('¡Hola Estelaria! ✨');
}
