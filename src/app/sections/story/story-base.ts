import { afterNextRender, computed, DestroyRef, Directive, ElementRef, inject, signal } from '@angular/core';

/**
 * Sección "fija con scroll" estilo Apple: la sección mide varias pantallas,
 * el contenido se queda pegado y `progress` va de 0 a 1 mientras bajas.
 * `step` dice qué pantalla del celular mostrar.
 */
@Directive()
export abstract class StoryBase {
  abstract readonly steps: { title: string; text: string }[];

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  /** 0 → 1 a lo largo de la sección. */
  protected readonly progress = signal(0);
  protected readonly step = computed(() => Math.min(this.steps.length - 1, Math.floor(this.progress() * this.steps.length)));
  /** Giro del celular según el avance. */
  protected readonly phoneTransform = computed(() => {
    const p = this.progress();
    const ry = -24 + p * 48;
    const rx = 8 - Math.sin(p * Math.PI) * 8;
    return `perspective(1400px) rotateY(${ry}deg) rotateX(${rx}deg)`;
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.host.nativeElement.querySelector<HTMLElement>('.story') ?? this.host.nativeElement;
      let raf = 0;
      const update = () => {
        raf = 0;
        const r = el.getBoundingClientRect();
        const total = r.height - window.innerHeight;
        this.progress.set(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0);
      };
      const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      update();
      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        cancelAnimationFrame(raf);
      });
    });
  }
}
