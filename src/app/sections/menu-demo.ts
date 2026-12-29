import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { wa } from '../data/site';
import { Icon } from '../shared/icon';
import { Reveal } from '../shared/motion';

type Cat = 'burger' | 'side' | 'drink';
interface Product { id: string; cat: Cat; name: string; desc: string; price: number; img: string; tag?: string }
interface Option { label: string; add: number }
interface Line { key: string; product: Product; size: Option; extras: Option[]; qty: number; unit: number }

const PRODUCTS: Product[] = [
  { id: 'doble', cat: 'burger', name: 'Nova Doble', desc: 'Dos carnes smash, cheddar fundido, pepinillos y salsa de la casa.', price: 24000, img: 'demo/doble.webp', tag: 'La más pedida' },
  { id: 'clasica', cat: 'burger', name: 'Nova Clásica', desc: 'Carne 150 g, cheddar, lechuga, tomate y cebolla morada.', price: 18000, img: 'demo/clasica.webp' },
  { id: 'bbq', cat: 'burger', name: 'Galaxia BBQ', desc: 'Tocineta crocante, cebolla caramelizada y BBQ ahumada.', price: 27000, img: 'demo/bbq.webp', tag: 'Nueva' },
  { id: 'papas', cat: 'side', name: 'Papas Nova', desc: 'Papas a la francesa con sal marina y finas hierbas.', price: 9000, img: 'demo/papas.webp' },
  { id: 'limonada', cat: 'drink', name: 'Limonada de coco', desc: 'Cremosa, con hielo, limón y hierbabuena.', price: 8000, img: 'demo/limonada.webp' },
  { id: 'malteada', cat: 'drink', name: 'Malteada Cósmica', desc: 'Chocolate, crema chantilly y cereza.', price: 12000, img: 'demo/malteada.webp' },
];
const SIZES: Record<Cat, Option[]> = {
  burger: [{ label: 'Sencilla', add: 0 }, { label: 'Doble', add: 6000 }, { label: 'Triple', add: 11000 }],
  side: [{ label: 'Personal', add: 0 }, { label: 'Para compartir', add: 5000 }],
  drink: [{ label: '12 oz', add: 0 }, { label: '16 oz', add: 3000 }],
};
const EXTRAS: Record<Cat, Option[]> = {
  burger: [{ label: 'Tocineta', add: 4000 }, { label: 'Queso extra', add: 3000 }, { label: 'Huevo frito', add: 2500 }],
  side: [{ label: 'Queso fundido', add: 4000 }, { label: 'Salsa de ajo', add: 1500 }],
  drink: [{ label: 'Extra hielo', add: 0 }, { label: 'Sin azúcar', add: 0 }],
};
const CATS: { id: Cat | 'all'; label: string }[] = [
  { id: 'all', label: 'Todo' }, { id: 'burger', label: 'Hamburguesas' }, { id: 'side', label: 'Acompañantes' }, { id: 'drink', label: 'Bebidas' },
];
const STEPS = [
  { t: 'Elige un producto', d: 'Toca cualquier hamburguesa.' },
  { t: 'Ármala a tu gusto', d: 'Tamaño, adicionales y cantidad.' },
  { t: 'Revisa tu carrito', d: 'Domicilio o recoger, y cómo pagas.' },
  { t: 'Envía a WhatsApp', d: 'El pedido le llega listo al negocio.' },
];

export const money = (n: number) => '$' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** Producto 1: la carta digital, pero de verdad. Una mini app que se puede usar. */
@Component({
  selector: 'app-menu-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, Reveal],
  host: { '(pointermove)': 'tilt($event)', '(pointerleave)': 'rx.set(0); ry.set(0)' },
  template: `
    <section id="carta" class="demo">
      <span class="demo__glow" aria-hidden="true"></span>
      <div class="demo__copy" appReveal>
        <p class="demo__eyebrow">Carta digital · Pruébala</p>
        <h2>Tócala.<br /><span class="grad">Es de verdad.</span></h2>
        <p class="demo__lead">Así se ve la carta que le hacemos a tu negocio. Pide algo y mira cómo llega el pedido.</p>
        <ol class="steps">
          @for (s of steps; track s.t; let i = $index) {
            <li [class.is-on]="step() === i" [class.is-done]="step() > i">
              <span class="steps__n">@if (step() > i) { <app-icon name="check" /> } @else { {{ i + 1 }} }</span>
              <div><b>{{ s.t }}</b><small>{{ s.d }}</small></div>
            </li>
          }
        </ol>
        <a class="pill pill--blue" [href]="waUrl" target="_blank" rel="noopener">Quiero una así <app-icon name="arrow" /></a>
      </div>

      <div class="phone-wrap" appReveal>
        <div class="phone" [style.transform]="'perspective(1400px) rotateY(' + ry() + 'deg) rotateX(' + rx() + 'deg)'">
          <div class="screen">

            <!-- ===== carta ===== -->
            <div class="view" [class.is-on]="view() === 'menu'">
              <header class="app-head">
                <span class="app-logo">N</span>
                <div class="app-name"><b>Nova Burger</b><small><i class="live-dot"></i> Abierto · domicilios</small></div>
                <button type="button" class="cart-btn" [class.bump]="bump()" (click)="go('cart')" aria-label="Ver carrito">
                  <app-icon name="bag" />@if (count()) { <span class="badge">{{ count() }}</span> }
                </button>
              </header>
              <div class="scroll">
                <button type="button" class="feat" (click)="open(products[0])">
                  <img [src]="products[0].img" alt="Nova Doble" width="512" height="512" />
                  <span class="feat__tag">★ La más pedida</span>
                  <span class="feat__txt"><b>Nova Doble</b><small>{{ money(products[0].price) }}</small></span>
                </button>
                <div class="chips" role="tablist">
                  @for (c of cats; track c.id) {
                    <button type="button" role="tab" [class.on]="cat() === c.id" [attr.aria-selected]="cat() === c.id" (click)="cat.set(c.id)">{{ c.label }}</button>
                  }
                </div>
                <div class="grid">
                  @for (p of shown(); track p.id) {
                    <button type="button" class="card" (click)="open(p)">
                      <span class="card__img"><img [src]="p.img" [alt]="p.name" width="512" height="512" loading="lazy" /></span>
                      @if (p.tag) { <span class="card__tag">{{ p.tag }}</span> }
                      <b>{{ p.name }}</b>
                      <span class="card__row"><em>{{ money(p.price) }}</em><span class="card__add"><app-icon name="plus" /></span></span>
                    </button>
                  }
                </div>
              </div>
              @if (count()) {
                <button type="button" class="floatbar" (click)="go('cart')">
                  <span class="floatbar__n">{{ count() }}</span> Ver pedido <b>{{ money(total()) }}</b>
                </button>
              }
            </div>

            <!-- ===== ficha del producto ===== -->
            <div class="sheet-bg" [class.is-on]="!!sel()" (click)="sel.set(null)"></div>
            <div class="sheet" [class.is-on]="!!sel()">
              @if (sel(); as p) {
                <button type="button" class="sheet__x" (click)="sel.set(null)" aria-label="Cerrar"><app-icon name="close" /></button>
                <div class="sheet__img"><img [src]="p.img" [alt]="p.name" width="512" height="512" /></div>
                <div class="sheet__body">
                  <b class="sheet__name">{{ p.name }}</b>
                  <p class="sheet__desc">{{ p.desc }}</p>
                  <p class="label">Tamaño</p>
                  <div class="seg">
                    @for (o of sizes(); track o.label; let i = $index) {
                      <button type="button" [class.on]="size() === i" (click)="size.set(i)">{{ o.label }}@if (o.add) { <small>+{{ money(o.add) }}</small> }</button>
                    }
                  </div>
                  <p class="label">Adicionales</p>
                  @for (o of extras(); track o.label; let i = $index) {
                    <button type="button" class="opt" [class.on]="picked().has(i)" (click)="toggle(i)">
                      <i><app-icon name="check" /></i>{{ o.label }}<em>{{ o.add ? '+' + money(o.add) : 'Gratis' }}</em>
                    </button>
                  }
                </div>
                <div class="sheet__foot">
                  <div class="qty">
                    <button type="button" (click)="qty.set(qty() > 1 ? qty() - 1 : 1)" aria-label="Menos"><app-icon name="minus" /></button>
                    <b>{{ qty() }}</b>
                    <button type="button" (click)="qty.set(qty() + 1)" aria-label="Más"><app-icon name="plus" /></button>
                  </div>
                  <button type="button" class="cta" (click)="add()">Agregar · {{ money(lineTotal()) }}</button>
                </div>
              }
            </div>

            <!-- ===== carrito ===== -->
            <div class="view" [class.is-on]="view() === 'cart'">
              <header class="app-head">
                <button type="button" class="back" (click)="go('menu')" aria-label="Volver"><app-icon name="arrow" /></button>
                <div class="app-name"><b>Tu pedido</b><small>{{ count() }} producto{{ count() === 1 ? '' : 's' }}</small></div>
              </header>
              <div class="scroll">
                @for (l of cart(); track l.key) {
                  <div class="line">
                    <img [src]="l.product.img" alt="" width="512" height="512" />
                    <div class="line__txt">
                      <b>{{ l.product.name }}</b>
                      <small>{{ l.size.label }}@for (e of l.extras; track e.label) { · {{ e.label }} }</small>
                      <em>{{ money(l.unit * l.qty) }}</em>
                    </div>
                    <div class="qty qty--sm">
                      <button type="button" (click)="bumpQty(l.key, -1)" aria-label="Menos"><app-icon name="minus" /></button>
                      <b>{{ l.qty }}</b>
                      <button type="button" (click)="bumpQty(l.key, 1)" aria-label="Más"><app-icon name="plus" /></button>
                    </div>
                  </div>
                } @empty {
                  <p class="empty">Tu carrito está vacío.<br /><button type="button" (click)="go('menu')">Ver la carta</button></p>
                }
                @if (cart().length) {
                  <p class="label">Entrega</p>
                  <div class="seg">
                    <button type="button" [class.on]="delivery()" (click)="delivery.set(true)">Domicilio <small>+$4.000</small></button>
                    <button type="button" [class.on]="!delivery()" (click)="delivery.set(false)">Recoger</button>
                  </div>
                  <p class="label">Pago</p>
                  <div class="seg">
                    @for (m of pays; track m) { <button type="button" [class.on]="pay() === m" (click)="pay.set(m)">{{ m }}</button> }
                  </div>
                  <div class="sum">
                    <span>Subtotal</span><em>{{ money(subtotal()) }}</em>
                    @if (delivery()) { <span>Domicilio</span><em>$4.000</em> }
                    <span class="sum__t">Total</span><b>{{ money(total()) }}</b>
                  </div>
                }
              </div>
              @if (cart().length) {
                <button type="button" class="cta cta--wa" (click)="send()"><app-icon name="wa" /> Enviar pedido por WhatsApp</button>
              }
            </div>

            <!-- ===== WhatsApp ===== -->
            <div class="view view--chat" [class.is-on]="view() === 'chat'">
              <header class="app-head app-head--wa">
                <button type="button" class="back" (click)="reset()" aria-label="Volver"><app-icon name="arrow" /></button>
                <span class="app-logo">N</span>
                <div class="app-name"><b>Nova Burger</b><small>en línea</small></div>
              </header>
              <div class="chat">
                @if (sent().length) {
                  <div class="bubble out">
                    ¡Hola Nova Burger! 👋 Quiero hacer este pedido:<br />
                    @for (l of sent(); track l.key) { • {{ l.qty }} × {{ l.product.name }} ({{ l.size.label }}) — {{ money(l.unit * l.qty) }}<br /> }
                    <b>Total: {{ money(sentTotal()) }}</b><br />
                    {{ sentDelivery() ? 'Domicilio' : 'Recoger en el local' }} · {{ pay() }}
                    <small>7:42 p. m. ✓✓</small>
                  </div>
                  @if (reply()) {
                    <div class="bubble in">¡Recibido! 🚀 Ya lo estamos preparando. {{ sentDelivery() ? 'Llega en 30 minutos.' : 'Listo en 15 minutos.' }}<small>7:42 p. m.</small></div>
                  } @else {
                    <div class="bubble in typing"><i></i><i></i><i></i></div>
                  }
                }
              </div>
              <button type="button" class="cta" (click)="reset()">Hacer otro pedido</button>
            </div>

            <div class="toast" [class.is-on]="toast()"><app-icon name="check" /> Agregado al pedido</div>
          </div>
        </div>
        <p class="phone-hint"><app-icon name="sparkle" /> Es interactiva: tócala</p>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; --tone: #4f7dff; }
    .demo { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: clamp(2rem, 6vw, 6rem);
      width: min(100% - 2.5rem, 1120px); margin-inline: auto; padding: clamp(6rem, 12vw, 9rem) 0; }
    .demo__glow { position: absolute; right: -6%; top: 50%; width: 820px; height: 820px; margin-top: -410px; z-index: -1; border-radius: 50%;
      background: radial-gradient(circle, rgba(79, 125, 255, .3), transparent 62%); pointer-events: none; }
    .demo__eyebrow { color: var(--c1); font-weight: 600; font-size: 1.05rem; }
    h2 { margin-top: .8rem; font-size: clamp(2.6rem, 6vw, 5rem); }
    .demo__lead { margin-top: 1.2rem; max-width: 34ch; color: var(--muted); font-size: clamp(1.05rem, 1.5vw, 1.25rem); }
    .steps { list-style: none; margin: 2.2rem 0; padding: 0; display: grid; gap: .4rem; max-width: 360px; }
    .steps li { display: flex; align-items: center; gap: .9rem; padding: .7rem .9rem; border-radius: 16px; color: var(--dim);
      transition: background .5s var(--ease), color .5s var(--ease); }
    .steps li.is-on { background: #141418; color: var(--ink); }
    .steps li.is-done { color: var(--muted); }
    .steps b { display: block; font-size: 1rem; }
    .steps small { font-size: .85rem; color: var(--muted); display: none; }
    .steps li.is-on small { display: block; }
    .steps__n { display: grid; place-items: center; flex: none; width: 30px; height: 30px; border-radius: 50%; border: 1px solid var(--line-2); font-size: .85rem; font-weight: 600; }
    .is-on .steps__n { background: var(--c1); border-color: var(--c1); color: #fff; box-shadow: 0 0 0 6px rgba(79, 125, 255, .18); animation: ping 2s infinite; }
    .is-done .steps__n { background: rgba(47, 216, 255, .15); border-color: transparent; color: var(--c2); }
    @keyframes ping { 50% { box-shadow: 0 0 0 10px rgba(79, 125, 255, 0); } }

    .phone-wrap { display: grid; justify-items: center; gap: 1.2rem; }
    .phone { text-align: left; width: 340px; aspect-ratio: 9 / 19.2; padding: 11px; border-radius: 56px;
      background: linear-gradient(145deg, #3a3a40, #0f0f12 40%, #2a2a30);
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .14), 0 0 0 1.5px #000, 0 60px 120px -40px rgba(0, 0, 0, .9), 0 0 140px -30px rgba(79, 125, 255, .9);
      transition: transform .5s var(--ease); will-change: transform; }
    .screen { position: relative; height: 100%; overflow: hidden; border-radius: 46px; background: #08080c; isolation: isolate; color: #f5f5f7; font-size: 13px; }
    .screen::before { content: ''; position: absolute; top: 11px; left: 50%; width: 92px; height: 27px; margin-left: -46px; border-radius: 20px; background: #000; z-index: 30; }
    .phone-hint { display: flex; align-items: center; gap: .4rem; color: var(--muted); font-size: .9rem; app-icon { color: var(--c2); animation: spinx 3s linear infinite; } }
    @keyframes spinx { to { transform: rotate(360deg); } }
    button { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; }

    .view { position: absolute; inset: 0; display: flex; flex-direction: column; padding-top: 48px;
      opacity: 0; visibility: hidden; transform: translateX(30px); transition: opacity .45s var(--ease), transform .45s var(--ease), visibility 0s .45s; }
    .view.is-on { opacity: 1; visibility: visible; transform: none; transition: opacity .45s var(--ease), transform .45s var(--ease); }
    .scroll { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 0 14px 90px; scrollbar-width: none; }
    .scroll::-webkit-scrollbar { display: none; }

    .app-head { display: flex; align-items: center; gap: 10px; padding: 8px 14px 12px; }
    .app-logo { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: 11px; font-weight: 800; font-size: 15px;
      background: linear-gradient(135deg, #2fd8ff, #4f7dff 55%, #9b7bff); box-shadow: 0 0 18px rgba(79, 125, 255, .5); }
    .app-name { flex: 1; min-width: 0; b { display: block; font-size: 15px; letter-spacing: -.02em; } small { color: #8b8b95; font-size: 11px; } }
    .live-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #34d27b; margin-right: 3px; animation: blink 1.6s infinite; }
    @keyframes blink { 50% { opacity: .3; } }
    .cart-btn { position: relative; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: #17171d; font-size: 17px; }
    .cart-btn.bump { animation: bump .5s var(--ease); }
    @keyframes bump { 40% { transform: scale(1.25); background: #4f7dff; } }
    .badge { position: absolute; top: -3px; right: -3px; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; background: #4f7dff; font-size: 10px; font-weight: 700; display: grid; place-items: center; }
    .back { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: #17171d; app-icon { transform: rotate(180deg); } }

    .feat { position: relative; display: block; width: 100%; height: 170px; border-radius: 22px; overflow: hidden; text-align: left;
      background: radial-gradient(80% 90% at 70% 60%, rgba(79, 125, 255, .35), transparent 70%), #101018; }
    .feat img { position: absolute; right: -14px; bottom: -22px; width: 190px; height: 190px; object-fit: cover; mix-blend-mode: lighten;
      animation: hover 5s ease-in-out infinite; filter: drop-shadow(0 20px 30px rgba(0, 0, 0, .6)); }
    @keyframes hover { 50% { transform: translateY(-8px) rotate(-3deg); } }
    .feat__tag { position: absolute; top: 14px; left: 14px; padding: 4px 10px; border-radius: 99px; background: rgba(255, 255, 255, .12); font-size: 10.5px; font-weight: 600; backdrop-filter: blur(8px); }
    .feat__txt { position: absolute; left: 14px; bottom: 16px; b { display: block; font-size: 22px; letter-spacing: -.04em; } small { color: #2fd8ff; font-weight: 700; font-size: 14px; } }

    .chips { display: flex; gap: 6px; margin: 14px -14px 12px; padding: 0 14px; overflow-x: auto; scrollbar-width: none; }
    .chips::-webkit-scrollbar { display: none; }
    .chips button { flex: none; padding: 7px 12px; border-radius: 99px; background: #17171d; color: #a1a1aa; font-size: 12px; font-weight: 600; transition: background .3s, color .3s; }
    .chips button.on { background: #f5f5f7; color: #000; }

    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .card { position: relative; display: grid; gap: 4px; padding: 8px 8px 10px; border-radius: 18px; background: #121219; text-align: left;
      transition: transform .3s var(--ease), background .3s; animation: pop .45s var(--ease) both; }
    .card:hover { background: #18181f; }
    .card:active { transform: scale(.96); }
    @keyframes pop { from { opacity: 0; transform: translateY(10px) scale(.96); } }
    .card__img { display: block; aspect-ratio: 1; border-radius: 13px; overflow: hidden; background: #000; }
    .card__img img { width: 100%; height: 100%; object-fit: cover; transition: transform .6s var(--ease); }
    .card:hover .card__img img { transform: scale(1.08) rotate(-2deg); }
    .card__tag { position: absolute; top: 14px; left: 14px; padding: 2px 7px; border-radius: 99px; background: #4f7dff; font-size: 9px; font-weight: 700; }
    .card b { font-size: 12.5px; letter-spacing: -.01em; margin-top: 2px; }
    .card__row { display: flex; align-items: center; justify-content: space-between; em { font-style: normal; color: #a1a1aa; font-size: 12px; } }
    .card__add { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: #4f7dff; font-size: 13px; }

    .floatbar { position: absolute; left: 14px; right: 14px; bottom: 16px; z-index: 5; display: flex; align-items: center; gap: 8px; padding: 12px 14px; border-radius: 18px;
      background: #4f7dff; font-weight: 600; box-shadow: 0 14px 30px -10px rgba(79, 125, 255, .9); animation: rise .45s var(--ease);
      b { margin-left: auto; } }
    .floatbar__n { display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(255, 255, 255, .22); font-size: 11px; }
    @keyframes rise { from { transform: translateY(80px); } }

    .sheet-bg { position: absolute; inset: 0; z-index: 10; background: rgba(0, 0, 0, .55); opacity: 0; pointer-events: none; transition: opacity .4s; }
    .sheet-bg.is-on { opacity: 1; pointer-events: auto; }
    .sheet { position: absolute; left: 0; right: 0; bottom: 0; z-index: 11; height: 88%; display: flex; flex-direction: column;
      border-radius: 30px 30px 0 0; background: #101016; transform: translateY(105%); transition: transform .55s var(--ease); }
    .sheet.is-on { transform: none; }
    .sheet__x { position: absolute; top: 12px; right: 12px; z-index: 2; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: rgba(255, 255, 255, .12); backdrop-filter: blur(8px); }
    .sheet__img { position: relative; height: 190px; flex: none; display: grid; place-items: center; border-radius: 30px 30px 0 0; overflow: hidden;
      background: radial-gradient(60% 70% at 50% 55%, rgba(79, 125, 255, .4), transparent 70%), #000; }
    .sheet__img img { width: 200px; height: 200px; object-fit: cover; mix-blend-mode: lighten; animation: hover 5s ease-in-out infinite; }
    .is-on .sheet__img img { animation: drop .7s var(--ease), hover 5s .7s ease-in-out infinite; }
    @keyframes drop { from { transform: translateY(-30px) scale(.8) rotate(-10deg); opacity: 0; } }
    .sheet__body { flex: 1; overflow-y: auto; padding: 14px 16px 8px; scrollbar-width: none; overscroll-behavior: contain; }
    .sheet__name { font-size: 21px; letter-spacing: -.04em; }
    .sheet__desc { margin-top: 4px; color: #8b8b95; font-size: 12px; line-height: 1.45; }
    .label { margin: 14px 0 7px; color: #6b6b75; font-size: 10.5px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; }
    .seg { display: flex; gap: 4px; padding: 4px; border-radius: 14px; background: #1a1a21; }
    .seg button { flex: 1; display: grid; padding: 7px 4px; border-radius: 10px; font-size: 11.5px; font-weight: 600; color: #a1a1aa; transition: background .3s, color .3s; }
    .seg button small { font-size: 9.5px; font-weight: 500; opacity: .75; }
    .seg button.on { background: #4f7dff; color: #fff; }
    .opt { display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 2px; border-bottom: 1px solid #1d1d24; font-size: 12.5px; text-align: left;
      i { display: grid; place-items: center; width: 20px; height: 20px; border-radius: 7px; border: 1.5px solid #3a3a44; font-size: 11px; color: transparent; transition: all .25s; }
      em { margin-left: auto; font-style: normal; color: #8b8b95; font-size: 11.5px; } }
    .opt.on i { background: #4f7dff; border-color: #4f7dff; color: #fff; transform: scale(1.1); }
    .sheet__foot { display: flex; gap: 10px; padding: 12px 14px 18px; border-top: 1px solid #1d1d24; }
    .qty { display: flex; align-items: center; gap: 4px; padding: 4px; border-radius: 14px; background: #1a1a21;
      button { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 10px; font-size: 13px; }
      button:hover { background: #26262e; }
      b { min-width: 18px; text-align: center; font-size: 13px; } }
    .qty--sm { padding: 2px; button { width: 24px; height: 24px; font-size: 11px; } b { font-size: 12px; } }
    .cta { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 13px; border-radius: 15px; background: #4f7dff; font-weight: 700; font-size: 13px;
      box-shadow: 0 12px 26px -10px rgba(79, 125, 255, .9); transition: transform .2s; }
    .cta:active { transform: scale(.97); }
    .view > .cta { flex: none; margin: 0 14px 18px; }
    .cta--wa { background: #25d366; box-shadow: 0 12px 26px -10px rgba(37, 211, 102, .8); }

    .line { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid #1d1d24; animation: pop .4s var(--ease) both;
      img { width: 52px; height: 52px; flex: none; border-radius: 13px; object-fit: cover; background: #000; } }
    .line__txt { flex: 1; min-width: 0; b { display: block; font-size: 13px; } small { display: block; color: #8b8b95; font-size: 10.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      em { font-style: normal; font-weight: 700; font-size: 12.5px; color: #2fd8ff; } }
    .empty { padding: 60px 0; text-align: center; color: #8b8b95; button { margin-top: 12px; padding: 8px 14px; border-radius: 99px; background: #17171d; color: #fff; } }
    .sum { display: grid; grid-template-columns: 1fr auto; gap: 7px; margin-top: 16px; padding: 14px; border-radius: 16px; background: #121219; font-size: 12.5px;
      span { color: #8b8b95; } em { font-style: normal; } .sum__t { color: #f5f5f7; font-weight: 600; align-self: end; } b { font-size: 20px; letter-spacing: -.03em; } }

    .view--chat { background: #0b141a; }
    .app-head--wa { background: #1f2c33; padding-top: 10px; .back { background: transparent; } .app-logo { width: 30px; height: 30px; border-radius: 50%; font-size: 13px; } small { color: #8696a0; } }
    .chat { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding: 14px 12px;
      background: radial-gradient(circle at 20% 20%, rgba(255, 255, 255, .025) 1px, transparent 1.5px) 0 0 / 14px 14px; }
    .bubble { max-width: 86%; padding: 8px 10px 16px; border-radius: 12px; font-size: 12px; line-height: 1.45; position: relative; animation: pop .4s var(--ease) both;
      small { position: absolute; right: 8px; bottom: 3px; font-size: 9.5px; color: rgba(255, 255, 255, .55); } }
    .bubble.out { align-self: flex-end; background: #005c4b; border-top-right-radius: 3px; }
    .bubble.in { align-self: flex-start; background: #1f2c33; border-top-left-radius: 3px; animation-delay: .1s; }
    .typing { display: flex; gap: 4px; padding: 12px 14px; i { width: 6px; height: 6px; border-radius: 50%; background: #8696a0; animation: dots 1s infinite; }
      i:nth-child(2) { animation-delay: .15s; } i:nth-child(3) { animation-delay: .3s; } }
    @keyframes dots { 50% { transform: translateY(-4px); opacity: .4; } }
    .view--chat > .cta { background: #1f2c33; box-shadow: none; }

    .toast { position: absolute; left: 50%; top: 52px; z-index: 40; display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 99px;
      background: rgba(255, 255, 255, .95); color: #000; font-weight: 600; font-size: 12px; white-space: nowrap;
      transform: translate(-50%, -140px); transition: transform .5s var(--ease); app-icon { color: #16a34a; } }
    .toast.is-on { transform: translate(-50%, 0); }

    @media (max-width: 900px) {
      .demo { grid-template-columns: minmax(0, 1fr); text-align: center; justify-items: center; gap: 2.5rem; }
      .demo__lead { margin-inline: auto; }
      .steps { display: none; }
      .demo__copy .pill { margin-top: 1.6rem; }
      .demo__glow { right: auto; left: 50%; top: 65%; margin-left: -410px; }
      .phone { width: min(330px, 86vw); }
    }
  `,
})
export class MenuDemo {
  protected readonly products = PRODUCTS;
  protected readonly cats = CATS;
  protected readonly steps = STEPS;
  protected readonly pays = ['Efectivo', 'Transferencia', 'Nequi'];
  protected readonly money = money;
  protected readonly waUrl = wa('¡Hola Estelaria! ✨ Quiero una carta digital como la de Nova Burger.');

  protected readonly view = signal<'menu' | 'cart' | 'chat'>('menu');
  protected readonly cat = signal<Cat | 'all'>('all');
  protected readonly sel = signal<Product | null>(null);
  protected readonly size = signal(0);
  protected readonly picked = signal(new Set<number>());
  protected readonly qty = signal(1);
  protected readonly cart = signal<Line[]>([]);
  protected readonly delivery = signal(true);
  protected readonly pay = signal('Nequi');
  protected readonly sent = signal<Line[]>([]);
  protected readonly sentDelivery = signal(true);
  protected readonly reply = signal(false);
  protected readonly bump = signal(false);
  protected readonly toast = signal(false);
  protected readonly rx = signal(0);
  protected readonly ry = signal(0);

  protected readonly shown = computed(() => (this.cat() === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.cat === this.cat())));
  protected readonly sizes = computed(() => SIZES[this.sel()?.cat ?? 'burger']);
  protected readonly extras = computed(() => EXTRAS[this.sel()?.cat ?? 'burger']);
  protected readonly lineTotal = computed(() => {
    const p = this.sel();
    if (!p) return 0;
    const ex = [...this.picked()].reduce((s, i) => s + this.extras()[i].add, 0);
    return (p.price + this.sizes()[this.size()].add + ex) * this.qty();
  });
  protected readonly count = computed(() => this.cart().reduce((s, l) => s + l.qty, 0));
  protected readonly subtotal = computed(() => this.cart().reduce((s, l) => s + l.unit * l.qty, 0));
  protected readonly total = computed(() => this.subtotal() + (this.delivery() && this.cart().length ? 4000 : 0));
  protected readonly sentTotal = computed(() => this.sent().reduce((s, l) => s + l.unit * l.qty, 0) + (this.sentDelivery() ? 4000 : 0));
  /** Paso de la guía que se ilumina según lo que haga el visitante. */
  protected readonly step = computed(() => {
    if (this.view() === 'chat') return 3;
    if (this.view() === 'cart') return this.cart().length ? 2 : 0;
    if (this.sel()) return 1;
    return this.cart().length ? 2 : 0;
  });

  open(p: Product) {
    this.size.set(p.id === 'doble' ? 1 : 0);
    this.picked.set(new Set());
    this.qty.set(1);
    this.sel.set(p);
  }

  toggle(i: number) {
    this.picked.update((s) => {
      const n = new Set(s);
      n.has(i) ? n.delete(i) : n.add(i);
      return n;
    });
  }

  add() {
    const p = this.sel();
    if (!p) return;
    const size = this.sizes()[this.size()];
    const extras = [...this.picked()].sort().map((i) => this.extras()[i]);
    const unit = p.price + size.add + extras.reduce((s, e) => s + e.add, 0);
    const key = [p.id, size.label, ...extras.map((e) => e.label)].join('|');
    const qty = this.qty();
    this.cart.update((c) => {
      const found = c.find((l) => l.key === key);
      return found ? c.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l)) : [...c, { key, product: p, size, extras, qty, unit }];
    });
    this.sel.set(null);
    this.flash();
  }

  bumpQty(key: string, d: number) {
    this.cart.update((c) => c.map((l) => (l.key === key ? { ...l, qty: l.qty + d } : l)).filter((l) => l.qty > 0));
  }

  go(v: 'menu' | 'cart') {
    this.sel.set(null);
    this.view.set(v);
  }

  send() {
    this.sent.set(this.cart());
    this.sentDelivery.set(this.delivery());
    this.reply.set(false);
    this.view.set('chat');
    setTimeout(() => this.reply.set(true), 1800);
  }

  reset() {
    this.cart.set([]);
    this.sent.set([]);
    this.cat.set('all');
    this.view.set('menu');
  }

  tilt(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    this.ry.set(((e.clientX - r.left) / r.width - 0.5) * 10);
    this.rx.set(-((e.clientY - r.top) / r.height - 0.5) * 8);
  }

  private flash() {
    this.bump.set(false);
    this.toast.set(true);
    requestAnimationFrame(() => this.bump.set(true));
    setTimeout(() => this.toast.set(false), 1600);
    setTimeout(() => this.bump.set(false), 600);
  }
}
