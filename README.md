# Pausiar

Portfolio personal de Pausiar publicado con GitHub Pages en `https://pausiar.github.io/`, actualizado con el snapshot público de GitHub de 2026.

## Web

Este repositorio sirve una web estática desde la raíz del repo:

- `index.html`: portfolio principal con hero, proyectos filtrados, snapshot GitHub, servicios, stack, about y contacto.
- `assets/css/style.css`: estilos completos del portfolio y páginas legales (dark/light, responsive, animaciones).
- `assets/js/app.js`: navegación responsive, fetch dinámico de proyectos desde GitHub API, filtrado por categorías (web, android, automation, fivem, docs), exclusión de repos de curso (DAM), modal de vista previa con iframe para demos en vivo, caché localStorage 30 min.
- `assets/js/three-scene.js`: fondo 3D con Three.js (partículas, geometrías flotantes, parallax mouse/scroll).
- `legal/`: privacidad, cookies, aviso legal y términos de uso (RGPD, LSSI-CE, LOPD-GDD).
- `robots.txt` y `sitemap.xml`: SEO básico para GitHub Pages.

## Contenido actualizado

La portada resume 80+ repositorios públicos, proyectos recientes 2026 y una selección curada excluyendo ejercicios académicos de repaso (DAM):

**Proyectos destacados (filtrados):**
- `talleres-manes-web` — Sitio web oficial cliente (CSS, GitHub Pages) ★
- `ps_scripts-documentation` — Docs de scripts premium (HTML, GitHub Pages) ★★
- `openfy` — Proyecto Kotlin open-source (GitHub Pages)
- `cs_gamglinb_site` — Web TypeScript (Vercel)
- `NitroFlow` — Optimizador TypeScript
- `Twitch-bot-viewer` — Bot Python ★★
- `JARVIS` — Asistente Python ★★
- `check-space` — Utilidad almacenamiento JS
- `rep-servicios-procesos` — Tooling JS (GitHub Pages)
- `ADA-rep` — Algoritmos JS (GitHub Pages)
- `fit-track-android` — App Android Kotlin (GitHub Pages)
- `realtime-translate` — Traductor IA Android Kotlin (GitHub Pages)
- `correturnos-pamesa` — Gestión turnos Kotlin (GitHub Pages)
- `Amplya-In-Out` — Web CSS (GitHub Pages)
- `ps-anticheat-dashboard` — Panel FiveM JS (GitHub Pages)
- `ps_anticheat_docs` — Docs FiveM HTML (GitHub Pages)
- `JARVIS_Docs` — Docs HTML (GitHub Pages)
- `Typo_Mod` — Web JS (GitHub Pages)
- Y más...

**Se excluyen automáticamente:** repos con prefijos `repaso-`, `ADA-`, `IPE-`, `Spring_`, `JavaJPA`, `JPA`, `p2-`, `svproc-`, `Interfaces-`, `APICompleta-`, `Android-` (ejercicios), y otros patrones de curso DAM.

## Desarrollo local

No requiere dependencias ni build. Puedes abrir `index.html` directamente en el navegador o levantar un servidor estático:

```bash
python3 -m http.server 4173
```

Después abre `http://localhost:4173/`.

## Despliegue

Al ser un repositorio de usuario (`Pausiar/Pausiar`), GitHub Pages puede publicar la raíz de la rama principal y servir la web en:

```
https://pausiar.github.io/
```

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
- **Datos:** GitHub REST API v3 (repos, topics, languages, pages)
- **Deploy:** GitHub Pages (static)
- **Legal:** RGPD, LSSI-CE, LOPD-GDD, ePrivacy