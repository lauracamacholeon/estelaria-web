import { ChangeDetectionStrategy, Component } from '@angular/core';

let uid = 0;

/** Logo: estrella de cuatro puntas con órbita + "Estelaria". */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient [attr.id]="id" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#bfe9ff" />
          <stop offset=".5" stop-color="#4f7dff" />
          <stop offset="1" stop-color="#2fd8ff" />
        </linearGradient>
      </defs>
      <ellipse cx="20" cy="20" rx="18" ry="7" fill="none" stroke="#4f7dff" stroke-width="1.6" transform="rotate(-24 20 20)" opacity=".9" />
      <path [attr.fill]="'url(#' + id + ')'" d="M20 3 C21.4 14 26 18.6 37 20 C26 21.4 21.4 26 20 37 C18.6 26 14 21.4 3 20 C14 18.6 18.6 14 20 3 Z" />
      <circle cx="33" cy="11" r="2" fill="#2fd8ff" />
    </svg>
    <span>Estelaria<em>web</em></span>
  `,
  styles: `
    :host { display: inline-flex; align-items: center; gap: .55rem; line-height: 1; }
    svg { width: 34px; height: 34px; filter: drop-shadow(0 0 10px rgba(79, 125, 255, .45)); }
    span { font-weight: 700; font-size: 1.05rem; letter-spacing: -.03em; color: var(--ink); }
    em { font-style: normal; font-weight: 500; color: var(--muted); margin-left: .2rem; }
  `,
})
export class Logo {
  protected readonly id = `lg${++uid}`;
}
