(() => {
    'use strict';

    const KEY = 'pausiar_lang';
    const dict = { es: {}, en: {} };
    let lang = 'es';
    try {
        if (localStorage.getItem(KEY) === 'en') lang = 'en';
    } catch (e) { /* almacenamiento no disponible */ }

    function add(entries) {
        Object.assign(dict.es, entries && entries.es);
        Object.assign(dict.en, entries && entries.en);
    }

    function t(key, vars) {
        const text = dict[lang][key] ?? dict.es[key] ?? key;
        return text.replace(/\{(\w+)\}/g, (match, name) => (vars && name in vars ? vars[name] : match));
    }

    function pick(value) {
        if (value == null) return '';
        if (typeof value === 'string') return value;
        return value[lang] ?? value.es ?? '';
    }

    const attrPairs = el => el.dataset.i18nAttr.split(';').filter(Boolean).map(pair => pair.split(':').map(s => s.trim()));

    // El HTML está escrito en español: su texto original es el valor "es".
    document.querySelectorAll('[data-i18n]').forEach(el => { dict.es[el.dataset.i18n] = el.textContent; });
    document.querySelectorAll('[data-i18n-attr]').forEach(el => {
        attrPairs(el).forEach(([attr, key]) => { dict.es[key] = el.getAttribute(attr); });
    });

    function apply() {
        document.documentElement.lang = lang;
        document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
        document.querySelectorAll('[data-i18n-attr]').forEach(el => {
            attrPairs(el).forEach(([attr, key]) => el.setAttribute(attr, t(key)));
        });
        document.querySelectorAll('.lang-switch [data-lang]').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
        });
    }

    function set(next) {
        if (next !== 'es' && next !== 'en') return;
        lang = next;
        try { localStorage.setItem(KEY, lang); } catch (e) { /* sin persistencia */ }
        apply();
        document.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang } }));
    }

    add({
        en: {
            'meta.title': 'Pau Silvestre (Pausiar) | Full-stack developer',
            'meta.desc': "Pau Silvestre's portfolio (Pausiar): full-stack developer. Websites, apps and automations, with live demos and open source code.",
            'skip': 'Skip to content',
            'nav.label': 'Main navigation',
            'nav.menu': 'Menu',
            'nav.projects': 'Projects',
            'nav.experience': 'Experience',
            'nav.about': 'About',
            'nav.contact': 'Contact',
            'nav.lang': 'Language',
            'hero.avatarAlt': "Pau Silvestre's avatar",
            'hero.aka': 'Also known as Pausiar',
            'hero.tagline': 'Full-stack developer: I build websites, apps and automations.',
            'hero.projects': 'View projects',
            'hero.contact': 'Get in touch',
            'hero.altMenu': 'MenuQR home page, a digital QR code menu for restaurants',
            'hero.altPro': 'ProStack home page, an analysis platform for CS2 teams',
            'hero.altPhone': 'Mobile view of Twitch VOD Downloader, a tool to download Twitch videos',
            'projects.eyebrow': 'Projects',
            'projects.title': 'Pick a cartridge.',
            'projects.lead': 'Websites, apps, automations and scripts. Browse the cartridges and insert the one you want to see.',
            'xp.eyebrow': 'Background',
            'xp.title': 'Experience and education',
            'xp.work': 'Experience',
            'xp.1.date': '1–5 Jun 2026',
            'xp.1.title': 'Internship · Amplya, Ingeniería del Software',
            'xp.1.text': 'Second period: AI-powered automations.',
            'xp.2.date': '27 Apr – 25 May 2026',
            'xp.2.title': 'Erasmus internship (Euro Trainee grant) · Mikrozet, Wrocław, Poland',
            'xp.2.text': 'Repairing computers, laptops and mobile devices, and creating a website.',
            'xp.3.date': '9 Jul 2025 – 29 Apr 2026',
            'xp.3.title': 'Programming Lead · WantedRP',
            'xp.3.text': 'Custom scripts and organizing the programming team for private projects.',
            'xp.4.date': '16 Mar – 23 Apr 2026',
            'xp.4.title': 'Internship · Amplya, Ingeniería del Software',
            'xp.4.text': 'First period: website redesigns and an Android app.',
            'xp.5.date': '10 Nov – 31 Dec 2025',
            'xp.5.title': 'Internship · Talleres Mañes Fanfelle',
            'xp.5.text': 'Creating the company website.',
            'ed.title': 'Education',
            'ed.1.date': '2026 – present',
            'ed.1.title': 'Specialization Course in Artificial Intelligence and Big Data',
            'ed.2.title': 'Higher Vocational Diploma in Multiplatform Application Development',
            'ed.3.title': 'Advanced Course in Microcomputer Systems and Networks (30 ECTS, 750 hours)',
            'ed.4.title': 'Baccalaureate in Science',
            'more.title': 'Courses, spoken and programming languages',
            'more.courses': 'Courses',
            'more.c1': 'Occupational Risk Prevention, basic level (INVASSAT, 2025)',
            'more.c2': 'Food hygiene for food handlers, 5 h (99Labs, 2026)',
            'more.c3': 'Elementary music studies, viola (Centre Municipal de les Arts Rafael Martí de Viciana, 2014–2018)',
            'more.languages': 'Languages',
            'more.l1': 'English C1 (Pearson)',
            'more.l2': 'Valencian (native), B2 JQCV',
            'more.code': 'Programming',
            'more.mid': 'Intermediate',
            'more.basic': 'Basic',
            'about.title': 'About me',
            'about.text': "I'm Pau Silvestre, Pausiar online. I studied Multiplatform Application Development and I'm now specializing in Artificial Intelligence and Big Data. I've built websites, an Android app and AI-powered automations for companies, and led a programming team.",
            'gh.title': 'GitHub activity',
            'gh.repos': 'Public repos',
            'gh.stars': 'Stars',
            'gh.last': 'Last activity',
            'gh.langs': 'Top languages',
            'gh.recent': 'Recent repositories',
            'contact.title': 'Shall we work together?',
            'footer.label': 'Footer links',
            'footer.top': 'Back to top',
            'footer.privacy': 'Privacy (in Spanish)',
            'footer.cookies': 'Cookies (in Spanish)',
            'footer.legal': 'Legal notice (in Spanish)',
            'footer.terms': 'Terms (in Spanish)'
        }
    });

    window.I18N = { get lang() { return lang; }, add, t, pick, set };

    document.addEventListener('click', event => {
        const button = event.target.closest('.lang-switch [data-lang]');
        if (button && button.dataset.lang !== lang) set(button.dataset.lang);
    });

    apply();
})();
