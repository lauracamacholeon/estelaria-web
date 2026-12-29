import {
  afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, signal, viewChild, viewChildren,
} from '@angular/core';
import { Icon } from '../../shared/icon';
import { GalaxyHandle } from './galaxy';

const WORDS = ['restaurantes', 'cafés', 'bares', 'heladerías', 'cumpleaños', 'bodas', 'XV años', 'baby showers'];

@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly cards = viewChildren<ElementRef<HTMLElement>>('card');
  protected readonly ready = signal(false);
  private readonly wordIndex = signal(0);
  protected readonly word = computed(() => WORDS[this.wordIndex() % WORDS.length]);

  constructor() {
    let handle: GalaxyHandle | undefined;
    let alive = true;
    let raf = 0;
    let timer: ReturnType<typeof setInterval> | undefined;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = e.clientX / window.innerWidth - 0.5;
      pointer.ty = e.clientY / window.innerHeight - 0.5;
    };

    afterNextRender(async () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduced) timer = setInterval(() => this.wordIndex.update((i) => i + 1), 2200);
      window.addEventListener('pointermove', onPointer, { passive: true });
      this.orbit(reduced, pointer, (id) => (raf = id));

      try {
        const { startGalaxy } = await import('./galaxy');
        if (!alive) return;
        handle = await startGalaxy(this.canvas().nativeElement);
        this.ready.set(true);
      } catch {
        /* sin WebGL: queda el brillo de fondo */
      }
    });
    inject(DestroyRef).onDestroy(() => {
      alive = false;
      cancelAnimationFrame(raf);
      clearInterval(timer);
      window.removeEventListener('pointermove', onPointer);
      handle?.destroy();
    });
  }

  /** Mueve las tarjetas en una órbita elíptica alrededor de la estrella.
   *  Las que pasan por detrás bajan de capa y quedan detrás del 3D. */
  private orbit(reduced: boolean, pointer: { x: number; y: number; tx: number; ty: number }, setRaf: (id: number) => void) {
    const els = this.cards().map((c) => c.nativeElement);
    const n = els.length;
    const t0 = performance.now();
    const step = () => {
      if (!reduced) setRaf(requestAnimationFrame(step));
      if (window.scrollY > window.innerHeight * 1.1) return;
      const w = window.innerWidth, h = window.innerHeight;
      const small = w < 760;
      const rx = small ? w * 0.3 : Math.min(w * 0.37, 560);
      const ry = small ? 70 : Math.min(h * 0.13, 110);
      const t = reduced ? 0 : (performance.now() - t0) / 1000;
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      const scroll = Math.min(window.scrollY / h, 1);
      els.forEach((el, i) => {
        const a = (i / n) * Math.PI * 2 + t * 0.16 + scroll * 1.5;
        const z = Math.cos(a); // 1 delante, -1 detrás
        const x = Math.sin(a) * rx + pointer.x * 40 * (z + 1.4);
        const y = z * ry - pointer.y * 30 * (z + 1.4) - scroll * h * 0.25;
        const s = (small ? 0.52 : 0.82) + (z + 1) * (small ? 0.08 : 0.14);
        const behind = z < -0.05;
        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)}) rotateY(${(-Math.sin(a) * 18).toFixed(1)}deg)`;
        el.style.opacity = (0.35 + (z + 1) * 0.325).toFixed(3);
        el.style.filter = behind ? `blur(${((-z) * 2.5).toFixed(1)}px)` : 'none';
        el.style.zIndex = behind ? '-3' : String(1 + Math.round(z * 10));
      });
    };
    step();
  }
}
