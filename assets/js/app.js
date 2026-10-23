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
    fivem: 'M7 9h10a5 5 0 0 1 4.8 3.6l.7 2.5a3 3 0 0 1-5 2.9L15.6 16H8.4l-1.9 2a3 3 0 0 1-5-2.9l.7-2.5A5 5 0 0 1 7 9Zm1 2v2H6v2H4v-2H2v-2h2V9h2v2h2Zm9 .5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z'
};

// Patterns to identify course/academic repos (to exclude)
const EXCLUDE_PATTERNS = [
    /^repaso-/i,
    /^repaso/i,
    /^ADA-/i,
    /^ADA-/i,
    /^IPE-/i,
    /^Spring_/i,
    /^JavaJPA/i,
    /^JPA/i,
    /^p2-/i,
    /^svproc-/i,
    /^Interfaces-/i,
    /^APICompleta-/i,
    /^repaso/i,
    /^Android-/i, // Many Android- repos are course exercises
    /^JuegoSostenibilidad/i,
    /^check-space-docs/i,
    /^AutoClipStudio-DOCS/i,
    /^JARVIS_Docs/i,
    /^ps_anticheat_docs/i,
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
    /^NIMChat$/i
];

// Known projects with live previews (GitHub Pages)
const LIVE_PREVIEWS = {
    'talleres-manes-web': 'https://talleresmanes.es/',
    'ps_scripts-documentation': 'https://pausiar.github.io/ps_scripts-documentation/',
    'rep-servicios-procesos': 'https://pausiar.github.io/rep-servicios-procesos/',
    'ADA-rep': 'https://pausiar.github.io/ADA-rep/',
    'fit-track-android': 'https://pausiar.github.io/fit-track-android/',
    'realtime-translate': 'https://pausiar.github.io/realtime-translate/',
    'correturnos-pamesa': 'https://pausiar.github.io/correturnos-pamesa/',
    'Amplya-In-Out': 'https://pausiar.github.io/Amplya-In-Out/',
    'repaso-ServerSocket': 'https://pausiar.github.io/repaso-ServerSocket/',
    'ADA-1av': 'https://pausiar.github.io/ADA-1av/',
    'repaso-IPE-final': 'https://pausiar.github.io/repaso-IPE-final/',
    'repaso-OdooPy': 'https://pausiar.github.io/repaso-OdooPy/',
    'RepasoSRVPROC': 'https://pausiar.github.io/RepasoSRVPROC/',
    'Typo_Mod': 'https://pausiar.github.io/Typo_Mod/',
    'ps-anticheat-dashboard': 'https://pausiar.github.io/ps-anticheat-dashboard/',
    'ps_anticheat_docs': 'https://pausiar.github.io/ps_anticheat_docs/',
    'JARVIS_Docs': 'https://pausiar.github.io/JARVIS_Docs/',
    'openfy': 'https://pausiar.github.io/openfy/',
    'cs_gamglinb_site': 'https://skindrop-cs2.vercel.app',
    'Pausiar': 'https://pausiar.github.io/'
};

// Category mapping for filtering
const CATEGORY_KEYWORDS = {
    web: ['web', 'site', 'landing', 'dashboard', 'html', 'css', 'javascript', 'typescript', 'frontend', 'vercel', 'pages'],
    android: ['android', 'kotlin', 'mobile', 'app', 'track', 'fit'],
    automation: ['automation', 'tool', 'utility', 'script', 'python', 'workflow', 'ai', 'translate', 'check-space', 'twitch'],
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
    
    for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        for (const kw of keywords) {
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
            const hasLivePreview = LIVE_PREVIEWS[repo.name] !== undefined;
            const previewUrl = LIVE_PREVIEWS[repo.name] || (repo.homepage || '').trim();
            
            return {
                id: repo.id,
                name: repo.name,
                title: formatTitle(repo.name),
                description: repo.description || 'Sin descripción disponible',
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
                topics: repo.topics || []
            };
        })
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
        const links = [
            `<a href="${project.repoUrl}" target="_blank" rel="noopener noreferrer" aria-label="Repositorio de ${project.title}" class="repo-link">${svgIcon('web')}</a>`
        ];
        
        if (project.demoUrl) {
            links.unshift(`<a href="${project.demoUrl}" target="_blank" rel="noopener noreferrer" aria-label="Ver demo en vivo de ${project.title}" class="preview-link preview-btn" data-preview="${project.demoUrl}">${svgIcon('web')}</a>`);
        }
        
        return `
            <article class="project-card reveal" data-category="${project.category}" data-name="${project.name}" style="transition-delay: ${index * 50}ms">
                <div class="project-top">
                    <div class="project-icon">${svgIcon(project.icon)}</div>
                    <div class="project-links">
                        ${links.join('')}
                    </div>
                </div>
                <h3>${escapeHtml(project.title)}</h3>
                <p>${escapeHtml(project.description)}</p>
                <div class="project-tech">${project.tech.map(t => `<span>${escapeHtml(t)}</span>`).join('')}</div>
                <span class="project-status">${project.status}</span>
            </article>
        `;
    }).join('');
    
    // Add click handlers for preview links
    projectsGrid.querySelectorAll('.preview-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const previewUrl = link.dataset.preview;
            const card = link.closest('.project-card');
            const projectName = card.dataset.name;
            openModal(projectName, previewUrl);
        });
    });
    
    // Add click handlers for repo links
    projectsGrid.querySelectorAll('.repo-link').forEach(link => {
        link.addEventListener('click', (e) => {
            // Allow default behavior (opens in new tab)
        });
    });
    
    // Trigger reveal animations
    requestAnimationFrame(() => {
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
    if (previewUrl && isValidUrl(previewUrl)) {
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
        links.push(`<a href="${project.demoUrl}" target="_blank" rel="noopener noreferrer" class="primary">${svgIcon('web')} Ver Demo</a>`);
    }
    links.push(`<a href="${project.repoUrl}" target="_blank" rel="noopener noreferrer" class="secondary">${svgIcon('web')} Ver Código</a>`);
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
            .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
            .slice(0, 8)
            .map(r => `<span>${escapeHtml(r.name)}</span>`)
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
    
    if (repos.length > 0) {
        // Process and filter
        allProjects = processProjects(repos);
        filteredProjects = allProjects;
        
        // Update stats
        updateStats(repos);
        
        // Render projects
        if (projectsLoading) projectsLoading.style.display = 'none';
        if (projectsGrid) projectsGrid.style.display = 'grid';
        renderProjects(filteredProjects);
    } else {
        // Fallback: show error state
        if (projectsLoading) {
            projectsLoading.innerHTML = `
                <div style="text-align:center;color:var(--muted);">
                    <svg viewBox="0 0 24 24" style="width:48px;height:48px;margin:0 auto 16px;opacity:0.5;" aria-hidden="true"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                    <p>No se pudieron cargar los proyectos. <button class="btn btn-secondary" onclick="location.reload()" style="margin-left:8px;padding:8px 16px;">Reintentar</button></p>
                </div>
            `;
        }
    }
    
    // Initialize UI components
    initNav();
    initReveal();
    initFilters();
    initModal();
    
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
window.PortfolioApp = { allProjects, filterProjects, openModal, closeModal };