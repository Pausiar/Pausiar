# Capturas de proyectos

Miniaturas de las tarjetas de proyecto del portfolio.

## Cómo añadir una captura

1. Guarda una imagen en **16:10** (idealmente `1280x800`, PNG o WebP, < 300 KB).
2. Usa como nombre el nombre del repositorio, por ejemplo `openfy.png` o
   `cs2-trustscore.webp`.
3. Añádela al mapa `SCREENSHOTS` de `assets/js/app.js`:

   ```js
   const SCREENSHOTS = {
       'openfy': 'assets/img/shots/openfy.png',
       'cs2-trustscore': 'assets/img/shots/cs2-trustscore.webp'
   };
   ```

Las capturas actuales son WebP de `1280x800` (~5-60 KB) tomadas a 1280 px de
ancho y recortadas a 16:10. Para regenerarlas con un cambio de diseño, captura
la home de la demo y recórtala al mismo ratio.

Si el archivo falta o falla, la tarjeta cae automáticamente a la vista previa
en vivo (sitios que permiten iframe) o a la tarjeta de reserva con el monograma.

## Prioridad de la miniatura

1. Captura definida en `SCREENSHOTS`.
2. Vista previa en vivo por iframe (solo hosts permitidos en `FRAMEABLE_HOSTS`
   y `*.github.io`), cargada de forma diferida al acercarse a la vista.
3. Reserva con monograma y etiqueta ("Demo disponible" / "Sin captura").
