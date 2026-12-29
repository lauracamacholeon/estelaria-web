import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { wa } from '../../data/site';
import { Icon } from '../../shared/icon';

const EVENT = Date.parse('2027-04-17T16:00:00-05:00');

/** Producto 2: la tarjeta de invitación. Carrusel de 4 pantallas: solo avanza con las flechas, los puntos o deslizando. */
@Component({
  selector: 'app-invite-story',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  styleUrls: ['./story.scss'],
  host: { style: '--tone: #9b7bff; --tone-soft: rgba(155, 123, 255, .26)' },
  template: `
    <section id="invitacion" class="story">
      <div class="sky" aria-hidden="true"><i class="sky__a"></i><i class="sky__b"></i><i class="sky__glow"></i></div>
      <div class="story__stage">
        <div class="story__copy">
          <p class="story__eyebrow">Tarjeta de invitación</p>
          <div class="story__texts" aria-live="polite">
            @for (s of steps; track s.title; let i = $index) {
              <div class="story__text" [class.is-on]="step() === i" [attr.aria-hidden]="step() !== i">
                <h2>{{ s.title }}</h2>
                <p>{{ s.text }}</p>
              </div>
            }
          </div>
          <div class="ctrl">
            <button type="button" (click)="go(step() - 1)" [disabled]="step() === 0" aria-label="Anterior"><app-icon name="arrow" class="flip" /></button>
            <span class="ctrl__n"><b>{{ step() + 1 }}</b> / {{ steps.length }}</span>
            <button type="button" (click)="go(step() + 1)" [disabled]="step() === steps.length - 1" aria-label="Siguiente"><app-icon name="arrow" /></button>
          </div>
          <div class="dots">
            @for (s of steps; track s.title; let i = $index) { <button type="button" [class.is-on]="step() === i" (click)="go(i)" [attr.aria-label]="'Paso ' + (i + 1)"></button> }
          </div>
          <a class="pill pill--blue story__cta" [href]="waUrl" target="_blank" rel="noopener">Quiero mi tarjeta <app-icon name="arrow" /></a>
        </div>

        <div class="device-wrap">
          <div class="orbit" aria-hidden="true"><i></i></div>
          <div class="device-float">
          <div class="device" [style.transform]="pose()" (pointerdown)="down($event)" (pointerup)="up($event)" (pointercancel)="dragX = null">
          <span class="shine" [class.go]="shine()" aria-hidden="true"></span>
          <div class="device__screen paper">
            <!-- 1 y 2: el sobre, cerrado y luego abierto -->
            <div class="screen s-env" [class.is-on]="step() <= 1" [class.is-past]="step() > 1" [class.is-open]="step() === 1" (click)="step() === 0 && go(1)">
              <p class="hello">Para ti, con cariño</p>
              <p class="who">Familia Pérez · 4 cupos</p>
              <div class="env">
                <span class="env__back"></span>
                <span class="env__card"><b>S</b><small>Mis XV años</small></span>
                <span class="env__front"></span>
                <span class="env__flap"></span>
                <span class="env__seal">S</span>
              </div>
              <p class="tap">Toca el sobre para abrir</p>
            </div>

            <!-- 3: cuenta regresiva -->
            <div class="screen s-card" [class.is-on]="step() === 2" [class.is-past]="step() > 2">
              <p class="pre">Mis XV años</p>
              <h3 class="name">Sofía</h3>
              <p class="date">Sábado 17 de abril · 4:00 p. m.</p>
              <div class="count">
                <span><b>{{ left()?.d ?? '--' }}</b><small>días</small></span>
                <span><b>{{ left()?.h ?? '--' }}</b><small>horas</small></span>
                <span><b>{{ left()?.m ?? '--' }}</b><small>min</small></span>
                <span><b>{{ left()?.s ?? '--' }}</b><small>seg</small></span>
              </div>
              <div class="place"><b>Salón Las Acacias</b><small>Ver en Waze · Google Maps</small></div>
              <div class="music"><i></i><i></i><i></i><i></i> Sonando: nuestra canción</div>
            </div>

            <!-- 4: confirmados -->
            <div class="screen s-rsvp" [class.is-on]="step() === 3">
              <p class="pre">Ya confirmaron</p>
              <h3 class="name">12 invitados</h3>
              @for (g of guests; track g; let i = $index) {
                <div class="guest" [style.animation-delay]="i * 120 + 'ms'"><span>{{ g[0] }}</span>{{ g }}<em>✓</em></div>
              }
              <div class="form"><span>Tu nombre</span><span>Personas · 2</span></div>
              <span class="btn">Confirmar asistencia</span>
            </div>
          </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .paper { background: radial-gradient(80% 50% at 50% 0%, #1c1830, transparent 70%), #0d0b16; }
    .screen { text-align: center; }
    .hello { margin-top: 2.6rem; font-family: Georgia, serif; font-style: italic; font-size: 1.35rem; color: #e9e3ff; }
    .who { margin-top: .3rem; font-size: .62rem; letter-spacing: .18em; text-transform: uppercase; color: #8b84a8; }
    .tap { margin-top: 2.2rem; font-size: .6rem; letter-spacing: .22em; text-transform: uppercase; color: #8b84a8; transition: opacity .4s; }
    .s-env.is-open .tap { opacity: 0; }

    .env { position: relative; width: 220px; height: 146px; margin: 2.2rem auto 0; perspective: 800px; }
    .env__back { position: absolute; inset: 0; border-radius: 8px; background: #2a2446; }
    .env__card { position: absolute; left: 14px; right: 14px; top: 10px; height: 118px; border-radius: 6px; background: #f6f4ff;
      display: grid; place-content: center; gap: .1rem; transition: transform 1s var(--ease) .35s;
      b { font-family: Georgia, serif; font-style: italic; font-weight: 400; font-size: 2rem; color: #5b45c9; } small { font-size: .55rem; letter-spacing: .2em; text-transform: uppercase; color: #8b7ad8; } }
    .env__front { position: absolute; inset: 0; border-radius: 8px; background: linear-gradient(160deg, #3b3266, #2a2446); clip-path: polygon(0 0, 50% 55%, 100% 0, 100% 100%, 0 100%); z-index: 2; }
    .env__flap { position: absolute; left: 0; right: 0; top: 0; height: 84px; z-index: 3; transform-origin: top; transition: transform .8s var(--ease), z-index 0s .4s;
      background: linear-gradient(180deg, #4a3f80, #352d63); clip-path: polygon(0 0, 100% 0, 50% 100%); }
    .env__seal { position: absolute; left: 50%; top: 64px; width: 40px; height: 40px; margin-left: -20px; z-index: 4; border-radius: 50%;
      display: grid; place-items: center; font-family: Georgia, serif; font-style: italic; color: #fff;
      background: radial-gradient(circle at 35% 30%, #b9a6ff, #6a4df0); box-shadow: 0 4px 14px rgba(0, 0, 0, .5), 0 0 30px rgba(155, 123, 255, .6); transition: opacity .4s, transform .4s; }
    .s-env.is-open .env__flap { transform: rotateX(180deg); z-index: 1; }
    .s-env.is-open .env__seal { opacity: 0; transform: scale(.6); }
    .s-env.is-open .env__card { transform: translateY(-70px); z-index: 2; }
    .s-env .env { animation: bob 4s ease-in-out infinite; }

    .pre { margin-top: 1.6rem; font-size: .6rem; letter-spacing: .3em; text-transform: uppercase; color: #a796ff; }
    .name { margin-top: .3rem; font-family: Georgia, serif; font-style: italic; font-weight: 400; font-size: 2.6rem; letter-spacing: -.02em; color: #f6f4ff; }
    .date { font-size: .7rem; color: #8b84a8; }
    .count { display: grid; grid-template-columns: repeat(4, 1fr); gap: .35rem; margin: 1.3rem 0;
      span { display: grid; padding: .6rem 0; border-radius: 12px; background: rgba(255, 255, 255, .05); border: 1px solid rgba(255, 255, 255, .08); }
      b { font-size: 1.35rem; letter-spacing: -.03em; font-variant-numeric: tabular-nums; } small { font-size: .52rem; text-transform: uppercase; letter-spacing: .1em; color: #8b84a8; } }
    .place { display: grid; gap: .1rem; padding: .7rem; border-radius: 14px; background: rgba(255, 255, 255, .05); b { font-size: .8rem; } small { font-size: .64rem; color: #a796ff; } }
    .music { display: flex; align-items: end; justify-content: center; gap: 2px; margin-top: 1rem; font-size: .64rem; color: #8b84a8;
      i { width: 3px; height: 12px; border-radius: 2px; background: #a796ff; animation: eq .9s ease-in-out infinite; }
      i:nth-child(2) { animation-delay: -.3s; } i:nth-child(3) { animation-delay: -.6s; } i:nth-child(4) { animation-delay: -.15s; margin-right: .4rem; } }

    .guest { display: flex; align-items: center; gap: .55rem; padding: .55rem .6rem; margin-top: .45rem; border-radius: 12px; background: rgba(255, 255, 255, .05); text-align: left; font-size: .76rem;
      span { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: linear-gradient(135deg, #a796ff, #4f7dff); font-weight: 700; font-size: .7rem; }
      em { margin-left: auto; font-style: normal; color: #34d399; } }
    .s-rsvp.is-on .guest { animation: pop .5s var(--ease) both; }
    .form { display: grid; grid-template-columns: 1.4fr 1fr; gap: .35rem; margin-top: 1rem;
      span { padding: .55rem; border-radius: 10px; border: 1px solid rgba(255, 255, 255, .12); font-size: .64rem; color: #8b84a8; text-align: left; } }
    .btn { position: absolute; left: 16px; right: 16px; bottom: 16px; display: grid; place-items: center; height: 46px; border-radius: 999px; background: #9b7bff; color: #fff; font-weight: 700; font-size: .74rem; letter-spacing: .06em; text-transform: uppercase; }

    @keyframes bob { 0%, 100% { translate: 0 0; } 50% { translate: 0 -8px; } }
    @keyframes eq { 0%, 100% { height: 4px; } 50% { height: 14px; } }
    @keyframes pop { from { opacity: 0; transform: translateY(14px); } }
  `,
})
export class InviteStory {
  protected readonly step = signal(0);
  protected readonly shine = signal(false);
  dragX: number | null = null;
  /** Pose 3D del celular en cada paso. */
  protected readonly pose = computed(() => {
    const p = [[-18, 6], [-6, 2], [6, 2], [18, 6]][this.step()];
    return `perspective(1400px) rotateY(${p[0]}deg) rotateX(${p[1]}deg)`;
  });
  readonly steps = [
    { title: 'Llega en un sobre.', text: 'Con el sello de tu inicial y el nombre de cada invitado.' },
    { title: 'Se abre como magia.', text: 'Un toque y la tarjeta sale del sobre. Así empieza la emoción.' },
    { title: 'Cuenta los días contigo.', text: 'Cuenta regresiva, el lugar con Waze y Google Maps, y tu canción.' },
    { title: 'Y sabes quién va.', text: 'Cada invitado confirma con su nombre y cuántos van. Tú ves la lista al instante.' },
  ];
  protected readonly waUrl = wa('¡Hola Estelaria! ✨ Quiero una tarjeta de invitación para mi evento.');
  protected readonly guests = ['Mateo y Laura', 'Valentina', 'Familia Gómez'];

  private readonly now = signal<number | null>(null);
  protected readonly left = computed(() => {
    const now = this.now();
    if (now === null) return null;
    const ms = Math.max(0, EVENT - now);
    const pad = (n: number) => String(n).padStart(2, '0');
    return { d: String(Math.floor(ms / 864e5)), h: pad(Math.floor(ms / 36e5) % 24), m: pad(Math.floor(ms / 6e4) % 60), s: pad(Math.floor(ms / 1e3) % 60) };
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.now.set(Date.now());
      const id = setInterval(() => this.now.set(Date.now()), 1000);
      destroyRef.onDestroy(() => clearInterval(id));
    });
  }

  go(i: number) {
    const n = Math.min(this.steps.length - 1, Math.max(0, i));
    if (n === this.step()) return;
    this.step.set(n);
    this.shine.set(false);
    requestAnimationFrame(() => this.shine.set(true));
  }

  down(e: PointerEvent) {
    this.dragX = e.clientX;
  }

  up(e: PointerEvent) {
    if (this.dragX === null) return;
    const dx = e.clientX - this.dragX;
    this.dragX = null;
    if (Math.abs(dx) > 40) this.go(this.step() + (dx < 0 ? 1 : -1));
  }
}
