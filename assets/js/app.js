/**
 * Pausiar Portfolio - project data and GitHub activity.
 * The project wheel (wheel.js) does the rendering.
 */
(() => {
'use strict';

const GITHUB_USERNAME = 'Pausiar';
const GITHUB_API_BASE = 'https://api.github.com';
const CACHE_KEY = 'pausiar_portfolio_cache';
const CACHE_DURATION = 1000 * 60 * 30; // 30 minutes
const CACHED_FIELDS = ['name', 'description', 'language', 'topics', 'homepage', 'html_url',
    'stargazers_count', 'pushed_at', 'fork', 'private', 'size', 'has_pages'];
const NO_DESCRIPTION = { es: 'Sin descripción disponible', en: 'No description available' };

I18N.add({
    es: {
        'app.offline': 'No se ha podido conectar con GitHub: se muestra la lista guardada en la web.',
        'app.noData': 'No se han podido cargar los datos de GitHub.'
    },
    en: {
        'app.offline': 'Could not reach GitHub: showing the list stored on this site.',
        'app.noData': 'GitHub data could not be loaded.'
    }
});

// Patterns to identify course/academic repos (to exclude)
const EXCLUDE_PATTERNS = [
    /^repaso/i,
    /^rep-/i,
    /^ejercicios-/i,
    /^ADA-/i,
    /^IPE-/i,
    /^Spring_/i,
    /^JavaJPA/i,
    /^JPA/i,
    /^p2-/i,
    /^svproc-/i,
    /^Interfaces-/i,
    /^APICompleta-/i,
    /^Android-/i, // Many Android- repos are course exercises
    /^JuegoSostenibilidad/i,
    /^check-space-docs/i,
    /^AutoClipStudio-DOCS/i,
    /^JARVIS_Docs/i,
    /^bablo-animations-assets/i,
    /^mapeados$/i,
    /^ox_inventory-reskin$/i,
    /^illenium-appearance-reskin$/i,
    /^lux-announces-reskin$/i,
    /^ps_carcrash$/i,
    /^ps_noradio$/i,
    /^ec-multijob-reskin$/i,
    /^omes_scoreboard-reskin$/i,
    /^nova_antiVDM/i,
    /^ox_target-reskin$/i,
    /^ps_suicide$/i,
    /^okokReports/i,
    /^ps_ammurobery$/i,
    /^ps_suelo$/i,
    /^ps_antitank$/i,
    /^Typo_Mod$/i,
    /^Arkanoid$/i,
    /^social-media-tools$/i,
    /^web-musica$/i,
    /^copilot-agents$/i,
    /^NIMChat$/i,
    /^Pausiar$/i,
    // Ya dentro de la ficha "Heads Up!"
    /^HeadsUpRoblox$/i,
    /^Heads-Up-Wiki$/i
];

// Demo URLs for repos whose GitHub homepage is missing or outdated
const LIVE_PREVIEWS = {
    'talleres-manes-web': 'https://pausiar.github.io/talleres-manes-web/',
    'ps_scripts-documentation': 'https://pausiar.github.io/ps_scripts-documentation/',
    'fit-track-android': 'https://pausiar.github.io/fit-track-android/',
    'realtime-translate': 'https://pausiar.github.io/realtime-translate/',
    'correturnos-pamesa': 'https://pausiar.github.io/correturnos-pamesa/',
    'Amplya-In-Out': 'https://pausiar.github.io/Amplya-In-Out/',
    'openfy': 'https://pausiar.github.io/openfy/',
    'check-space': 'https://pausiar.github.io/check-space/',
    'pyLearn': 'https://pausiar.github.io/pyLearn/',
    'OpenSuperMarketWebSim': 'https://pausiar.github.io/OpenSuperMarketWebSim/'
};

// Card screenshots: drop a 16:10 image (ideally 1280x800) in assets/img/shots/
// and map the repo name here. See assets/img/shots/README.md.
const SCREENSHOTS = {
    'Amplya-In-Out': 'assets/img/shots/Amplya-In-Out.webp',
    'CS_ProstackProject': 'assets/img/shots/CS_ProstackProject.webp',
    'Heads-Up': 'assets/img/shots/Heads-Up.webp',
    'JARVIS': 'assets/img/shots/JARVIS.webp',
    'NitroFlow': 'assets/img/shots/NitroFlow.webp',
    'OpenSuperMarketWebSim': 'assets/img/shots/OpenSuperMarketWebSim.webp',
    'RobRunGuide': 'assets/img/shots/RobRunGuide.webp',
    'SEO-Analyzer': 'assets/img/shots/SEO-Analyzer.webp',
    'TwitchDowloader': 'assets/img/shots/TwitchDowloader.webp',
    'check-space': 'assets/img/shots/check-space.webp',
    'correturnos-pamesa': 'assets/img/shots/correturnos-pamesa.webp',
    'cs2-trustscore': 'assets/img/shots/cs2-trustscore.webp',
    'cs_gamglinb_site': 'assets/img/shots/cs_gamglinb_site.webp',
    'datacenter-tycoon': 'assets/img/shots/datacenter-tycoon.webp',
    'fit-track-android': 'assets/img/shots/fit-track-android.webp',
    'openCam': 'assets/img/shots/openCam.webp',
    'openfy': 'assets/img/shots/openfy.webp',
    'premium-scripting-web': 'assets/img/shots/premium-scripting-web.webp',
    'proyecto-final-school-bus': 'assets/img/shots/proyecto-final-school-bus.webp',
    'ps_database': 'assets/img/shots/ps_database.webp',
    'ps_scripts-documentation': 'assets/img/shots/ps_scripts-documentation.webp',
    'pyLearn': 'assets/img/shots/pyLearn.webp',
    'realtime-translate': 'assets/img/shots/realtime-translate.webp',
    'sink-or-sail_web': 'assets/img/shots/sink-or-sail_web.webp',
    'talleres-manes-web': 'assets/img/shots/talleres-manes-web.webp',
    'web-organic-growth': 'assets/img/shots/web-organic-growth.webp'
};

// Private repos with a public demo; the code link is intentionally omitted
const CURATED_PROJECTS = [
    { name: 'CS_ProstackProject', title: 'ProStack CS2',
      description: { es: 'Analítica de equipo y constructor de estrategias para CS2 con datos de demos.',
                     en: 'Team analytics and strategy builder for CS2 using demo data.' },
      category: 'web', tech: ['TypeScript', 'Web', 'CS2'], pushedAt: '2026-10-30T01:55:44Z',
      demoUrl: 'https://cs-prostack-project.vercel.app/' },
    { name: 'NitroFlow', title: 'NitroFlow',
      description: { es: 'Optimizador inteligente para Windows: limpia y acelera el equipo sin configurar nada.',
                     en: 'Smart optimizer for Windows: cleans and speeds up your computer with no setup.' },
      category: 'windows', tech: ['TypeScript', 'Windows', 'Web'], pushedAt: '2026-10-24T00:56:23Z',
      demoUrl: 'https://web-tau-two-22.vercel.app/' },
    { name: 'web-organic-growth', title: 'OrganicGrowth AI',
      description: { es: 'Crecimiento orgánico con IA: SEO y GEO para posicionar negocios en buscadores y asistentes.',
                     en: 'AI-driven organic growth: SEO and GEO to rank businesses in search engines and assistants.' },
      category: 'automation', tech: ['TypeScript', { es: 'IA', en: 'AI' }, 'SEO'], pushedAt: '2026-10-23T21:17:30Z',
      demoUrl: 'https://web-organic-growth-main.vercel.app/' },
    { name: 'cs2-trustscore', title: 'CS2 Trust Score',
      description: { es: 'Comprobador del Trust Score de CS2 con datos de Steam, FACEIT y Leetify.',
                     en: 'CS2 Trust Score checker using Steam, FACEIT and Leetify data.' },
      category: 'web', tech: ['TypeScript', 'Steam', 'FACEIT'], pushedAt: '2026-10-23T16:36:51Z',
      demoUrl: 'https://cs2-trustscore.vercel.app/' },
    { name: 'ps_database', title: 'PS Database',
      description: { es: 'Panel web y base de datos para gestionar scripts premium de FiveM.',
                     en: 'Web panel and database for managing premium FiveM scripts.' },
      category: 'fivem', tech: ['TypeScript', 'FiveM', 'SQL'], pushedAt: '2026-10-14T11:15:33Z',
      demoUrl: 'https://psdatabase.vercel.app/' },
    { name: 'premium-scripting-web', title: 'Premium Scripting',
      description: { es: 'Web comercial para vender scripts premium de FiveM: catálogo y planes.',
                     en: 'Sales website for premium FiveM scripts: catalog and plans.' },
      category: 'web', tech: ['TypeScript', 'FiveM', 'Web'], pushedAt: '2026-05-31T18:12:46Z',
      demoUrl: 'https://premium-scripting-web.vercel.app/' },
    // Ficha única de Heads Up (Unreal + Roblox): reemplaza a sus repos públicos
    { name: 'Heads-Up', title: 'Heads Up!',
      description: { es: 'Juego cooperativo de supervivencia en el bosque, en Unreal Engine y en Roblox. Ambas versiones están en desarrollo.',
                     en: 'Cooperative forest survival game, in Unreal Engine and Roblox. Both versions are in development.' },
      category: 'games', tech: ['Unreal Engine', 'Roblox', 'Lua'], pushedAt: '2026-12-15T21:21:22Z', status: null,
      isPrivate: false, repoUrl: 'https://github.com/Pausiar/HeadsUpRoblox',
      demoUrl: 'https://pausiar.github.io/Heads-Up-Wiki/' }
];

const TITLE_OVERRIDES = {
    'cegielnia.com': 'Ceramika Sośnica',
    'cs_gamglinb_site': 'SkinDrop CS2',
    'OpenSuperMarketWebSim': 'Supermarket Tycoon',
    'ps-anticheat-dashboard': 'PS Anticheat Dashboard',
    'ps_anticheat_docs': 'PS Anticheat Docs',
    'ps_scripts-documentation': 'PS Scripts Docs',
    'sink-or-sail_web': 'Sink or Sail',
    'talleres-manes-web': 'Talleres Mañes',
    'TwitchDowloader': 'Twitch Downloader'
};

const DESCRIPTION_OVERRIDES = {
    'Amplya-In-Out': { es: 'App Android para fichar entradas y salidas laborales.',
        en: 'Android app for clocking in and out of work.' },
    'cegielnia.com': { es: 'Web de Ceramika Sośnica, fábrica de ladrillo y cerámica desde 1925.',
        en: 'Website for Ceramika Sośnica, a brick and ceramics factory since 1925.' },
    'check-space': { es: 'App de Windows para revisar el espacio del disco: descubre qué archivos y carpetas ocupan más.',
        en: 'Windows app to check disk space: find out which files and folders take up the most storage.' },
    'correturnos-pamesa': { es: 'Digitaliza la plantilla Excel de turnos con cálculos automáticos y exportación CSV.',
        en: 'Digitizes an Excel shift template with automatic calculations and CSV export.' },
    'cs_gamglinb_site': { es: 'SkinDrop: explora y compara skins de CS2.',
        en: 'SkinDrop: browse and compare CS2 skins.' },
    'datacenter-tycoon': { es: 'Simulador de gestión de un centro de datos, jugable en el navegador.',
        en: 'Data center management simulator, playable in the browser.' },
    'fit-track-android': { es: 'App Android para registrar entrenamientos y seguir la progresión.',
        en: 'Android app to log workouts and track progress.' },
    'openCam': { es: 'App de Windows que convierte tu móvil Android o iPhone en webcam, por USB o Wi-Fi. Libre y de código abierto.',
        en: 'Windows app that turns your Android or iPhone into a webcam, over USB or Wi-Fi. Free and open source.' },
    'OpenCroshair': { es: 'App de Windows hecha en Rust: pone miras personalizables sobre la pantalla mientras juegas.',
        en: 'Windows app written in Rust: puts customizable crosshairs on screen while you play.' },
    'proyecto-final-school-bus': { es: 'App Android para seguir el autobús escolar en tiempo real: el conductor comparte la ruta y las familias ven dónde está.',
        en: 'Android app to follow the school bus in real time: the driver shares the route and families see where it is.' },
    'JARVIS': { es: 'Asistente personal para Windows escrito en Rust: HUD, voz manos libres, agente que controla el PC, memoria SQLite e IA local o en la nube.',
        en: 'Personal assistant for Windows written in Rust: HUD, hands-free voice, an agent that controls the PC, SQLite memory and local or cloud AI.' },
    'nutriTrack': { es: 'App Android para seguimiento nutricional.',
        en: 'Android app for nutrition tracking.' },
    'openfy': { es: 'Reproductor de playlists open source para Android con importación desde YouTube y Spotify.',
        en: 'Open source playlist player for Android that imports from YouTube and Spotify.' },
    'OpenSuperMarketWebSim': { es: 'Simulador de gestión de supermercado jugable en el navegador.',
        en: 'Supermarket management simulator playable in the browser.' },
    'ps-anticheat-dashboard': { es: 'Panel web del anticheat de FiveM: registros, sanciones y estadísticas.',
        en: 'Web panel for the FiveM anticheat: logs, sanctions and statistics.' },
    'ps_anticheat_docs': { es: 'Documentación del anticheat ps_anticheat: instalación y configuración.',
        en: 'Documentation for the ps_anticheat anticheat: installation and configuration.' },
    'ps_scripts-documentation': { es: 'Documentación de los scripts premium de FiveM, con guías de instalación.',
        en: 'Documentation for the premium FiveM scripts, with installation guides.' },
    'pyLearn': { es: 'Web para aprender Python jugando.',
        en: 'Website for learning Python through play.' },
    'realtime-translate': { es: 'Traducción en tiempo real polaco → español para Android.',
        en: 'Real-time Polish → Spanish translation for Android.' },
    'sink-or-sail_web': { es: 'Juego web en 3D de navegación: zarpa en un barco y evita hundirte.',
        en: '3D web game about sailing: set off on a boat and avoid sinking.' },
    'SEO-Analyzer': { es: 'Analiza cualquier página y detecta mejoras SEO al instante.',
        en: 'Analyzes any page and spots SEO improvements instantly.' },
    'talleres-manes-web': { es: 'Sitio web oficial de Talleres Mañes.',
        en: 'Official website of Talleres Mañes.' },
    'Twitch-bot-viewer': { es: 'Monitoriza viewers y actividad de canales de Twitch.',
        en: 'Monitors viewers and activity on Twitch channels.' },
    'TwitchDowloader': { es: 'Descarga streams completos de Twitch para conservarlos o editarlos.',
        en: 'Downloads full Twitch streams so you can keep or edit them.' }
};

// Hosts known to allow iframe embedding (no X-Frame-Options / frame-ancestors)
const FRAMEABLE_HOSTS = ['pausiar.github.io', 'cegielnia.com', 'web-tau-two-22.vercel.app'];

function isFrameable(url) {
    try {
        const host = new URL(url).hostname;
        return FRAMEABLE_HOSTS.includes(host) || host.endsWith('.github.io');
    } catch { return false; }
}

// Known public repos; anything else falls back to the keyword match below
const CATEGORY_OVERRIDES = {
    'talleres-manes-web': 'web',
    'cegielnia.com': 'web',
    'SEO-Analyzer': 'web',
    'pyLearn': 'web',
    'cs_gamglinb_site': 'web',
    'OpenSuperMarketWebSim': 'games',
    'datacenter-tycoon': 'games',
    'sink-or-sail_web': 'games',
    'proyecto-final-school-bus': 'android',
    'openfy': 'android',
    'fit-track-android': 'android',
    'realtime-translate': 'android',
    'correturnos-pamesa': 'android',
    'Amplya-In-Out': 'android',
    'nutriTrack': 'android',
    'check-space': 'windows',
    'openCam': 'windows',
    'OpenCroshair': 'windows',
    'JARVIS': 'automation',
    'Twitch-bot-viewer': 'automation',
    'TwitchDowloader': 'automation',
    'ps-anticheat-dashboard': 'fivem',
    'ps_scripts-documentation': 'docs',
    'ps_anticheat_docs': 'docs',
    'RobRunGuide': 'docs'
};

// Category mapping for filtering
const CATEGORY_KEYWORDS = {
    web: ['web', 'site', 'landing', 'dashboard', 'html', 'css', 'javascript', 'typescript', 'frontend', 'vercel', 'pages'],
    games: ['game', 'juego', 'tycoon', 'simulator', 'roblox', 'unreal', 'godot', 'unity'],
    windows: ['windows', 'win32', 'desktop', 'overlay'],
    android: ['android', 'kotlin', 'mobile', 'app', 'track', 'fit'],
    automation: ['automation', 'tool', 'utility', 'python', 'workflow', 'translate', 'twitch'],
    fivem: ['fivem', 'lua', 'ps_', 'ox_', 'anticheat', 'carcrash', 'noradio', 'multijob', 'scoreboard', 'antiVDM', 'target', 'suicide', 'ammurobery', 'suelo', 'antitank', 'inventory', 'appearance', 'announces', 'reports', 'okok', 'ec_', 'bablo', 'mapeados', 'illenium', 'lux', 'nova'],
    docs: ['doc', 'documentation', 'docs', 'guide', 'manual']
};

// Public repos in minimal form [name, language, homepage], so none is missing if GitHub fails
const FALLBACK_REPOS = [
    ['talleres-manes-web', 'CSS', 'https://pausiar.github.io/talleres-manes-web/'],
    ['cegielnia.com', 'TypeScript', 'https://cegielnia.com'],
    ['SEO-Analyzer', 'JavaScript', 'https://online-seo-analyzer.vercel.app/'],
    ['pyLearn', 'TypeScript', 'https://pausiar.github.io/pyLearn/'],
    ['OpenSuperMarketWebSim', 'HTML', 'https://pausiar.github.io/OpenSuperMarketWebSim/'],
    ['cs_gamglinb_site', 'JavaScript', 'https://skindrop-cs2.vercel.app'],
    ['datacenter-tycoon', 'TypeScript', 'https://pausiar.github.io/datacenter-tycoon/'],
    ['proyecto-final-school-bus', 'HTML', 'https://pausiar.github.io/proyecto-final-school-bus/'],
    ['sink-or-sail_web', 'TypeScript', 'https://pausiar.github.io/sink-or-sail_web/'],
    ['openfy', 'Kotlin', 'https://pausiar.github.io/openfy/'],
    ['fit-track-android', 'Kotlin', 'https://pausiar.github.io/fit-track-android/'],
    ['realtime-translate', 'Kotlin', 'https://pausiar.github.io/realtime-translate/'],
    ['correturnos-pamesa', 'Kotlin', 'https://pausiar.github.io/correturnos-pamesa/'],
    ['Amplya-In-Out', 'CSS', 'https://pausiar.github.io/Amplya-In-Out/'],
    ['nutriTrack', 'Kotlin', null],
    ['check-space', 'JavaScript', 'https://pausiar.github.io/check-space/'],
    ['JARVIS', 'Rust', 'https://pausiar.github.io/JARVIS/'],
    ['Twitch-bot-viewer', 'Python', null],
    ['TwitchDowloader', 'HTML', 'https://twitchdowloader.vercel.app'],
    ['openCam', 'Rust', 'https://pausiar.github.io/openCam/'],
    ['OpenCroshair', 'Rust', null],
    ['ps_scripts-documentation', 'HTML', 'https://pausiar.github.io/ps_scripts-documentation/'],
    ['RobRunGuide', 'JavaScript', 'https://pausiar.github.io/RobRunGuide/']
].map(([name, language, homepage]) => ({
    name, language, homepage, html_url: `https://github.com/${GITHUB_USERNAME}/${name}`
}));

let projects = [];
let githubRepos = null; // null until real data arrives
let failed = false;

// Whole words only: "HUD " must not match "ud", nor "sistema " match "tema"
const ACADEMIC_WORDS = /(?<![\p{L}])(repaso|ejercicios?|práctica|academic|coursework|homework|asignatura|dam|daw|clase|tema|ud|unidad didáctica)(?![\p{L}])/u;

function isCourseWork(repo) {
    const name = repo.name.toLowerCase();
    if (EXCLUDE_PATTERNS.some(pattern => pattern.test(name))) return true;
    if (ACADEMIC_WORDS.test((repo.description || '').toLowerCase())) return true;
    if (repo.fork) return true;
    // Very small repos without pages or stars are likely tests
    return repo.size < 50 && !repo.has_pages && repo.stargazers_count === 0;
}

function getCategory(repo) {
    if (CATEGORY_OVERRIDES[repo.name]) return CATEGORY_OVERRIDES[repo.name];

    const lang = (repo.language || '').toLowerCase();
    const text = `${repo.name} ${repo.description || ''} ${lang} ${(repo.topics || []).join(' ')}`.toLowerCase();
    // Docs first: a documentation site written in HTML would otherwise match web
    for (const category of ['docs', 'fivem', 'android', 'games', 'windows', 'automation', 'web']) {
        if (CATEGORY_KEYWORDS[category].some(kw => text.includes(kw.toLowerCase()))) return category;
    }
    if (['kotlin', 'java'].includes(lang)) return 'android';
    if (lang === 'lua') return 'fivem';
    if (lang === 'python') return 'automation';
    return 'web';
}

function safeUrl(value) {
    try {
        const url = new URL(String(value || '').trim());
        return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
    } catch { return null; }
}

function formatTitle(name) {
    return name.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function daysSince(date) {
    return Math.floor((Date.now() - new Date(date)) / 86400000);
}

function getStatus(pushedAt) {
    if (!pushedAt) return null;
    const days = daysSince(pushedAt);
    if (days < 30) return 'active';
    if (days < 90) return 'recent';
    if (days < 180) return 'maintained';
    return 'archived';
}

function toProject(data) {
    return {
        ...data,
        frameable: Boolean(data.demoUrl) && isFrameable(data.demoUrl),
        shot: SCREENSHOTS[data.name] || null
    };
}

function fromRepo(repo) {
    return toProject({
        name: repo.name,
        title: TITLE_OVERRIDES[repo.name] || formatTitle(repo.name),
        description: DESCRIPTION_OVERRIDES[repo.name] || repo.description || NO_DESCRIPTION,
        category: getCategory(repo),
        tech: [...new Set([repo.language, ...(repo.topics || []).slice(0, 4)].filter(Boolean))].slice(0, 5),
        stars: repo.stargazers_count || 0,
        pushedAt: repo.pushed_at || null,
        status: getStatus(repo.pushed_at),
        isPrivate: false,
        repoUrl: safeUrl(repo.html_url),
        demoUrl: safeUrl(LIVE_PREVIEWS[repo.name] || repo.homepage)
    });
}

const curated = CURATED_PROJECTS.map(p => toProject({
    stars: 0, status: 'private', isPrivate: true, repoUrl: null, ...p, demoUrl: safeUrl(p.demoUrl)
}));
const curatedNames = new Set(curated.map(p => p.name));

// ProStack opens the wheel; then projects with a screenshot, then newest, undated last
function byDate(a, b) {
    return (b.name === 'CS_ProstackProject') - (a.name === 'CS_ProstackProject') || Boolean(b.shot) - Boolean(a.shot) || (Date.parse(b.pushedAt) || 0) - (Date.parse(a.pushedAt) || 0);
}

// The curated entry wins over a public repo with the same name
function buildProjects(publicRepos) {
    return [...curated, ...publicRepos.filter(r => !curatedNames.has(r.name)).map(fromRepo)].sort(byDate);
}

function readCache() {
    try {
        const { data, timestamp } = JSON.parse(localStorage.getItem(CACHE_KEY));
        if (!Array.isArray(data) || !data.length) return null;
        return { data, fresh: Date.now() - timestamp <= CACHE_DURATION };
    } catch { return null; }
}

function writeCache(data) {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
    } catch { /* storage full or blocked: not needed to work */ }
}

/** Repos from cache or API; a stale cache beats nothing, null if there is no data at all */
async function fetchRepos() {
    const cached = readCache();
    if (cached && cached.fresh) return cached.data;

    try {
        const all = [];
        for (let page = 1; ; page++) {
            const response = await fetch(`${GITHUB_API_BASE}/users/${GITHUB_USERNAME}/repos?per_page=100&page=${page}`, {
                headers: { Accept: 'application/vnd.github+json' }
            });
            if (!response.ok) throw new Error(`GitHub API error: ${response.status}`);
            const repos = await response.json();
            all.push(...repos.map(r => Object.fromEntries(CACHED_FIELDS.map(f => [f, r[f]]))));
            if (repos.length < 100) break;
        }
        if (!all.length) throw new Error('GitHub API returned no repos');
        writeCache(all);
        return all;
    } catch (error) {
        console.warn(error.message);
        return cached ? cached.data : null;
    }
}

function relativeDate(date) {
    const days = Math.max(0, daysSince(date));
    const format = new Intl.RelativeTimeFormat(I18N.lang, { numeric: 'auto' });
    if (days < 30) return format.format(-days, 'day');
    if (days < 365) return format.format(-Math.floor(days / 30), 'month');
    return format.format(-Math.floor(days / 365), 'year');
}

function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

function span(tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    return el;
}

function latestItem(repo) {
    const link = span('a', 'repo-row', '');
    link.href = safeUrl(repo.html_url) || `https://github.com/${GITHUB_USERNAME}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const time = span('time', 'repo-date', relativeDate(repo.pushed_at));
    time.dateTime = repo.pushed_at;
    link.append(span('span', 'repo-name', TITLE_OVERRIDES[repo.name] || repo.name),
        span('span', 'repo-lang', repo.language || ''), time);
    const item = document.createElement('li');
    item.append(link);
    return item;
}

function renderGitHub() {
    const repos = (githubRepos || []).filter(r => !r.private && !r.fork);
    const has = repos.length > 0;
    const newest = [...repos].sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));

    const languages = {};
    repos.forEach(r => { if (r.language) languages[r.language] = (languages[r.language] || 0) + 1; });
    const top = Object.keys(languages).sort((a, b) => languages[b] - languages[a]).slice(0, 4);

    setText('gh-repos', has ? repos.length : '—');
    setText('gh-stars', has ? repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0) : '—');
    setText('gh-last-push', has ? relativeDate(newest[0].pushed_at) : '—');
    setText('gh-langs', top.join(', ') || '—');
    setText('gh-status', failed ? I18N.t('app.noData') : '');

    const list = document.getElementById('gh-latest');
    if (list) {
        list.replaceChildren(...newest
            .filter(r => !curatedNames.has(r.name) && !isCourseWork(r))
            .slice(0, 6)
            .map(latestItem));
    }
}

async function init() {
    const wheel = window.ProjectWheel;
    const el = document.getElementById('project-wheel');
    const useWheel = Boolean(wheel && el);

    projects = [...curated].sort(byDate);
    if (useWheel) {
        wheel.mount(el);
        wheel.setProjects(projects);
    }

    githubRepos = await fetchRepos();
    failed = !githubRepos;
    projects = buildProjects(failed ? FALLBACK_REPOS : githubRepos.filter(r => !r.private && !isCourseWork(r)));
    if (useWheel) {
        wheel.setProjects(projects);
        wheel.setNotice(failed ? I18N.t('app.offline') : null);
    }
    renderGitHub();
}

document.addEventListener('i18n:change', () => {
    if (githubRepos || failed) renderGitHub();
    if (failed && window.ProjectWheel) window.ProjectWheel.setNotice(I18N.t('app.offline'));
});

window.PortfolioApp = { getProjects: () => projects };

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
})();
