import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { wa } from '../data/site';
import { Icon } from '../shared/icon';
import { Logo } from '../shared/logo';

/** Barra superior fina, tipo Apple. */
@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Logo, Icon],
  host: { '(window:scroll)': 'onScroll()' },
  template: `
    <header class="bar" [class.is-solid]="scrolled() || open()">
      <div class="bar__in">
        <a href="#inicio" class="bar__logo" aria-label="Estelaria Web, inicio" (click)="open.set(false)"><app-logo /></a>
        <nav class="bar__nav" [class.is-open]="open()" aria-label="Principal">
          @for (l of links; track l.href) { <a [href]="l.href" (click)="open.set(false)">{{ l.label }}</a> }
        </nav>
        <a class="bar__cta" [href]="waUrl" target="_blank" rel="noopener">Cotizar</a>
        <button type="button" class="bar__burger" (click)="open.update(v => !v)" [attr.aria-expanded]="open()" aria-label="Menú">
          <app-icon [name]="open() ? 'close' : 'menu'" />
        </button>
      </div>
    </header>
  `,
  styles: `
    .bar { position: fixed; inset: 0 0 auto; z-index: 50; height: calc(var(--header-h) + env(safe-area-inset-top)); padding-top: env(safe-area-inset-top); transition: background .4s, backdrop-filter .4s; }
    .bar.is-solid { background: rgba(0, 0, 0, .72); backdrop-filter: saturate(1.8) blur(20px); border-bottom: 1px solid var(--line); }
    .bar__in { height: 100%; width: min(100% - 2.5rem, 1080px); margin-inline: auto; display: flex; align-items: center; gap: 1.5rem; }
    .bar__logo { text-decoration: none; margin-right: auto; }
    .bar__nav { display: flex; gap: 1.8rem; }
    .bar__nav a { text-decoration: none; font-size: .82rem; color: rgba(245, 245, 247, .8); transition: color .2s; }
    .bar__nav a:hover { color: #fff; }
    .bar__cta { padding: .35rem .9rem; border-radius: 999px; background: var(--c1); color: #fff; text-decoration: none; font-size: .8rem; font-weight: 600; transition: background .2s; }
    .bar__cta:hover { background: #6b91ff; }
    .bar__burger { display: none; width: 40px; height: 40px; place-items: center; border: 0; background: none; font-size: 1.15rem; }
    @media (max-width: 760px) {
      .bar__burger { display: grid; }
      .bar__nav { position: fixed; inset: calc(var(--header-h) + env(safe-area-inset-top)) 0 auto; flex-direction: column; gap: 0; padding: .5rem 1.5rem 1.5rem; background: rgba(0, 0, 0, .96);
        transform: translateY(-110%); visibility: hidden; transition: transform .4s var(--ease), visibility 0s .4s; }
      .bar__nav.is-open { transform: none; visibility: visible; transition: transform .4s var(--ease); }
      .bar__nav a { padding: 1rem 0; font-size: 1.6rem; font-weight: 600; color: #fff; border-bottom: 1px solid var(--line); }
    }
  `,
})
export class Header {
  protected readonly scrolled = signal(false);
  protected readonly open = signal(false);
  protected readonly waUrl = wa('¡Hola Estelaria! ✨ Quiero una cotización.');
  protected readonly links = [
    { href: '#carta', label: 'Carta digital' },
    { href: '#invitacion', label: 'Invitaciones' },
    { href: '#precios', label: 'Precios' },
    { href: '#casos', label: 'Casos' },
    { href: '#preguntas', label: 'Preguntas' },
  ];

  onScroll() {
    this.scrolled.set(window.scrollY > 20);
  }
}
