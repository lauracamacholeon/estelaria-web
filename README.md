# Estelaria Web

Sitio de ventas de **Estelaria Web**: cartas digitales para negocios e invitaciones digitales para eventos.

Hecho con **Angular 22** (componentes standalone, signals, sin zone.js) y **Three.js** para la estrella 3D del banner. Se compila como sitio estático (prerender) y se publica en **Netlify**.

## Secciones

1. **Banner**: estrella de cristal 3D, galaxia en espiral y tarjetas en órbita.
2. **Carta digital interactiva**: la demo "Nova Burger". Tiene categorías, ficha de producto con tamaños y adicionales, carrito y un pedido de muestra por WhatsApp.
3. **Invitación**: el celular gira mientras bajas (sobre, cuenta regresiva y confirmados).
4. **Precios**: Carta digital $590.000 y Tarjeta de invitación $120.000.
5. **Preguntas frecuentes**.
6. **Casos reales**: carrusel 3D con Sedientos Granizados y la invitación de Juana.
7. **Llamado final y pie de página**.

## Comandos

```bash
npm install        # instalar dependencias (Node 22)
npm start          # ver en http://localhost:4200
npm run build      # compilar a dist/estelaria-web/browser
```

## Dónde se cambia cada cosa

| Qué | Archivo |
| --- | --- |
| WhatsApp, Instagram, correo, precios, casos, preguntas | `src/app/data/site.ts` |
| Productos de la demo (Nova Burger) | `src/app/sections/menu-demo.ts` |
| Fotos de la demo | `public/demo/` |
| Captura del caso Sedientos | `public/casos/` |
| Colores y tipografía | `src/styles.scss` |
| Banner y estrella 3D | `src/app/sections/hero/` |

> El número de WhatsApp en `site.ts` es de prueba (`573000000000`). Cámbialo por el real antes de anunciar.

## Despliegue en Netlify

El archivo `netlify.toml` ya tiene la configuración:

- Comando de compilación: `npm run build`
- Carpeta que se publica: `dist/estelaria-web/browser`
- Versión de Node: 22

En Netlify: **Add new site → Import an existing project → GitHub → estelaria-web**. Netlify toma la configuración sola. Después, cada `git push` a `main` vuelve a publicar el sitio.
