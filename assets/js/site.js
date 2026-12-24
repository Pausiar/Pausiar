(() => {
    'use strict';

    // Las páginas legales no llevan el script inline del <head>.
    document.documentElement.classList.add('js');

    function initMenu() {
        const header = document.querySelector('.site-header');
        const toggle = document.querySelector('.nav-toggle');
        const menu = document.getElementById('nav-menu');
        if (!header || !toggle || !menu) return;

        const setOpen = open => {
            toggle.setAttribute('aria-expanded', String(open));
            header.classList.toggle('is-open', open);
        };
        const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

        toggle.addEventListener('click', () => setOpen(!isOpen()));
        menu.addEventListener('click', event => {
            if (event.target.closest('a')) setOpen(false);
        });
        document.addEventListener('click', event => {
            if (isOpen() && !header.contains(event.target)) setOpen(false);
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && isOpen()) {
                setOpen(false);
                toggle.focus();
            }
        });
        window.matchMedia('(min-width: 861px)').addEventListener('change', () => setOpen(false));
    }

    function initActiveSection() {
        const items = [...document.querySelectorAll('.nav-menu a[href^="#"]')]
            .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
            .filter(item => item.section);
        if (!items.length) return;

        let queued = false;
        const update = () => {
            queued = false;
            const line = window.innerHeight * 0.4;
            const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
            let current = null;
            items.forEach(item => {
                if (item.section.getBoundingClientRect().top <= line) current = item;
            });
            if (atEnd) current = items[items.length - 1];
            items.forEach(item => {
                if (item === current) item.link.setAttribute('aria-current', 'true');
                else item.link.removeAttribute('aria-current');
            });
        };
        const queue = () => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(update);
        };
        window.addEventListener('scroll', queue, { passive: true });
        window.addEventListener('resize', queue);
        update();
    }

    function initReveal() {
        const nodes = document.querySelectorAll('.reveal');
        if (!('IntersectionObserver' in window)) {
            nodes.forEach(node => node.classList.add('is-visible'));
            return;
        }
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -8% 0px' });
        nodes.forEach(node => observer.observe(node));
    }

    function initParallax() {
        const stage = document.querySelector('.hero-stage');
        if (!stage) return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        const finePointer = window.matchMedia('(pointer: fine)');
        let x = 0;
        let y = 0;
        let queued = false;

        const paint = () => {
            queued = false;
            const scroll = reduced.matches ? 0 : Math.min(window.scrollY, 900);
            stage.style.setProperty('--px', reduced.matches ? 0 : x.toFixed(3));
            stage.style.setProperty('--py', reduced.matches ? 0 : y.toFixed(3));
            stage.style.setProperty('--sy', scroll);
        };
        const queue = () => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(paint);
        };

        window.addEventListener('scroll', queue, { passive: true });
        window.addEventListener('pointermove', event => {
            if (reduced.matches || !finePointer.matches || window.scrollY > window.innerHeight) return;
            x = event.clientX / window.innerWidth - 0.5;
            y = event.clientY / window.innerHeight - 0.5;
            queue();
        }, { passive: true });
        reduced.addEventListener('change', queue);
        queue();
    }

    function init() {
        initMenu();
        initActiveSection();
        initReveal();
        initParallax();
    }

    if (document.readyState === 'complete') init();
    else document.addEventListener('DOMContentLoaded', init, { once: true });
})();
