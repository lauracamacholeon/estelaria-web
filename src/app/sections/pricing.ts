import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Price, PRICES, wa } from '../data/site';
import { Icon } from '../shared/icon';
import { Count, Reveal } from '../shared/motion';

/** Precios: dos números grandes, nada más. */
@Component({
  selector: 'app-pricing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, Reveal, Count],
  template: `
    <section id="precios" class="prices">
      <p class="eyebrow" appReveal>Precios</p>
      <h2 class="big" appReveal>Dos precios.<br /><span class="grad">Cero letra pequeña.</span></h2>
      <div class="grid">
        @for (p of prices; track p.id; let i = $index) {
          <article class="price" [appReveal]="i * 140">
            <p class="price__name">{{ p.name }}</p>
            <p class="price__value" [class.is-violet]="p.id === 'invite'"><span [appCount]="p.value">{{ p.price }}</span></p>
            <p class="price__note">{{ p.note }}</p>
            <ul>
              @for (it of p.items; track it) { <li><app-icon name="check" class="live" />{{ it }}</li> }
            </ul>
            <a class="pill" [class.pill--blue]="i === 0" [class.pill--solid]="i === 1" [href]="link(p)" target="_blank" rel="noopener">{{ p.cta }} <app-icon name="arrow" /></a>
          </article>
        }
      </div>
    </section>
  `,
  styles: `
    .prices { padding: clamp(6rem, 14vw, 11rem) 1.25rem; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); width: min(100%, 980px); margin: clamp(3rem, 7vw, 5rem) auto 0; }
    .price { padding: 0 clamp(1.5rem, 4vw, 3.5rem); text-align: center; }
    .price + .price { border-left: 1px solid var(--line); }
    .price__name { font-size: 1.3rem; font-weight: 600; }
    .price__value { margin: .8rem 0 .4rem; font-size: clamp(3rem, 6vw, 4.8rem); font-weight: 700; letter-spacing: -.05em; padding-right: .06em; line-height: 1; font-variant-numeric: tabular-nums; white-space: nowrap;
      background: linear-gradient(180deg, #fff 30%, #8fa9ff); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .price__value.is-violet { background-image: linear-gradient(180deg, #fff 30%, #b9a6ff); }
    .price__note { color: var(--muted); }
    ul { list-style: none; margin: 2rem auto 2.2rem; padding: 0; display: grid; gap: .8rem; width: fit-content; text-align: left; }
    li { display: flex; align-items: center; gap: .65rem; font-size: 1.02rem; }
    li app-icon { color: var(--c2); font-size: 1.15rem; }
    @media (max-width: 760px) {
      .grid { grid-template-columns: minmax(0, 1fr); gap: 4rem; }
      .price + .price { border-left: 0; border-top: 1px solid var(--line); padding-top: 4rem; }
    }
  `,
})
export class Pricing {
  protected readonly prices = PRICES;

  link(p: Price) {
    return wa(`¡Hola Estelaria! ✨ Me interesa la ${p.name.toLowerCase()} (${p.price}).`);
  }
}
