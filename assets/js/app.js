/**
 * Pausiar Portfolio - Main Application
 * Fetches projects from GitHub API, filters course work, renders with previews
 */

// Configuration
const GITHUB_USERNAME = 'Pausiar';
const GITHUB_API_BASE = 'https://api.github.com';
const CACHE_KEY = 'pausiar_portfolio_cache';
const CACHE_DURATION = 1000 * 60 * 30; // 30 minutes

// Icon paths for project cards
const iconPaths = {
    ai: 'M12 2a3 3 0 0 1 3 3v1h1a3 3 0 0 1 3 3v1h1a2 2 0 1 1 0 4h-1v1a3 3 0 0 1-3 3h-1v1a3 3 0 1 1-6 0v-1H8a3 3 0 0 1-3-3v-1H4a2 2 0 1 1 0-4h1V9a3 3 0 0 1 3-3h1V5a3 3 0 0 1 3-3Zm-3 6a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H9Zm1 3h2v2h-2v-2Zm4 0h2v2h-2v-2Z',
    mobile: 'M8 2h8a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Zm0 2a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1H8Zm2 13h4v2h-4v-2Z',
    web: 'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5v2h3v2H7v-2h3v-2H5a2 2 0 0 1-2-2V5Zm2 0v10h14V5H5Z',
    docs: 'M6 2h8l5 5v15H6V2Zm7 2H8v16h9V8h-4V4Zm-2 8h4v2h-4v-2Zm-1 4h5v2h-5v-2Z',
    automation: 'M12 2 4 6v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10V6l-8-4Zm0 2.2 6 3V12c0 3.6-2.3 6.3-6 7.8-3.7-1.5-6-4.2-6-7.8V7.2l6-3ZM9 11h6v2H9v-2Z',
    game: 'M7 9h10a5 5 0 0 1 4.8 3.6l.7 2.5a3 3 0 0 1-5 2.9L15.6 16H8.4l-1.9 2a3 3 0 0 1-5-2.9l.7-2.5A5 5 0 0 1 7 9Zm1 2v2H6v2H4v-2H2v-2h2V9h2v2h2Zm9 .5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z',
    fivem: 'M7 9h10a5 5 0 0 1 4.8 3.6l.7 2.5a3 3 0 0 1-5 2.9L15.6 16H8.4l-1.9 2a3 3 0 0 1-5-2.9l.7-2.5A5 5 0 0 1 7 9Zm1 2v2H6v2H4v-2H2v-2h2V9h2v2h2Zm9 .5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z',
    github: 'M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.74.08-.74 1.21.09 1.85 1.25 1.85 1.25 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.53.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.49 5.93.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z',
    external: 'M14 3h7v7h-2V6.41l-9.29 9.3-1.42-1.42 9.3-9.29H14V3ZM5 5h6v2H7v10h10v-4h2v6H5V5Z'
};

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
    /^Pausiar$/i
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
// and map the repo name here, e.g. 'talleres-manes-web': 'assets/img/shots/talleres-manes-web.png'.
// Projects without a screenshot fall back to a live iframe preview (when the site allows
// being embedded) or to a placeholder tile.
const SCREENSHOTS = {
    'CS_ProstackProject': 'assets/img/shots/CS_ProstackProject.webp',
    'MenuQR': 'assets/img/shots/MenuQR.webp',
    'SEO-Analyzer': 'assets/img/shots/SEO-Analyzer.webp',
    'TwitchDowloader': 'assets/img/shots/TwitchDowloader.webp',
    'cs2-trustscore': 'assets/img/shots/cs2-trustscore.webp',
    'cs_gamglinb_site': 'assets/img/shots/cs_gamglinb_site.webp',
    'premium-scripting-web': 'assets/img/shots/premium-scripting-web.webp',
    'ps_database': 'assets/img/shots/ps_database.webp',
    'web-organic-growth': 'assets/img/shots/web-organic-growth.webp'
};

// Virtual viewport used to render live previews inside the cards
const LIVE_PREVIEW_WIDTH = 1280;
const LIVE_PREVIEW_HEIGHT = 800;

// Private repos with a public demo; the code link is intentionally omitted
const CURATED_PROJECTS = [
    {
        id: 'private-prostack', name: 'CS_ProstackProject', title: 'ProStack CS2',
        description: 'Analítica de equipo y constructor de estrategias para CS2 con datos de demos.',
        category: 'web', icon: 'web', tech: ['TypeScript', 'Web', 'CS2'],
        language: 'TypeScript', stars: 0, updatedAt: '2026-10-30T01:55:44Z', pushedAt: '2026-10-30T01:55:44Z',
        repoUrl: null, demoUrl: 'https://cs-prostack-project.vercel.app/', hasPages: false,
        status: 'Código privado', topics: [], isPrivate: true
    },
    {
        id: 'private-nitroflow', name: 'NitroFlow', title: 'NitroFlow',
        description: 'Optimizador inteligente para Windows: limpia y acelera el equipo sin configurar nada.',
        category: 'automation', icon: 'automation', tech: ['TypeScript', 'Windows', 'Web'],
        language: 'TypeScript', stars: 0, updatedAt: '2026-10-24T00:56:23Z', pushedAt: '2026-10-24T00:56:23Z',
        repoUrl: null, demoUrl: 'https://web-tau-two-22.vercel.app/', hasPages: false,
        status: 'Código privado', topics: [], isPrivate: true
    },
    {
        id: 'private-organicgrowth', name: 'web-organic-growth', title: 'OrganicGrowth AI',
        description: 'Crecimiento orgánico con IA: SEO y GEO para posicionar negocios en buscadores y asistentes.',
        category: 'automation', icon: 'ai', tech: ['TypeScript', 'IA', 'SEO'],
        language: 'TypeScript', stars: 0, updatedAt: '2026-10-23T21:17:30Z', pushedAt: '2026-10-23T21:17:30Z',
        repoUrl: null, demoUrl: 'https://web-organic-growth-main.vercel.app/', hasPages: false,
        status: 'Código privado', topics: [], isPrivate: true
    },
    {
        id: 'private-trustscore', name: 'cs2-trustscore', title: 'CS2 Trust Score',
        description: 'Comprobador del Trust Score de CS2 con datos de Steam, FACEIT y Leetify.',
        category: 'web', icon: 'web', tech: ['TypeScript', 'Steam', 'FACEIT'],
        language: 'TypeScript', stars: 0, updatedAt: '2026-10-23T16:36:51Z', pushedAt: '2026-10-23T16:36:51Z',
        repoUrl: null, demoUrl: 'https://cs2-trustscore.vercel.app/', hasPages: false,
        status: 'Código privado', topics: [], isPrivate: true
    },
    {
        id: 'private-psdatabase', name: 'ps_database', title: 'PS Database',
        description: 'Panel web y base de datos para gestionar scripts premium de FiveM.',
        category: 'fivem', icon: 'fivem', tech: ['TypeScript', 'FiveM', 'SQL'],
        language: 'TypeScript', stars: 0, updatedAt: '2026-10-14T11:15:33Z', pushedAt: '2026-10-14T11:15:33Z',
        repoUrl: null, demoUrl: 'https://psdatabase.vercel.app/', hasPages: false,
        status: 'Código privado', topics: [], isPrivate: true
    },
    {
        id: 'private-premiumscripting', name: 'premium-scripting-web', title: 'Premium Scripting',
        description: 'Web comercial para vender scripts premium de FiveM: catálogo y planes.',
        category: 'web', icon: 'web', tech: ['TypeScript', 'FiveM', 'Web'],
        language: 'TypeScript', stars: 0, updatedAt: '2026-05-31T18:12:46Z', pushedAt: '2026-05-31T18:12:46Z',
        repoUrl: null, demoUrl: 'https://premium-scripting-web.vercel.app/', hasPages: false,
        status: 'Código privado', topics: [], isPrivate: true
    },
    {
        id: 'private-menuqr', name: 'MenuQR', title: 'MenuQR',
        description: 'Menú digital QR multilingüe para restaurantes, con carta editable y vista móvil.',
        category: 'web', icon: 'web', tech: ['TypeScript', 'QR', 'Web'],
        language: 'TypeScript', stars: 0, updatedAt: '2026-04-26T18:07:00Z', pushedAt: '2026-04-26T18:07:00Z',
        repoUrl: null, demoUrl: 'https://menu-qr-one-beta.vercel.app/', hasPages: false,
        status: 'Código privado', topics: [], isPrivate: true
    }
];

const TITLE_OVERRIDES = {
    'cegielnia.com': 'Ceramika Sośnica',
    'cs_gamglinb_site': 'SkinDrop CS2',
    'HeadsUpRoblox': 'Heads Up! Mountain Mayhem',
    'OpenSuperMarketWebSim': 'Supermarket Tycoon',
    'ps-anticheat-dashboard': 'PS Anticheat Dashboard',
    'ps_anticheat_docs': 'PS Anticheat Docs',
    'ps_scripts-documentation': 'Documentación de scripts',
    'talleres-manes-web': 'Talleres Mañes',
    'TwitchDowloader': 'Twitch Downloader'
};

const DESCRIPTION_OVERRIDES = {
    'Amplya-In-Out': 'App Android para fichar entradas y salidas laborales.',
    'cegielnia.com': 'Web de Ceramika Sośnica, fábrica de ladrillo y cerámica desde 1925.',
    'check-space': 'Visualizador de disco para Windows y Linux: descubre qué ocupa tu almacenamiento.',
    'correturnos-pamesa': 'Digitaliza la plantilla Excel de turnos con cálculos automáticos y exportación CSV.',
    'cs_gamglinb_site': 'SkinDrop: explora y compara skins de CS2.',
    'fit-track-android': 'App Android para registrar entrenamientos y seguir la progresión.',
    'HeadsUpRoblox': 'Juego cooperativo de Roblox para 2–8 jugadores, en desarrollo activo.',
    'JARVIS': 'Asistente personal en Python para automatizar tareas y consultas.',
    'nutriTrack': 'App Android para seguimiento nutricional.',
    'openfy': 'Reproductor de playlists open source para Android con importación desde YouTube y Spotify.',
    'OpenSuperMarketWebSim': 'Simulador de gestión de supermercado jugable en el navegador.',
    'ps-anticheat-dashboard': 'Panel web del anticheat de FiveM: registros, sanciones y estadísticas.',
    'ps_anticheat_docs': 'Documentación del anticheat ps_anticheat: instalación y configuración.',
    'ps_scripts-documentation': 'Documentación de los scripts premium de FiveM, con guías de instalación.',
    'pyLearn': 'Web para aprender Python jugando.',
    'realtime-translate': 'Traducción en tiempo real polaco → español para Android.',
    'SEO-Analyzer': 'Analiza cualquier página y detecta mejoras SEO al instante.',
    'talleres-manes-web': 'Sitio web oficial de Talleres Mañes.',
    'Twitch-bot-viewer': 'Monitoriza viewers y actividad de canales de Twitch.',
    'TwitchDowloader': 'Descarga streams completos de Twitch para conservarlos o editarlos.'
};

// Hosts known to allow iframe embedding (no X-Frame-Options / frame-ancestors)
const FRAMEABLE_HOSTS = ['pausiar.github.io', 'cegielnia.com', 'web-tau-two-22.vercel.app'];

function isFrameable(url) {
    try {
        const host = new URL(url).hostname;
        return FRAMEABLE_HOSTS.includes(host) || host.endsWith('.github.io');
    } catch { return false; }
}

// Category mapping for filtering
const CATEGORY_KEYWORDS = {
    web: ['web', 'site', 'landing', 'dashboard', 'html', 'css', 'javascript', 'typescript', 'frontend', 'vercel', 'pages'],
    android: ['android', 'kotlin', 'mobile', 'app', 'track', 'fit'],
    automation: ['automation', 'tool', 'utility', 'script', 'python', 'workflow', 'translate', 'check-space', 'twitch'],
    fivem: ['fivem', 'lua', 'ps_', 'ox_', 'anticheat', 'carcrash', 'noradio', 'multijob', 'scoreboard', 'antiVDM', 'target', 'suicide', 'ammurobery', 'suelo', 'antitank', 'inventory', 'appearance', 'announces', 'reports', 'okok', 'ec_', 'bablo', 'mapeados', 'illenium', 'lux', 'nova'],
    docs: ['doc', 'documentation', 'docs', 'guide', 'manual']
};

// DOM Elements
const projectsGrid = document.getElementById('projects-grid');
const projectsLoading = document.getElementById('projects-loading');
const filterBtns = document.querySelectorAll('.filter-btn');
const modal = document.getElementById('project-modal');
const modalPreview = document.getElementById('modal-preview');
const modalTitle = document.getElementById('modal-title');
const modalDescription = document.getElementById('modal-description');
const modalTech = document.getElementById('modal-tech');
const modalLinks = document.getElementById('modal-links');
const modalClose = modal.querySelector('.modal-close');
const modalBackdrop = modal.querySelector('.modal-backdrop');

// Stats elements
const statsRepos = document.getElementById('stats-repos');
const statsStars = document.getElementById('stats-stars');
const statsLastPush = document.getElementById('stats-last-push');
const statsLangs = document.getElementById('stats-langs');
const snapRepos = document.getElementById('snap-repos');
const snapStars = document.getElementById('snap-stars');
const snapLastPush = document.getElementById('snap-last-push');
const snapLangs = document.getElementById('snap-langs');
const latestRepos = document.getElementById('latest-repos');

// State
let allRepos = [];
let filteredProjects = [];
let currentFilter = 'all';
let selectedProject = null;

/**
 * Check if a repo should be excluded (course work)
 */
function isCourseWork(repo) {
    const name = repo.name.toLowerCase();
    const desc = (repo.description || '').toLowerCase();
    
    // Check exclude patterns
    for (const pattern of EXCLUDE_PATTERNS) {
        if (pattern.test(name)) return true;
    }
    
    // Check description for academic keywords
    const academicKeywords = ['repaso', 'ejercicio', 'práctica', 'academic', 'coursework', 'homework', 'asignatura', 'dam', 'daw', 'clase', 'tema ', 'ud ', 'unidad didáctica'];
    for (const kw of academicKeywords) {
        if (desc.includes(kw)) return true;
    }
    
    // Exclude forks
    if (repo.fork) return true;
    
    // Exclude very small/empty repos (likely test repos)
    if (repo.size < 50 && !repo.has_pages && repo.stargazers_count === 0) return true;
    
    return false;
}

/**
 * Determine project category from repo data
 */
function getProjectCategory(repo) {
    const name = repo.name.toLowerCase();
    const desc = (repo.description || '').toLowerCase();
    const lang = (repo.language || '').toLowerCase();
    const topics = repo.topics || [];
    const allText = `${name} ${desc} ${lang} ${topics.join(' ')}`.toLowerCase();
    
    // Docs first: a documentation site written in HTML would otherwise match web
    for (const category of ['docs', 'fivem', 'android', 'automation', 'web']) {
        for (const kw of CATEGORY_KEYWORDS[category]) {
            if (allText.includes(kw.toLowerCase())) return category;
        }
    }
    
    // Language-based fallback
    if (['kotlin', 'java'].includes(lang)) return 'android';
    if (lang === 'lua') return 'fivem';
    if (['html', 'css', 'javascript', 'typescript'].includes(lang)) return 'web';
    if (lang === 'python') return 'automation';
    
    return 'web';
}

/**
 * Get appropriate icon for project
 */
function getProjectIcon(category, repo) {
    const name = repo.name.toLowerCase();
    if (category === 'android') return 'mobile';
    if (category === 'fivem') return 'fivem';
    if (category === 'automation') return 'automation';
    if (category === 'docs') return 'docs';
    if (name.includes('ai') || name.includes('jarvis') || name.includes('nim')) return 'ai';
    return 'web';
}

/**
 * Format date for display
 */
function formatDate(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays < 1) return 'Hoy';
    if (diffDays < 7) return `Hace ${diffDays}d`;
    if (diffDays < 30) return `Hace ${Math.floor(diffDays / 7)}sem`;
    if (diffDays < 365) return `Hace ${Math.floor(diffDays / 30)}mes`;
    return date.toLocaleDateString('es-ES', { year: 'numeric', month: 'short' });
}

/**
 * Get status label for project
 */
function getProjectStatus(repo) {
    const daysSinceUpdate = Math.floor((Date.now() - new Date(repo.updated_at)) / (1000 * 60 * 60 * 24));
    if (daysSinceUpdate < 30) return 'Activo';
    if (daysSinceUpdate < 90) return 'Reciente';
    if (daysSinceUpdate < 180) return 'Mantenido';
    return 'Archivado';
}

/**
 * Fetch all repos from GitHub API with caching
 */
async function fetchRepos() {
    // Try cache first
    const cached = getCache();
    if (cached) {
        allRepos = cached;
        return cached;
    }
    
    try {
        let allPages = [];
        let page = 1;
        const perPage = 100;
        
        while (true) {
            const response = await fetch(`${GITHUB_API_BASE}/users/${GITHUB_USERNAME}/repos?per_page=${perPage}&page=${page}&sort=updated&direction=desc`, {
                headers: { 'Accept': 'application/vnd.github.v3+json' }
            });
            
            if (!response.ok) {
                if (response.status === 403) {
                    // Rate limited - use cached or fallback
                    console.warn('GitHub API rate limited');
                    break;
                }
                throw new Error(`GitHub API error: ${response.status}`);
            }
            
            const repos = await response.json();
            if (repos.length === 0) break;
            
            allPages = allPages.concat(repos);
            if (repos.length < perPage) break;
            page++;
        }
        
        allRepos = allPages;
        setCache(allPages);
        return allPages;
    } catch (error) {
        console.error('Failed to fetch repos:', error);
        // Return empty array, will use fallback
        return [];
    }
}

/**
 * Cache management
 */
function getCache() {
    try {
        const stored = localStorage.getItem(CACHE_KEY);
        if (!stored) return null;
        const { data, timestamp } = JSON.parse(stored);
        if (Date.now() - timestamp > CACHE_DURATION) {
            localStorage.removeItem(CACHE_KEY);
            return null;
        }
        return data;
    } catch { return null; }
}

function setCache(data) {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
    } catch (e) { console.warn('Cache write failed:', e); }
}

/**
 * Process repos into project data
 */
function processProjects(repos) {
    return repos
        .filter(repo => !isCourseWork(repo))
        .filter(repo => !repo.private)
        .map(repo => {
            const category = getProjectCategory(repo);
            const previewUrl = LIVE_PREVIEWS[repo.name] || (repo.homepage || '').trim();
            
            return {
                id: repo.id,
                name: repo.name,
                title: TITLE_OVERRIDES[repo.name] || formatTitle(repo.name),
                description: DESCRIPTION_OVERRIDES[repo.name] || repo.description || 'Sin descripción disponible',
                category,
                icon: getProjectIcon(category, repo),
                tech: extractTech(repo),
                language: repo.language,
                stars: repo.stargazers_count,
                updatedAt: repo.updated_at,
                pushedAt: repo.pushed_at,
                repoUrl: repo.html_url,
                demoUrl: previewUrl && isValidUrl(previewUrl) ? previewUrl : null,
                hasPages: repo.has_pages,
                status: getProjectStatus(repo),
                topics: repo.topics || [],
                isPrivate: false
            };
        })
        .sort((a, b) => new Date(b.pushedAt) - new Date(a.pushedAt));
}

/**
 * Merge API repos with curated private projects
 */
function mergeProjects(repos) {
    return [...CURATED_PROJECTS, ...processProjects(repos)]
        .sort((a, b) => new Date(b.pushedAt) - new Date(a.pushedAt));
}

/**
 * Format repo name to display title
 */
function formatTitle(name) {
    return name
        .replace(/-/g, ' ')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, c => c.toUpperCase());
}

/**
 * Extract technology tags from repo
 */
function extractTech(repo) {
    const tech = [];
    if (repo.language) tech.push(repo.language);
    if (repo.topics) tech.push(...repo.topics.slice(0, 4));
    // Deduplicate and limit
    return [...new Set(tech)].slice(0, 5);
}

/**
 * Validate URL
 */
function isValidUrl(string) {
    try { new URL(string); return true; } catch { return false; }
}

/**
 * Render SVG icon
 */
function svgIcon(name) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPaths[name] || iconPaths.web}"/></svg>`;
}

/**
 * Short project monogram (used by the card placeholder)
 */
function projectInitials(title) {
    return title.split(/[\s_-]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'P';
}

/**
 * Media shown at the top of a project card: screenshot, live preview or placeholder
 */
function renderThumbMedia(project, options = {}) {
    const title = escapeHtml(project.title);
    const shot = options.skipShot ? null : SCREENSHOTS[project.name];

    if (shot) {
        return `<img class="project-shot" src="${escapeHtml(shot)}" alt="Captura de ${title}" loading="lazy" decoding="async">`;
    }

    if (project.demoUrl && isFrameable(project.demoUrl)) {
        return `<iframe class="project-live" data-src="${escapeHtml(project.demoUrl)}" title="Vista previa en vivo de ${title}" width="${LIVE_PREVIEW_WIDTH}" height="${LIVE_PREVIEW_HEIGHT}" scrolling="no" tabindex="-1" aria-hidden="true" referrerpolicy="no-referrer"></iframe>`;
    }

    return `<div class="project-thumb-fallback" aria-hidden="true">
            <span class="project-thumb-mono">${escapeHtml(projectInitials(project.title))}</span>
            <span class="project-thumb-label">${project.demoUrl ? 'Demo disponible' : 'Sin captura'}</span>
        </div>`;
}

/**
 * Card thumbnail with badge and click target
 */
function renderThumb(project, options = {}) {
    const hasShot = !options.skipShot && Boolean(SCREENSHOTS[project.name]);
    const isLive = Boolean(project.demoUrl) && isFrameable(project.demoUrl);
    const badge = hasShot ? 'Captura' : isLive ? 'Vista en vivo' : project.demoUrl ? 'Demo' : 'Sin preview';
    const title = escapeHtml(project.title);

    let open = '';
    if (project.demoUrl) {
        open = isLive
            ? `<button class="project-thumb-open" type="button" data-preview="${escapeHtml(project.demoUrl)}" aria-label="Abrir vista previa de ${title}"><span>Abrir preview</span></button>`
            : `<a class="project-thumb-open" href="${escapeHtml(project.demoUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir demo de ${title} en una pestaña nueva"><span>Abrir demo</span></a>`;
    }

    return `<div class="project-thumb" data-name="${escapeHtml(project.name)}">
            ${renderThumbMedia(project, options)}
            ${open}
            <span class="project-thumb-badge${isLive ? ' is-live' : ''}">${badge}</span>
        </div>`;
}

/**
 * Scale the 1280x800 preview iframes down to the card width
 */
function scaleLiveFrame(frame) {
    const thumb = frame.parentElement;
    const width = thumb ? thumb.clientWidth : 0;
    if (!width) return;
    frame.style.transform = `scale(${width / LIVE_PREVIEW_WIDTH})`;
}

function scaleLivePreviews() {
    projectsGrid.querySelectorAll('.project-live').forEach(scaleLiveFrame);
}

/**
 * Only load a card preview once it is close to the viewport
 */
let livePreviewObserver = null;

function observeLivePreviews() {
    if (livePreviewObserver) livePreviewObserver.disconnect();
    const frames = projectsGrid.querySelectorAll('.project-live[data-src]');
    if (!frames.length) return;

    if (!('IntersectionObserver' in window)) {
        frames.forEach(loadLivePreview);
        return;
    }

    livePreviewObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            livePreviewObserver.unobserve(entry.target);
            loadLivePreview(entry.target);
        });
    }, { rootMargin: '300px 0px', threshold: 0 });

    frames.forEach(frame => {
        scaleLiveFrame(frame);
        livePreviewObserver.observe(frame);
    });
}

function loadLivePreview(frame) {
    const url = frame.dataset.src;
    if (!url) return;
    delete frame.dataset.src;
    frame.src = url;
}

/**
 * Render project cards
 */
function renderProjects(projects) {
    if (!projectsGrid) return;
    
    if (projects.length === 0) {
        projectsGrid.innerHTML = `
            <div class="no-projects" style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: var(--muted);">
                <svg viewBox="0 0 24 24" style="width: 48px; height: 48px; margin: 0 auto 16px; opacity: 0.5;" aria-hidden="true"><path d="M20 6h-8l-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2Zm0 14H4V8h6l2 2h8v10Z"/></svg>
                <p>No hay proyectos que coincidan con el filtro seleccionado.</p>
            </div>
        `;
        return;
    }
    
    projectsGrid.innerHTML = projects.map((project, index) => {
        const links = [];
        
        if (project.demoUrl) {
            const frameable = isFrameable(project.demoUrl);
            links.push(`<a href="${escapeHtml(project.demoUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${frameable ? 'Ver vista previa' : 'Abrir demo en pestaña nueva'} de ${escapeHtml(project.title)}" class="preview-link preview-btn" data-preview="${escapeHtml(project.demoUrl)}">${svgIcon('external')}</a>`);
        }
        
        if (project.repoUrl) {
            links.push(`<a href="${project.repoUrl}" target="_blank" rel="noopener noreferrer" aria-label="Repositorio de ${escapeHtml(project.title)}" class="repo-link">${svgIcon('github')}</a>`);
        }
        
        return `
            <article class="project-card reveal" data-category="${project.category}" data-name="${project.name}" style="transition-delay: ${index * 50}ms">
                ${renderThumb(project)}
                <div class="project-body">
                    <div class="project-top">
                        <div class="project-icon" aria-hidden="true">${svgIcon(project.icon)}</div>
                        <div class="project-links">
                            ${links.join('')}
                        </div>
                    </div>
                    <h3>${escapeHtml(project.title)}</h3>
                    <p>${escapeHtml(project.description)}</p>
                    <div class="project-tech">${project.tech.map(t => `<span>${escapeHtml(t)}</span>`).join('')}</div>
                    <div class="project-meta">
                        <span class="project-status">${escapeHtml(project.status)}</span>
                        <span class="project-updated">${formatDate(project.pushedAt)}</span>
                    </div>
                </div>
            </article>
        `;
    }).join('');
    
    // Preview links only open the modal for embeddable sites; the rest open in a new tab
    projectsGrid.querySelectorAll('.preview-link').forEach(link => {
        link.addEventListener('click', (e) => {
            const previewUrl = link.dataset.preview;
            if (!isFrameable(previewUrl)) return;
            e.preventDefault();
            const card = link.closest('.project-card');
            openModal(card.dataset.name, previewUrl);
        });
    });

    // Missing screenshot file: fall back to a live preview or a placeholder tile
    projectsGrid.querySelectorAll('.project-shot').forEach(img => {
        img.addEventListener('error', () => {
            const thumb = img.closest('.project-thumb');
            const project = thumb && allProjects.find(p => p.name === thumb.dataset.name);
            if (!thumb || !project) return;
            thumb.outerHTML = renderThumb(project, { skipShot: true });
            observeLivePreviews();
        });
    });
    
    // Trigger reveal animations and size the live previews
    requestAnimationFrame(() => {
        scaleLivePreviews();
        observeLivePreviews();
        projectsGrid.querySelectorAll('.project-card.reveal').forEach((card, i) => {
            setTimeout(() => card.classList.add('is-visible'), i * 50);
        });
    });
}

/**
 * Filter projects by category
 */
function filterProjects(category) {
    currentFilter = category;
    if (category === 'all') {
        filteredProjects = allProjects;
    } else {
        filteredProjects = allProjects.filter(p => p.category === category);
    }
    renderProjects(filteredProjects);
    updateFilterButtons(category);
}

/**
 * Update filter button states
 */
function updateFilterButtons(activeCategory) {
    filterBtns.forEach(btn => {
        const isActive = btn.dataset.filter === activeCategory;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive);
    });
}

/**
 * Open project preview modal
 */
function openModal(projectName, previewUrl) {
    const project = allProjects.find(p => p.name === projectName);
    if (!project) return;
    
    selectedProject = project;
    
    // Set preview content
    if (previewUrl && isValidUrl(previewUrl) && isFrameable(previewUrl)) {
        modalPreview.innerHTML = `<iframe src="${previewUrl}" title="Vista previa de ${project.title}" loading="lazy"></iframe>`;
    } else {
        modalPreview.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:center;height:100%;background:var(--bg);color:var(--muted);padding:24px;text-align:center;">
                <svg viewBox="0 0 24 24" style="width:48px;height:48px;margin-bottom:16px;opacity:0.5;" aria-hidden="true"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-3.86 0-7-2.34-7-7s3.14-7 7-7 7 2.34 7 7-3.14 7-7 7zm0-9.5c-1.38 0-2.5 1.12-2.5 2.5s1.12 2.5 2.5 2.5 2.5-1.12 2.5-2.5-1.12-2.5-2.5-2.5z"/></svg>
                <p>No hay vista previa disponible para este proyecto.</p>
            </div>
        `;
    }
    
    modalTitle.textContent = project.title;
    modalDescription.textContent = project.description;
    
    // Tech tags
    modalTech.innerHTML = project.tech.map(t => `<span class="tech-tag" style="border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--muted);padding:6px 10px;font-size:0.7rem;font-weight:500;">${escapeHtml(t)}</span>`).join('');
    
    // Links
    const links = [];
    if (project.demoUrl) {
        links.push(`<a href="${project.demoUrl}" target="_blank" rel="noopener noreferrer" class="primary">${svgIcon('external')} Ver Demo</a>`);
    }
    if (project.repoUrl) {
        links.push(`<a href="${project.repoUrl}" target="_blank" rel="noopener noreferrer" class="secondary">${svgIcon('github')} Ver Código</a>`);
    }
    modalLinks.innerHTML = links.join('');
    
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalClose.focus();
    
    // Trap focus
    trapFocus(modal);
}

/**
 * Close modal
 */
function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    modalPreview.innerHTML = '';
    selectedProject = null;
}

/**
 * Focus trap for modal accessibility
 */
function trapFocus(element) {
    const focusableElements = element.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    element.addEventListener('keydown', function handleTab(e) {
        if (e.key !== 'Tab') return;
        if (e.shiftKey) {
            if (document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            }
        } else {
            if (document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    });
}

/**
 * Escape HTML
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Update stats from repo data
 */
function updateStats(repos) {
    const publicRepos = repos.filter(r => !r.private && !r.fork);
    const totalStars = publicRepos.reduce((sum, r) => sum + r.stargazers_count, 0);
    const lastPush = publicRepos.length > 0 ? new Date(Math.max(...publicRepos.map(r => new Date(r.pushed_at)))) : null;
    const languages = [...new Set(publicRepos.map(r => r.language).filter(Boolean))];
    
    if (statsRepos) statsRepos.textContent = publicRepos.length;
    if (statsStars) statsStars.textContent = totalStars;
    if (statsLastPush) statsLastPush.textContent = lastPush ? formatDate(lastPush.toISOString()) : '—';
    if (statsLangs) statsLangs.textContent = languages.slice(0, 4).join(', ') + (languages.length > 4 ? ` +${languages.length - 4}` : '');
    
    if (snapRepos) snapRepos.textContent = publicRepos.length;
    if (snapStars) snapStars.textContent = totalStars;
    if (snapLastPush) snapLastPush.textContent = lastPush ? formatDate(lastPush.toISOString()) : '—';
    if (snapLangs) snapLangs.textContent = languages.slice(0, 4).join(', ');
    
    // Latest repos list
    if (latestRepos) {
        const latest = publicRepos
            .filter(r => !isCourseWork(r))
            .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
            .slice(0, 8)
            .map(r => `<span>${escapeHtml(TITLE_OVERRIDES[r.name] || r.name)}</span>`)
            .join('');
        latestRepos.innerHTML = latest;
    }
}

/**
 * Initialize navigation
 */
function initNav() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (!navToggle || !navMenu) return;
    
    navToggle.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('is-open');
        document.body.classList.toggle('menu-open', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    
    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('is-open');
            document.body.classList.remove('menu-open');
            navToggle.setAttribute('aria-expanded', 'false');
        });
    });
    
    // Highlight active section
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = navMenu.querySelectorAll('a[href^="#"]');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinks.forEach(link => {
                    link.setAttribute('aria-current', link.getAttribute('href') === `#${id}` ? 'page' : 'false');
                });
            }
        });
    }, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });
    
    sections.forEach(section => observer.observe(section));
}

/**
 * Initialize reveal animations
 */
function initReveal() {
    const elements = document.querySelectorAll('.section-heading, .service-item, .stack-card, .about-card, .contact-card, .legal-card, .reveal, .snapshot-card');
    elements.forEach(el => el.classList.add('reveal'));
    
    if (!('IntersectionObserver' in window)) {
        elements.forEach(el => el.classList.add('is-visible'));
        return;
    }
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    
    elements.forEach(el => observer.observe(el));
}

/**
 * Initialize filter buttons
 */
function initFilters() {
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterProjects(btn.dataset.filter);
        });
    });
}

/**
 * Card thumbnail interactions (delegated, since cards are re-rendered when filtering)
 */
function initProjectThumbs() {
    if (!projectsGrid) return;

    projectsGrid.addEventListener('click', (e) => {
        const opener = e.target.closest('.project-thumb-open[data-preview]');
        if (!opener) return;
        e.preventDefault();
        const card = opener.closest('.project-card');
        if (card) openModal(card.dataset.name, opener.dataset.preview);
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(scaleLivePreviews, 150);
    });
}

/**
 * Initialize modal
 */
function initModal() {
    modalClose.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', closeModal);
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
}

/**
 * Main initialization
 */
let allProjects = [];

async function init() {
    // Show loading state
    if (projectsLoading) projectsLoading.style.display = 'flex';
    if (projectsGrid) projectsGrid.style.display = 'none';
    
    // Fetch repos
    const repos = await fetchRepos();
    
    allProjects = mergeProjects(repos);
    filteredProjects = allProjects;
    
    if (repos.length > 0) {
        updateStats(repos);
    }
    
    if (projectsLoading) projectsLoading.style.display = 'none';
    if (projectsGrid) projectsGrid.style.display = 'grid';
    renderProjects(filteredProjects);
    
    // Initialize UI components
    initNav();
    initReveal();
    initFilters();
    initModal();
    initProjectThumbs();
    
    // Handle hash navigation
    if (window.location.hash) {
        const target = document.querySelector(window.location.hash);
        if (target) {
            setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 100);
        }
    }
}

// Start when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Export for debugging
window.PortfolioApp = { getProjects: () => allProjects, filterProjects, openModal, closeModal };