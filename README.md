# Pausiar

Portfolio personal de Pausiar publicado con GitHub Pages en `https://pausiar.github.io/Pausiar/`, actualizado con el snapshot público de GitHub de 2026.

## Web

Este repositorio sirve una web estática desde la raíz del repo:

- `index.html`: portfolio principal con hero, proyectos filtrados, snapshot GitHub, servicios, stack, about y contacto.
- `assets/css/style.css`: estilos completos del portfolio y páginas legales (dark/light, responsive, animaciones).
- `assets/js/app.js`: navegación responsive, fetch dinámico de proyectos desde GitHub API, proyectos privados curados con demo, filtrado por categorías (web, android, automation, fivem, docs), exclusión de repos de curso (DAM), tarjetas con miniatura (captura, vista previa en vivo por iframe diferido o reserva con monograma), modal de vista previa con iframe solo para sitios que lo permiten, caché localStorage 30 min.
- `assets/js/three-scene.js`: fondo 3D con Three.js (partículas, geometrías flotantes, parallax mouse/scroll).
- `assets/img/avatar.png`: foto de perfil usada en el header (marca) y en el panel de perfil del hero.
- `assets/img/shots/`: capturas 16:10 de las tarjetas de proyecto (ver su `README.md` para añadirlas).
- `legal/`: privacidad, cookies, aviso legal y términos de uso (RGPD, LSSI-CE, LOPD-GDD).
- `robots.txt` y `sitemap.xml`: SEO básico para GitHub Pages.

## Contenido actualizado

La portada resume 72 repositorios públicos y añade 7 proyectos privados con demo pública:

**Proyectos privados con demo:**
- `NitroFlow` — Optimizador inteligente para Windows (TypeScript, Vercel)
- `CS_ProstackProject` — Analítica de equipo y estrategias para CS2 (TypeScript, Vercel)
- `cs2-trustscore` — Trust Score de CS2 con Steam, FACEIT y Leetify (TypeScript, Vercel)
- `ps_database` — Panel y base de datos para scripts FiveM (TypeScript, Vercel)
- `MenuQR` — Menú digital QR multilingüe para restaurantes (TypeScript, Vercel)
- `web-organic-growth` — OrganicGrowth AI: SEO y GEO con IA (TypeScript, Vercel)
- `premium-scripting-web` — Web comercial de scripts premium (TypeScript, Vercel)

**Selección pública:**

- `talleres-manes-web` — Sitio web oficial cliente (CSS, GitHub Pages)
- `ps_scripts-documentation` — Docs de scripts premium (HTML, GitHub Pages)
- `openfy` — Reproductor de playlists open source para Android (Kotlin, GitHub Pages)
- `check-space` — Visualizador de almacenamiento (JS, GitHub Pages)
- `fit-track-android` — App Android de entrenamientos (Kotlin, GitHub Pages)
- `realtime-translate` — Traducción polaco → español en tiempo real (Kotlin, GitHub Pages)
- `correturnos-pamesa` — Digitalización de turnos con exportación CSV (Kotlin, GitHub Pages)
- `Amplya-In-Out` — App Android de fichaje laboral (CSS, GitHub Pages)
- `JARVIS` — Asistente personal en Python
- `Twitch-bot-viewer` — Monitor de viewers de Twitch (Python)
- `TwitchDowloader` — Descarga de streams completos de Twitch (HTML, Vercel)
- `cegielnia.com` — Web de Ceramika Sośnica (TypeScript)
- `ps-anticheat-dashboard` — Panel del anticheat de FiveM (JS, GitHub Pages)
- `ps_anticheat_docs` — Documentación del anticheat ps_anticheat (HTML, GitHub Pages)
- `nutriTrack` — App Android de seguimiento nutricional (Kotlin)
- `SEO-Analyzer` — Analizador SEO online (JS, Vercel)
- `pyLearn` — Web para aprender Python jugando (TypeScript, GitHub Pages)
- `OpenSuperMarketWebSim` — Supermarket Tycoon, simulador de gestión (TypeScript, GitHub Pages)
- `cs_gamglinb_site` — SkinDrop CS2 (JavaScript, Vercel)
- `HeadsUpRoblox` — Juego cooperativo de Roblox en desarrollo (Lua)

**Se excluyen automáticamente:** repos con prefijos `repaso-`, `rep-`, `ejercicios-`, `ADA-`, `IPE-`, `Spring_`, `JavaJPA`, `JPA`, `p2-`, `svproc-`, `Interfaces-`, `APICompleta-`, `Android-` (ejercicios), y otros patrones de curso DAM.

## Detalles de la web

- Las demos se abren en modal solo si el sitio permite iframes (`pausiar.github.io`, `cegielnia.com`, `web-tau-two-22.vercel.app`); el resto abre en pestaña nueva para evitar vistas en blanco por `X-Frame-Options`.
- Los proyectos privados muestran demo y etiqueta de código privado, sin enlace a repositorio.
- Títulos y descripciones curados para los repos sin descripción o con nombres poco legibles.

## Desarrollo local

No requiere dependencias ni build. Puedes abrir `index.html` directamente en el navegador o levantar un servidor estático:

```bash
python3 -m http.server 4173
```

Después abre `http://localhost:4173/`.

## Despliegue

Este repositorio es un sitio de proyecto de GitHub Pages: se publica con la rama `main` y la carpeta raíz en:

```
https://pausiar.github.io/Pausiar/
```

La raíz `https://pausiar.github.io/` no está asociada a este repositorio, así que todas las URLs canónicas, el sitemap y las tarjetas sociales usan el prefijo `/Pausiar/`.

## Legal

Se añadieron páginas legales básicas para una web portfolio en España/UE:
- **Privacidad** — RGPD Art. 13, responsable, finalidades, base legal, derechos, seguridad.
- **Cookies** — Sin cookies propias de seguimiento; solo técnicas de GitHub Pages; localStorage para caché API.
- **Aviso legal** — LSSI-CE, titular (Pau Ferrer, Valencia), propiedad intelectual, limitación responsabilidad, jurisdicción Valencia.
- **Términos** — Uso informativo, enlaces externos, ausencia de garantías, conducta usuario.

## Stack técnico

- **Frontend:** HTML5, CSS3 (custom properties, grid, flexbox), JavaScript ES6+, Three.js r160
- **Fuentes:** Inter + JetBrains Mono (Google Fonts, preload)
- **Iconos:** SVG inline
- **Datos:** GitHub REST API v3 (repos, topics, languages, pages) + proyectos privados curados
- **Deploy:** GitHub Pages (static)
- **Legal:** RGPD, LSSI-CE, LOPD-GDD, ePrivacy
