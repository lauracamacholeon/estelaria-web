import { afterNextRender, DestroyRef, Directive, ElementRef, inject, input, output } from '@angular/core';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Aparece suave al entrar en pantalla. <div appReveal> o <div [appReveal]="120"> (retraso en ms). */
@Directive({ selector: '[appReveal]' })
export class Reveal {
  readonly appReveal = input<number | ''>('');
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterNextRender(() => {
      const node = this.el.nativeElement;
      if (!('IntersectionObserver' in window) || reduced()) return;
      if (node.getBoundingClientRect().top < window.innerHeight * 0.92) return; // ya visible: no lo escondemos
      node.classList.add('reveal');
      node.style.transitionDelay = `${Number(this.appReveal()) || 0}ms`;
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            node.classList.add('is-in');
            io.disconnect();
          }
        },
        { rootMargin: '0px 0px -10% 0px' },
      );
      io.observe(node);
    });
  }
}

/** Inclina el elemento en 3D siguiendo el mouse y mueve una luz (--mx, --my). */
@Directive({ selector: '[appTilt]' })
export class Tilt {
  /** Grados máximos de inclinación. */
  readonly appTilt = input<number | ''>('');
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const node = this.el.nativeElement;
      if (reduced() || !window.matchMedia('(hover: hover)').matches) return;
      const max = Number(this.appTilt()) || 8;
      node.style.transition = 'transform .35s cubic-bezier(.2,.8,.2,1)';
      node.style.transformStyle = 'preserve-3d';
      let frame = 0;

      const move = (e: PointerEvent) => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const r = node.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          node.style.transform = `perspective(900px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg)`;
          node.style.setProperty('--mx', `${x * 100}%`);
          node.style.setProperty('--my', `${y * 100}%`);
        });
      };
      const leave = () => {
        cancelAnimationFrame(frame);
        node.style.transform = '';
      };
      node.addEventListener('pointermove', move);
      node.addEventListener('pointerleave', leave);
      destroyRef.onDestroy(() => {
        node.removeEventListener('pointermove', move);
        node.removeEventListener('pointerleave', leave);
      });
    });
  }
}

/** Avisa cuando el elemento pasa por el centro de la pantalla. <li (appCenter)="active.set(i)"> */
@Directive({ selector: '[appCenter]' })
export class Center {
  readonly appCenter = output<void>();
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (!('IntersectionObserver' in window)) return;
      const io = new IntersectionObserver(
        (entries) => entries.some((e) => e.isIntersecting) && this.appCenter.emit(),
        { rootMargin: '-45% 0px -45% 0px' },
      );
      io.observe(this.el.nativeElement);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }
}

/** Botón "magnético": se acerca un poco al cursor. */
@Directive({ selector: '[appMagnet]' })
export class Magnet {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const node = this.el.nativeElement;
      if (reduced() || !window.matchMedia('(hover: hover)').matches) return;
      const move = (e: PointerEvent) => {
        const r = node.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        node.style.transform = `translate(${x * 0.18}px, ${y * 0.28}px)`;
      };
      const leave = () => (node.style.transform = '');
      node.addEventListener('pointermove', move);
      node.addEventListener('pointerleave', leave);
      destroyRef.onDestroy(() => {
        node.removeEventListener('pointermove', move);
        node.removeEventListener('pointerleave', leave);
      });
    });
  }
}

/** Cuenta desde 0 hasta el número cuando aparece en pantalla. <span [appCount]="590000">$590.000</span> */
@Directive({ selector: '[appCount]' })
export class Count {
  readonly appCount = input.required<number>();
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    const fmt = (n: number) => '$' + Math.round(n).toLocaleString('es-CO');
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const node = this.el.nativeElement;
      const target = this.appCount();
      if (reduced() || !('IntersectionObserver' in window)) return;
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now(), dur = 1400;
        const step = (now: number) => {
          const k = Math.min(1, (now - t0) / dur);
          node.textContent = fmt(target * (1 - Math.pow(1 - k, 4)));
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, { threshold: 0.6 });
      io.observe(node);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }
}
