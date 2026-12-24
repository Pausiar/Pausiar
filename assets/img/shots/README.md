# Capturas de proyectos

Etiquetas de los cartuchos de la rueda de proyectos (y vista previa de su
pantalla cuando la demo no se puede incrustar).

## Cómo añadir una captura

1. Guarda una imagen en **16:10** (idealmente `1280x800`, WebP, < 100 KB).
2. Usa como nombre el nombre del repositorio, por ejemplo `openfy.webp`.
3. Añádela al mapa `SCREENSHOTS` de `assets/js/app.js`:

   ```js
   const SCREENSHOTS = {
       'openfy': 'assets/img/shots/openfy.webp'
   };
   ```

Para regenerarlas, captura la home de la demo a 1280 px de ancho y recórtala al
mismo ratio.

## Qué se muestra

- Cartucho: la captura de `SCREENSHOTS`. Si no hay o falla al cargar, una
  etiqueta de reserva con monograma. Los cartuchos no llevan iframes.
- Pantalla (al insertar): iframe si la demo se puede incrustar
  (`FRAMEABLE_HOSTS` y `*.github.io`); si no, la captura o la reserva.
