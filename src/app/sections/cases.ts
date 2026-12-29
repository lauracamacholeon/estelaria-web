import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { CASES, wa } from '../data/site';
import { Icon } from '../shared/icon';
import { Reveal } from '../shared/motion';

interface Slide { id: string; kind: string; name: string; place: string; text: string; url?: string; host?: string }

/** Casos reales en un carrusel 3D tipo "coverflow", con el mismo cielo del banner.
 *  Cada celular se desplaza solo mostrando el sitio de verdad. */
@Component({
  selector: 'app-cases',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, Reveal],
  template: `
    <section id="casos" class="cases" (pointerenter)="paused.set(true)" (pointerleave)="paused.set(false)">
      <div class="sky" aria-hidden="true"><i class="sky__a"></i><i class="sky__b"></i><i class="sky__glow"></i></div>

      <p class="eyebrow" appReveal>Casos reales</p>
      <h2 class="big" appReveal>Ya están <span class="grad">brillando.</span></h2>

      <div class="stage" tabindex="0" aria-roledescription="carrusel" aria-label="Casos reales"
           (keydown.arrowright)="go(active() + 1)" (keydown.arrowleft)="go(active() - 1)"
           (pointerdown)="down($event)" (pointerup)="up($event)" (pointercancel)="dragX = null">
        <div class="ring" aria-hidden="true"><i></i></div>
        @for (s of slides; track s.id; let i = $index) {
          <div class="slot" [style.transform]="pose(i)" [style.zIndex]="10 - abs(i - active())"
               [class.is-on]="active() === i" (click)="active() !== i && go(i)" [attr.aria-hidden]="active() !== i">
            <div class="phone">
              <div class="screen">
                @switch (s.id) {
                  @case ('sedientos') {
                    <img class="feed feed--img" src="casos/sedientos.webp" alt="Sitio de Sedientos Granizados en un celular" width="560" height="6191" loading="lazy" />
                  }
                  @case ('juana') {
                    <div class="feed inv">
                      <p class="inv__top">Estás invitado</p>
                      <div class="inv__env"><span class="inv__seal">J</span></div>
                      <p class="inv__name">Juana</p>
                      <p class="inv__sub">celebra su cumpleaños</p>
                      <span class="inv__btn">♪ Escuchar invitación</span>
                      <div class="inv__count">@for (u of ['Días', 'Horas', 'Min', 'Seg']; track u) { <span><b>{{ u === 'Seg' ? secs() : '0' + ($index + 2) }}</b><small>{{ u }}</small></span> }</div>
                      <div class="inv__card"><b>Gutiérrez Coffee</b><small>Ver en Waze · Google Maps</small></div>
                      <div class="inv__card"><b>Código de vestuario</b><small>Colores pastel</small></div>
                      <div class="inv__card"><b>Ya confirmaron</b><small>Familia, abuelos y amigos ♥</small></div>
                      <span class="inv__btn inv__btn--solid">Confirmar asistencia</span>
                      <p class="inv__top">Estás invitado</p>
                      <div class="inv__env"><span class="inv__seal">J</span></div>
                    </div>
                  }
                  @default {
                    <div class="you">
                      <svg viewBox="0 0 100 100" class="you__star"><defs><linearGradient id="youS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fd8ff"/><stop offset=".5" stop-color="#4f7dff"/><stop offset="1" stop-color="#9b7bff"/></linearGradient></defs>
                        <path fill="url(#youS)" d="M50 4 C53 38 62 47 96 50 C62 53 53 62 50 96 C47 62 38 53 4 50 C38 47 47 38 50 4 Z"/></svg>
                      <b>Tu negocio</b><small>o tu evento, aquí</small>
                    </div>
                  }
                }
                <span class="shine" aria-hidden="true"></span>
              </div>
            </div>
          </div>
        }
      </div>

      <div class="info">
        @for (s of [current()]; track s.id) {
          <div class="info__in">
            <p class="info__kind">{{ s.kind }}</p>
            <h3>{{ s.name }}</h3>
            <p class="info__place"><app-icon name="pin" /> {{ s.place }}</p>
            <p class="info__text">{{ s.text }}</p>
            <div class="info__btns">
              @if (s.url) {
                <a class="pill pill--solid" [href]="s.url" target="_blank" rel="noopener">Verla en vivo <app-icon name="arrow" /></a>
                <span class="info__host">{{ s.host }}</span>
              } @else {
                <a class="pill pill--blue" [href]="waUrl" target="_blank" rel="noopener"><app-icon name="wa" /> Quiero la mía</a>
              }
            </div>
          </div>
        }
      </div>

      <div class="ctrl">
        <button type="button" (click)="go(active() - 1)" aria-label="Anterior"><app-icon name="arrow" class="flip" /></button>
        <div class="dots">
          @for (s of slides; track s.id; let i = $index) {
            <button type="button" [class.is-on]="active() === i" (click)="go(i)" [attr.aria-label]="'Ver ' + s.name">
              @if (active() === i && !paused()) { <i></i> }
            </button>
          }
        </div>
        <button type="button" (click)="go(active() + 1)" aria-label="Siguiente"><app-icon name="arrow" /></button>
      </div>
    </section>
  `,
  styles: `
    .cases { position: relative; padding: clamp(6rem, 13vw, 10rem) 0 clamp(5rem, 10vw, 8rem); overflow: hidden; isolation: isolate; }

    /* el cielo del banner */
    .sky { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
    .sky__a, .sky__b { position: absolute; inset: -50%; background-repeat: repeat; animation: drift 120s linear infinite; }
    .sky__a { background-image: radial-gradient(1.2px 1.2px at 20px 30px, #fff, transparent), radial-gradient(1px 1px at 120px 80px, #9db4ff, transparent),
      radial-gradient(1.4px 1.4px at 200px 160px, #2fd8ff, transparent), radial-gradient(1px 1px at 60px 190px, #fff, transparent); background-size: 240px 240px; opacity: .55; }
    .sky__b { background-image: radial-gradient(1.6px 1.6px at 50px 100px, #b9a6ff, transparent), radial-gradient(1px 1px at 300px 40px, #fff, transparent),
      radial-gradient(1.2px 1.2px at 180px 260px, #4f7dff, transparent); background-size: 380px 380px; opacity: .45; animation-duration: 200s; animation-direction: reverse; }
    .sky__glow { position: absolute; left: 50%; top: 52%; width: 1100px; height: 800px; margin: -400px 0 0 -550px; border-radius: 50%;
      background: radial-gradient(closest-side, rgba(79, 125, 255, .35), rgba(155, 123, 255, .16) 55%, transparent); animation: breathe 8s ease-in-out infinite; }
    @keyframes drift { to { transform: translate(240px, -240px); } }
    @keyframes breathe { 50% { transform: scale(1.12); opacity: .8; } }
    .cases::after { content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none;
      background: linear-gradient(#000, transparent 18%, transparent 62%, #000 96%); }

    /* escenario 3D */
    .stage { position: relative; height: 640px; margin-top: clamp(2.5rem, 5vw, 4rem); perspective: 1600px; outline: none; touch-action: pan-y; user-select: none; }
    .ring { position: absolute; left: 50%; top: 46%; width: 1000px; height: 260px; margin: -130px 0 0 -500px; border-radius: 50%;
      border: 1px solid rgba(155, 180, 255, .22); transform: rotateX(72deg); box-shadow: 0 0 60px rgba(79, 125, 255, .25), inset 0 0 60px rgba(79, 125, 255, .2); }
    .ring i { position: absolute; inset: -1px; border-radius: 50%; animation: orbit 9s linear infinite; }
    .ring i::before { content: ''; position: absolute; left: 50%; top: -5px; width: 10px; height: 10px; margin-left: -5px; border-radius: 50%; background: #2fd8ff; box-shadow: 0 0 20px 6px rgba(47, 216, 255, .8); }
    @keyframes orbit { to { transform: rotate(360deg); } }

    .slot { position: absolute; left: 50%; top: 0; width: 280px; margin-left: -140px; transform-style: preserve-3d;
      transition: transform .9s cubic-bezier(.2, .8, .2, 1), filter .9s, opacity .9s; cursor: pointer; filter: brightness(.45) blur(1.5px); }
    .slot.is-on { filter: none; cursor: default; }
    .slot.is-on .phone { animation: float 6s ease-in-out infinite; }
    @keyframes float { 50% { transform: translateY(-14px) rotate(-1deg); } }
    .phone { aspect-ratio: 9 / 19.2; padding: 10px; border-radius: 48px; background: linear-gradient(145deg, #3a3a40, #0f0f12 40%, #2a2a30);
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .16), 0 0 0 1.5px #000, 0 50px 100px -30px rgba(0, 0, 0, .9);
    }
    .slot::after { content: ""; position: absolute; left: 10%; right: 10%; bottom: -40px; height: 30px; border-radius: 50%; background: radial-gradient(closest-side, rgba(79, 125, 255, .45), transparent); filter: blur(6px); }
    .is-on .phone { box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .2), 0 0 0 1.5px #000, 0 50px 100px -30px rgba(0, 0, 0, .9), 0 0 120px -10px rgba(79, 125, 255, .75); }
    .screen { position: relative; height: 100%; overflow: hidden; border-radius: 39px; background: #000; }
    .screen::before { content: ''; position: absolute; top: 10px; left: 50%; width: 80px; height: 24px; margin-left: -40px; border-radius: 20px; background: #000; z-index: 3; }
    .shine { position: absolute; inset: 0; z-index: 2; pointer-events: none; background: linear-gradient(115deg, transparent 35%, rgba(255, 255, 255, .14) 45%, transparent 55%);
      background-size: 250% 100%; animation: shine 5s ease-in-out infinite; }
    @keyframes shine { from { background-position: 130% 0; } 60%, to { background-position: -30% 0; } }

    .feed { position: absolute; left: 0; top: 0; width: 100%; will-change: transform; }
    .feed--img { height: auto; animation: scrollfeed 32s ease-in-out infinite alternate; }
    @keyframes scrollfeed { 0%, 6% { transform: translateY(0); } 94%, 100% { transform: translateY(calc(-100% + 560px)); } }
    .slot:not(.is-on) .feed { animation-play-state: paused; }

    /* invitación: maqueta pastel, sin fotos */
    .inv { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 60px 14px 40px; overflow: hidden; text-align: center; color: #6b4a57;
      background: linear-gradient(#fdeef2, #f6e9ff 50%, #eaf3ff); animation: scrollinv 18s ease-in-out infinite alternate; }
    @keyframes scrollinv { 0%, 10% { transform: translateY(0); } 90%, 100% { transform: translateY(-48%); } }
    .inv__top { font: italic 600 15px Georgia, serif; color: #b57a8f; letter-spacing: .02em; }
    .inv__env { position: relative; flex: none; width: 82%; aspect-ratio: 3 / 2; border-radius: 10px; background: linear-gradient(160deg, #f8c9d6, #eaa9bd); box-shadow: 0 18px 30px -12px rgba(181, 122, 143, .6);
      &::before { content: ''; position: absolute; inset: 0 0 auto; height: 62%; background: linear-gradient(160deg, #fbd9e2, #f1b6c7); clip-path: polygon(0 0, 100% 0, 50% 100%); } }
    .inv__seal { position: absolute; left: 50%; top: 52%; z-index: 1; display: grid; place-items: center; width: 42px; height: 42px; margin: -21px; border-radius: 50%;
      background: radial-gradient(circle at 35% 30%, #e78aa7, #b4486b); color: #fff; font: italic 700 18px Georgia, serif; box-shadow: 0 4px 10px rgba(0, 0, 0, .2); animation: seal 3s ease-in-out infinite; }
    @keyframes seal { 50% { transform: scale(1.08); } }
    .inv__name { font: italic 600 38px/1 Georgia, serif; color: #8a4f66; }
    .inv__sub { font-size: 11px; letter-spacing: .12em; text-transform: uppercase; }
    .inv__btn { padding: 9px 16px; border-radius: 99px; border: 1px solid #e3b3c3; font-size: 12px; font-weight: 600; }
    .inv__btn--solid { background: #c76a8a; color: #fff; border: 0; }
    .inv__count { display: flex; gap: 5px; width: 100%; span { flex: 1; min-width: 0; display: grid; padding: 8px 0; border-radius: 12px; background: #fff; box-shadow: 0 6px 14px -8px rgba(138, 79, 102, .4); }
      b { font-size: 18px; color: #8a4f66; } small { font-size: 9px; text-transform: uppercase; letter-spacing: .1em; } }
    .inv__card { width: 100%; padding: 10px 8px; border-radius: 16px; background: rgba(255, 255, 255, .75); b { display: block; font-size: 13px; color: #8a4f66; } small { font-size: 10.5px; } }

    .you { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 6px; text-align: center;
      background: radial-gradient(60% 45% at 50% 42%, rgba(79, 125, 255, .35), transparent 70%), #05050a;
      b { font-size: 24px; letter-spacing: -.04em; } small { color: var(--muted); } }
    .you__star { width: 90px; height: 90px; margin-bottom: 10px; filter: drop-shadow(0 0 30px rgba(79, 125, 255, .9)); animation: orbit 12s linear infinite; }

    /* texto del caso activo */
    .info { display: grid; justify-items: center; min-height: 260px; margin-top: 1rem; padding: 0 1.25rem; text-align: center; }
    .info__in { display: grid; justify-items: center; animation: infoin .7s var(--ease) both; }
    @keyframes infoin { from { opacity: 0; transform: translateY(20px); filter: blur(8px); } }
    .info__kind { color: var(--c2); font-weight: 600; }
    h3 { margin: .3rem 0 .3rem; font-size: clamp(2rem, 4.4vw, 3.2rem); }
    .info__place { display: flex; align-items: center; gap: .35rem; color: var(--muted); }
    .info__text { margin-top: .9rem; max-width: 52ch; color: var(--muted); font-size: 1.05rem; }
    .info__btns { display: flex; align-items: center; gap: 1rem; margin-top: 1.6rem; flex-wrap: wrap; justify-content: center; }
    .info__host { color: var(--dim); font-size: .85rem; }

    .ctrl { display: flex; align-items: center; justify-content: center; gap: 1.2rem; margin-top: 1rem; }
    .ctrl > button { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; border: 1px solid var(--line); background: rgba(255, 255, 255, .05);
      color: var(--ink); font-size: 1.1rem; backdrop-filter: blur(10px); transition: background .2s, transform .2s; cursor: pointer; }
    .ctrl > button:hover { background: rgba(255, 255, 255, .12); transform: scale(1.06); }
    .flip { transform: rotate(180deg); }
    .dots { display: flex; gap: .5rem; }
    .dots button { position: relative; width: 8px; height: 8px; padding: 0; border: 0; border-radius: 99px; background: #3a3a40; overflow: hidden; cursor: pointer; transition: width .5s var(--ease); }
    .dots .is-on { width: 44px; background: #3a3a40; }
    .dots .is-on i { position: absolute; inset: 0; background: var(--grad); transform-origin: left; animation: timer 7s linear both; }
    .dots .is-on:not(:has(i)) { background: var(--ink); }
    @keyframes timer { from { transform: scaleX(0); } }

    @media (max-width: 760px) {
      .stage { height: 520px; }
      .slot { width: 230px; margin-left: -115px; }
      .ring { width: 620px; margin-left: -310px; }
      @keyframes scrollfeed { 0%, 6% { transform: translateY(0); } 94%, 100% { transform: translateY(calc(-100% + 460px)); } }
    }
    @media (prefers-reduced-motion: reduce) { .feed, .slot .phone, .ring i, .sky__a, .sky__b { animation: none !important; } }
  `,
})
export class Cases {
  protected readonly slides: Slide[] = [
    ...CASES,
    { id: 'you', kind: 'Próximo caso', name: 'El tuyo', place: 'Colombia', text: 'Restaurante, bar, café, cumpleaños, boda o XV años. Te mostramos cómo quedaría antes de pagar.' },
  ];
  protected readonly waUrl = wa('¡Hola Estelaria! ✨ Quiero ser el próximo caso.');
  protected readonly active = signal(0);
  protected readonly paused = signal(false);
  protected readonly current = computed(() => this.slides[this.active()]);
  protected readonly secs = signal('48');
  private readonly small = signal(false);
  dragX: number | null = null;

  constructor() {
    let timer: ReturnType<typeof setInterval> | undefined;
    afterNextRender(() => {
      const mq = window.matchMedia('(max-width: 760px)');
      this.small.set(mq.matches);
      mq.addEventListener('change', (e) => this.small.set(e.matches));
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let tick = 0;
      timer = setInterval(() => {
        this.secs.set(String(59 - (new Date().getSeconds())).padStart(2, '0'));
        if (reduced || this.paused()) { tick = 0; return; }
        if (++tick >= 7) { tick = 0; this.go(this.active() + 1); }
      }, 1000);
    });
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected abs(n: number) {
    return Math.abs(n);
  }

  /** Posición 3D de cada celular según su distancia al activo (en círculo). */
  protected pose(i: number) {
    const n = this.slides.length;
    let d = i - this.active();
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    const gap = this.small() ? 150 : 330;
    const a = Math.abs(d);
    return `translate3d(${d * gap}px, ${a * 30}px, ${-a * 320}px) rotateY(${-d * 34}deg) scale(${1 - a * 0.08})`;
  }

  go(i: number) {
    const n = this.slides.length;
    this.active.set(((i % n) + n) % n);
  }

  down(e: PointerEvent) {
    this.dragX = e.clientX;
  }

  up(e: PointerEvent) {
    if (this.dragX === null) return;
    const dx = e.clientX - this.dragX;
    this.dragX = null;
    if (Math.abs(dx) > 40) this.go(this.active() + (dx < 0 ? 1 : -1));
  }
}
