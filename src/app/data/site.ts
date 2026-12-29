/* ==========================================================================
   ESTELARIA WEB — Contenido de la página
   Textos, precios y datos de contacto. Cambia aquí y la página se actualiza.
   ========================================================================== */

export const CONFIG = {
  brand: 'Estelaria Web',
  slogan: 'Tu negocio, la estrella de internet.',
  whatsapp: '573000000000',            // ← tu número de WhatsApp del negocio (57 + celular)
  whatsappDisplay: '300 000 0000',
  instagram: 'https://www.instagram.com/',
  instagramHandle: '@estelariaweb',
  email: 'hola@estelariaweb.com',
  city: 'Colombia',
};

export const wa = (text: string) =>
  `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

export interface Feature { icon: string; title: string; text: string; }

export const MENU_FEATURES: Feature[] = [
  { icon: 'layers', title: 'Tu carta por categorías', text: 'Con buscador, fotos, precios y etiquetas como “Favorito” o “Para compartir”.' },
  { icon: 'sparkle', title: 'Cada producto a la medida', text: 'Tamaños, sabores y adicionales. El precio se calcula solo mientras el cliente elige.' },
  { icon: 'bag', title: 'Carrito que no se pierde', text: 'El pedido queda guardado en el celular del cliente aunque cierre la página.' },
  { icon: 'wa', title: 'El pedido llega a tu WhatsApp', text: 'Completo y ordenado: productos, total, dirección y forma de pago. Sin comisiones.' },
  { icon: 'clock', title: 'Horario en vivo', text: 'Muestra si estás abierto ahora, a qué hora cierras y tus días de domicilio.' },
];

export const INVITE_FEATURES: Feature[] = [
  { icon: 'mail', title: 'Un sobre que se abre', text: 'Con el sello de tu inicial y una animación que emociona desde el primer toque.' },
  { icon: 'photo', title: 'Fotos y música', text: 'Un carrusel de recuerdos y la canción que elijas.' },
  { icon: 'timer', title: 'Cuenta regresiva', text: 'Días, horas, minutos y segundos para el gran día.' },
  { icon: 'pin', title: 'El lugar, con Waze y Google Maps', text: 'La descripción del sitio y el botón para llegar sin perderse.' },
  { icon: 'user', title: 'Confirmación de asistencia', text: 'Nombre, número de personas y un mensaje. Tú ves la lista al instante.' },
];

export interface Price {
  id: 'menu' | 'invite';
  name: string;
  price: string;
  value: number;
  note: string;
  items: string[];
  cta: string;
}

/** Los dos precios que se muestran en la página. */
export const PRICES: Price[] = [
  {
    id: 'menu', name: 'Carta digital', price: '$590.000', value: 590000, note: 'Para tu negocio',
    items: ['Carta con fotos, categorías y buscador', 'Tamaños, sabores y adicionales', 'Pedido directo a tu WhatsApp', 'Horario en vivo y código QR', 'Lista en 5 días hábiles'],
    cta: 'Quiero mi carta',
  },
  {
    id: 'invite', name: 'Tarjeta de invitación', price: '$120.000', value: 120000, note: 'Para tu evento',
    items: ['Sobre animado con tu inicial', 'Fotos, música y cuenta regresiva', 'Lugar con Waze y Google Maps', 'Confirmación de asistencia', 'Lista en 2 a 4 días'],
    cta: 'Quiero mi tarjeta',
  },
];

/** Casos reales (con permiso de sus dueños). Se muestran al final en un carrusel. Agrega más aquí. */
export const CASES = [
  {
    id: 'sedientos', kind: 'Carta digital', name: 'Sedientos Granizados', place: 'Cúcuta',
    text: 'Granizados con licor: carta por categorías, tamaños, sabores, adicionales, verificación de edad y pedido directo a WhatsApp.',
    url: 'https://sedientos-app.netlify.app', host: 'sedientos-app.netlify.app',
  },
  {
    id: 'juana', kind: 'Tarjeta de invitación', name: 'El cumpleaños de Juana', place: 'Gutiérrez Coffee',
    text: 'Sobre con sello, carrusel de recuerdos, cuenta regresiva, lugar con Waze y Google Maps, música y lista de confirmados.',
    url: 'https://juana-cumple-bebe.netlify.app/', host: 'juana-cumple-bebe.netlify.app',
  },
];

export const STEPS = [
  { title: 'Escríbenos', text: 'Cuéntanos qué vendes o qué celebras. Te respondemos rápido por WhatsApp.' },
  { title: 'Te mostramos la demo', text: 'Pruébala desde tu celular antes de pagar un peso.' },
  { title: 'La creamos', text: 'Con tu logo, tus colores, tus fotos y tus precios. En días, no en meses.' },
  { title: 'A brillar', text: 'Te entregamos el link y el QR. Seguimos contigo para cada cambio.' },
];

export const FAQS = [
  { q: '¿Necesito saber de tecnología?', a: 'No. Tú nos mandas tu carta, fotos y logo por WhatsApp, nosotros hacemos todo y te entregamos el link listo para compartir.' },
  { q: '¿Cuánto se demora?', a: 'Una carta digital está lista en unos 5 días hábiles después de recibir tu material. Una invitación, en 2 a 4 días según el plan.' },
  { q: '¿Puedo cambiar precios o productos después?', a: 'Sí. Escríbenos por WhatsApp y hacemos el cambio en menos de 48 horas.' },
  { q: '¿Cobran comisión por pedido?', a: 'No. El pedido llega directo a tu WhatsApp y el dinero es 100% tuyo.' },
  { q: '¿Cómo confirman mis invitados?', a: 'Llenan su nombre, cuántas personas van y un mensaje. Tú ves la lista de confirmados al instante.' },
  { q: '¿Cómo pago?', a: 'Por transferencia o Nequi. La carta: 50% para empezar y 50% al entregar. La tarjeta se paga al aprobar el diseño.' },
];
