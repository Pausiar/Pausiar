/* Rueda de proyectos: cartuchos 3D, consola y pantalla. Expone window.ProjectWheel. */
(function () {
  'use strict';

  const STEP_DEG = 26;
  const RADIUS = 2.65;      // en anchos de cartucho
  const SHOW = 3.2;         // distancia máxima visible
  const BUILD = 4;          // distancia a la que se crean las caras y se pide la imagen
  const CIRCULAR_MIN = 7;
  const MAX_LAG = 2.5;      // pasos pendientes antes de ignorar más pulsaciones
  const CATEGORIES = ['web', 'games', 'android', 'windows', 'automation', 'fivem', 'docs'];
  const TONES = { web: 'sky', docs: 'sky', games: 'sky', android: 'sand', windows: 'sand', automation: 'sand', fivem: 'sand' };
  const SOUND_KEY = 'pausiar_sound';

  const ICONS = {
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
    android: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    automation: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
    fivem: '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M8 10.5v4M6 12.5h4M15.5 11.5v.01M17.5 13.5v.01"/>',
    docs: '<path d="M6 2.5h8l4.5 4.5v14.5H6zM14 2.5V7h4.5M9 12h6M9 16h6"/>',
    games: '<path d="M7.5 8.5h9a4.5 4.5 0 0 1 4.4 5.4l-.4 1.7a2.2 2.2 0 0 1-3.9.7l-1.8-2.3H9.2l-1.8 2.3a2.2 2.2 0 0 1-3.9-.7l-.4-1.7A4.5 4.5 0 0 1 7.5 8.5z"/><path d="M7.5 11.5v3M6 13h3M15.5 12.8h.01M17.8 14.6h.01"/>',
    windows: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M3 9.5h18M7 7h.01M10 7h.01"/>',
    prev: '<path d="m14.5 5-7 7 7 7"/>',
    next: '<path d="m9.5 5 7 7-7 7"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    soundOn: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    soundOff: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>'
  };

  I18N.add({
    es: {
      'wheel.label': 'Proyectos', 'wheel.role': 'carrusel', 'wheel.filters': 'Filtrar proyectos',
      'wheel.cat.all': 'Todos', 'wheel.cat.web': 'Web', 'wheel.cat.android': 'Android',
      'wheel.cat.automation': 'Automatización', 'wheel.cat.fivem': 'FiveM', 'wheel.cat.docs': 'Documentación',
      'wheel.cat.games': 'Juegos', 'wheel.cat.windows': 'Apps Windows',
      'wheel.sound': 'Sonido', 'wheel.prev': 'Cartucho anterior', 'wheel.next': 'Cartucho siguiente',
      'wheel.insert': 'Insertar cartucho', 'wheel.loading': 'Cargando proyectos…',
      'wheel.empty': 'No hay proyectos que mostrar.', 'wheel.close': 'Cerrar y expulsar el cartucho',
      'wheel.demo': 'Ver demo', 'wheel.code': 'Ver código', 'wheel.private': 'Código privado',
      'wheel.newtab': '(se abre en una pestaña nueva)', 'wheel.preview': 'Vista previa de {n}',
      'wheel.updated': 'Actualizado el {n}', 'wheel.star': '1 estrella', 'wheel.stars': '{n} estrellas',
      'wheel.status.private': 'Proyecto privado', 'wheel.status.active': 'Activo',
      'wheel.status.recent': 'Reciente', 'wheel.status.maintained': 'Mantenido', 'wheel.status.archived': 'Archivado'
    },
    en: {
      'wheel.label': 'Projects', 'wheel.role': 'carousel', 'wheel.filters': 'Filter projects',
      'wheel.cat.all': 'All', 'wheel.cat.web': 'Web', 'wheel.cat.android': 'Android',
      'wheel.cat.automation': 'Automation', 'wheel.cat.fivem': 'FiveM', 'wheel.cat.docs': 'Documentation',
      'wheel.cat.games': 'Games', 'wheel.cat.windows': 'Windows apps',
      'wheel.sound': 'Sound', 'wheel.prev': 'Previous cartridge', 'wheel.next': 'Next cartridge',
      'wheel.insert': 'Insert cartridge', 'wheel.loading': 'Loading projects…',
      'wheel.empty': 'No projects to show.', 'wheel.close': 'Close and eject the cartridge',
      'wheel.demo': 'View demo', 'wheel.code': 'View code', 'wheel.private': 'Private code',
      'wheel.newtab': '(opens in a new tab)', 'wheel.preview': 'Preview of {n}',
      'wheel.updated': 'Updated {n}', 'wheel.star': '1 star', 'wheel.stars': '{n} stars',
      'wheel.status.private': 'Private project', 'wheel.status.active': 'Active',
      'wheel.status.recent': 'Recent', 'wheel.status.maintained': 'Maintained', 'wheel.status.archived': 'Archived'
    }
  });

  const t = (key, n) => I18N.t('wheel.' + key, { n });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  let root = null;
  let ui = {};
  let projects = null;      // null = todavía cargando
  let pending = null;       // lista recibida con la pantalla abierta
  let filter = 'all';
  let allCarts = [];
  let carts = [];           // cartuchos del filtro actual, en orden
  let state = 'idle';       // idle | inserting | open | ejecting
  let pos = 0;
  let target = 0;
  let velocity = 0;
  let current = -1;
  let frame = 0;
  let lastTime = 0;
  let wantFocus = false;    // el foco debe pasar al cartucho central en cuanto sea visible
  let insertOnSettle = false;
  let notice = null;

  /* ---------- Utilidades ---------- */

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // Solo recibe claves de ICONS, nunca datos de proyectos
  function icon(name) {
    const node = el('span', 'wheel-icon');
    node.setAttribute('aria-hidden', 'true');
    node.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
    return node;
  }

  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const isHttp = (url) => /^https?:\/\//i.test(url || '');
  const category = (p) => (CATEGORIES.includes(p.category) ? p.category : 'web');
  const tone = (p) => TONES[category(p)];
  const circular = () => carts.length >= CIRCULAR_MIN;

  function distance(index, from) {
    const d = index - from;
    const n = carts.length;
    return circular() ? d - n * Math.floor(d / n + 0.5) : d;
  }

  /* ---------- Sonido ---------- */

  let audio = null;
  let soundOn = false;
  try { soundOn = localStorage.getItem(SOUND_KEY) === 'on'; } catch (e) { /* sin almacenamiento */ }

  function note(at, type, from, to, length, peak) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + at;
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  const SOUNDS = {
    step: () => note(0, 'triangle', 1500, 700, 0.045, 0.06),
    insert: () => { note(0.5, 'sine', 150, 55, 0.16, 0.15); note(0.53, 'triangle', 1100, 500, 0.04, 0.07); },
    power: () => { note(0, 'sine', 523, 523, 0.22, 0.07); note(0.12, 'sine', 784, 784, 0.4, 0.07); },
    eject: () => { note(0, 'triangle', 800, 1300, 0.05, 0.07); note(0.03, 'sine', 80, 170, 0.16, 0.12); }
  };

  function play(name) {
    if (!soundOn) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!audio) {
      const activation = navigator.userActivation;
      if (!Ctx || (activation && !activation.isActive)) return;
      audio = new Ctx();
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    SOUNDS[name]();
  }

  /* ---------- Cartucho ---------- */

  // Etiqueta dibujada para proyectos sin captura
  function artwork(project) {
    const words = String(project.title).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    const mark = words.length > 1 ? words[0][0] + words[1][0] : (words[0] || '?').slice(0, 2);
    let hash = 0;
    for (const ch of String(project.name)) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;

    const art = el('div', 'cart-art');
    art.dataset.art = hash % 3;
    const kind = el('span', 'cart-art-kind');
    kind.append(icon(category(project)), el('span', '', t('cat.' + category(project))));
    art.append(kind, el('span', 'cart-art-mark', mark[0].toUpperCase() + mark.slice(1)));
    return art;
  }

  // Captura si existe; si falta o falla, etiqueta dibujada
  function picture(project) {
    if (!project.shot) return artwork(project);
    const img = el('img');
    img.alt = '';
    img.decoding = 'async';
    img.draggable = false;
    img.addEventListener('error', () => img.replaceWith(artwork(project)), { once: true });
    img.src = project.shot;
    return img;
  }

  function createCart(project) {
    const node = el('div', 'cart');
    node.dataset.tone = tone(project);
    const hit = el('button', 'cart-hit');
    hit.type = 'button';
    hit.tabIndex = -1;
    node.append(hit);
    const cart = { project, key: JSON.stringify(project), node, hit, label: null, shadow: null };
    labelCart(cart);
    return cart;
  }

  function labelCart(cart) {
    cart.hit.setAttribute('aria-label', cart.project.title + ', ' + t('cat.' + category(cart.project)));
    const art = cart.label && cart.label.querySelector('.cart-art');
    if (art) art.replaceWith(artwork(cart.project));
  }

  function buildFaces(cart) {
    const faces = {};
    for (const side of ['core', 'core is-back', 'front', 'back', 'right', 'left', 'top', 'bottom', 'tr', 'tl', 'br', 'bl']) {
      faces[side] = el('div', 'cart-face cart-' + side);
      faces[side].setAttribute('aria-hidden', 'true');
    }
    cart.label = el('div', 'cart-label');
    cart.label.append(picture(cart.project));
    const strip = el('div', 'cart-strip');
    strip.append(icon(category(cart.project)), el('span', '', cart.project.title));
    faces.front.append(cart.label, strip, el('div', 'cart-grip'));
    faces.back.append(el('div', 'cart-screws'));
    cart.shadow = el('div', 'cart-shadow');
    cart.node.prepend(cart.shadow, ...Object.values(faces));
  }

  /* ---------- Rueda ---------- */

  // Misma lista de funciones siempre, para que WAAPI interpole sin matrices
  function pose(d, y, z, tilt) {
    const r = ui.ring.offsetWidth * RADIUS;
    return `translate3d(0px, ${y}px, ${z}px) translateZ(${-r}px) rotateY(${d * STEP_DEG}deg) translateZ(${r}px) rotateX(${tilt}deg)`;
  }

  function restPose(d) {
    const lift = Math.max(0, 1 - Math.abs(d));
    return pose(d, -6 * lift, 44 * lift, -6);
  }

  function insertedPose() {
    const toSlot = ui.front.offsetTop - ui.ring.offsetTop - ui.ring.offsetHeight;
    return pose(0, Math.round(toSlot + ui.ring.offsetHeight * 0.44), 0, 0);
  }

  function render() {
    carts.forEach((cart, i) => {
      const d = distance(i, pos);
      const away = Math.abs(d);
      if (away <= BUILD && !cart.label) buildFaces(cart);
      const visible = away <= SHOW;
      cart.node.style.visibility = visible ? '' : 'hidden';
      if (!visible) return;
      const inside = i === current && (state === 'inserting' || state === 'open');
      cart.node.style.transform = inside ? insertedPose() : restPose(d);
      cart.node.style.setProperty('--fade', clamp((away - 0.4) * 0.2, 0, 0.5).toFixed(3));
    });
    if (wantFocus && carts[current] && Math.abs(distance(current, pos)) <= SHOW) {
      carts[current].hit.focus({ preventScroll: true });
      wantFocus = false;
    }
  }

  function tick(now) {
    frame = 0;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    // Muelle con amortiguación crítica, solución exacta
    const omega = 11;
    const x = pos - target;
    const a = velocity + omega * x;
    const decay = Math.exp(-omega * dt);
    pos = target + (x + a * dt) * decay;
    velocity = (velocity - omega * a * dt) * decay;
    if (reduced.matches || (Math.abs(pos - target) < 0.001 && Math.abs(velocity) < 0.01)) return settle();
    render();
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function settle() {
    stop();
    velocity = 0;
    // pos y target se devuelven al rango [0, n) para que no crezcan sin fin
    pos = target = circular() ? mod(target, carts.length) : target;
    render();
    if (insertOnSettle) {
      insertOnSettle = false;
      insert();
    }
  }

  function spinTo(next) {
    target = circular() ? next : clamp(next, 0, Math.max(0, carts.length - 1));
    setCurrent(circular() ? mod(target, carts.length) : target);
    if (reduced.matches) return settle();
    if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function setCurrent(index, silent) {
    if (index === current) return;
    if (carts[current]) carts[current].hit.tabIndex = -1;
    current = index;
    if (carts[current]) carts[current].hit.tabIndex = 0;
    if (!silent) play('step');
    paintCaption();
  }

  function step(delta) {
    if (state !== 'idle' || !carts.length || Math.abs(target - pos) > MAX_LAG) return;
    insertOnSettle = false;
    spinTo(target + delta);
  }

  function goTo(index) {
    insertOnSettle = false;
    spinTo(target + distance(index, target));
  }

  function hasCartFocus() {
    return wantFocus || ui.ring.contains(document.activeElement);
  }

  // Reconstruye la lista visible manteniendo el cartucho actual si sigue presente
  function rebuild(animate) {
    const focused = hasCartFocus();
    const name = current > 0 && carts[current] && carts[current].project.name;
    const known = new Map(allCarts.map((c) => [c.key, c]));
    allCarts = (projects || []).map((p) => known.get(JSON.stringify(p)) || createCart(p));
    carts = allCarts.filter((c) => filter === 'all' || category(c.project) === filter);

    stop();
    velocity = 0;
    insertOnSettle = false;
    allCarts.forEach((c) => { c.hit.tabIndex = -1; });
    current = -1;
    const index = Math.max(0, carts.findIndex((c) => c.project.name === name));
    ui.ring.replaceChildren(...carts.map((c) => c.node));
    pos = target = carts.length ? index : 0;
    setCurrent(carts.length ? index : -1, true);
    wantFocus = focused && carts.length > 0;
    paint();
    if (animate && carts.length > 1 && !reduced.matches) {
      pos = index + 0.7;
      spinTo(index);
    }
    render();
  }

  /* ---------- Textos y controles ---------- */

  function paintCaption() {
    const cart = carts[current];
    ui.title.textContent = cart ? cart.project.title : t(projects ? 'empty' : 'loading');
    ui.meta.textContent = cart ? t('cat.' + category(cart.project)) + ' · ' + (current + 1) + ' / ' + carts.length : '';
    ui.prev.setAttribute('aria-disabled', String(!circular() && current <= 0));
    ui.next.setAttribute('aria-disabled', String(!circular() && current >= carts.length - 1));
  }

  function paintFilters() {
    const list = projects || [];
    for (const button of ui.filters.children) {
      const id = button.dataset.filter;
      const count = id === 'all' ? list.length : list.filter((p) => category(p) === id).length;
      button.hidden = !count && id !== filter;
      button.setAttribute('aria-pressed', String(id === filter));
      button.replaceChildren(el('span', '', t('cat.' + id)), el('span', 'wheel-count', count));
    }
    ui.filters.hidden = !list.length;
  }

  function paint() {
    root.setAttribute('aria-label', t('label'));
    root.setAttribute('aria-roledescription', t('role'));
    ui.filters.setAttribute('aria-label', t('filters'));
    ui.sound.setAttribute('aria-pressed', String(soundOn));
    ui.sound.replaceChildren(icon(soundOn ? 'soundOn' : 'soundOff'), el('span', '', t('sound')));
    ui.prev.setAttribute('aria-label', t('prev'));
    ui.next.setAttribute('aria-label', t('next'));
    ui.insert.textContent = t('insert');
    ui.close.setAttribute('aria-label', t('close'));
    ui.notice.textContent = notice || '';
    ui.notice.hidden = !notice;
    ui.viewport.classList.toggle('is-empty', Boolean(projects) && !carts.length);
    ui.controls.hidden = !carts.length;
    paintFilters();
    paintCaption();
  }

  /* ---------- Inserción y pantalla ---------- */

  function setState(next) {
    state = next;
    root.dataset.state = next;
  }

  async function animateCart(cart, frames, duration) {
    if (reduced.matches) return;
    const animation = cart.node.animate(frames, { duration });
    try { await animation.finished; } catch (e) { /* cancelada: se continúa con la pose final */ }
  }

  async function insert() {
    const cart = carts[current];
    if (state !== 'idle' || !cart) return;
    if (frame) { insertOnSettle = true; return; }
    setState('inserting');
    cart.shadow.classList.add('is-off');
    play('insert');
    const end = insertedPose();
    const from = restPose(0);
    cart.node.style.transform = end;
    await animateCart(cart, [
      { transform: from, easing: 'cubic-bezier(.3, 0, .3, 1)' },
      { transform: pose(0, -26, 0, 0), offset: 0.36, easing: 'cubic-bezier(.6, 0, .7, 1)' },
      { transform: end, offset: 0.88 },
      { transform: end }
    ], 700);
    root.classList.add('is-on');
    play('power');
    if (!reduced.matches) await new Promise((done) => setTimeout(done, 110));
    fillScreen(cart.project);
    setState('open');
    ui.dialog.showModal();
    ui.scroll.scrollTop = 0;
  }

  // Todas las formas de cerrar (botón, Esc, fondo) acaban en el evento close del dialog
  async function eject() {
    const cart = carts[current];
    if (state !== 'open') return;
    setState('ejecting');
    ui.preview.replaceChildren();
    root.classList.remove('is-on');
    cart.hit.focus({ preventScroll: true });
    play('eject');
    const from = insertedPose();
    const end = restPose(0);
    cart.node.style.transform = end;
    await animateCart(cart, [
      { transform: from, easing: 'cubic-bezier(.2, .7, .3, 1)' },
      { transform: pose(0, -26, 0, 0), offset: 0.62, easing: 'cubic-bezier(.4, 0, .3, 1)' },
      { transform: end }
    ], 620);
    cart.shadow.classList.remove('is-off');
    setState('idle');
    if (pending) {
      projects = pending;
      pending = null;
      rebuild();
    } else {
      render();
    }
  }

  function formatDate(iso) {
    const date = iso ? new Date(iso) : null;
    if (!date || isNaN(date)) return '';
    return t('updated', new Intl.DateTimeFormat(I18N.lang, { dateStyle: 'long' }).format(date));
  }

  function actionLink(href, key, className) {
    const link = el('a', 'btn ' + className, t(key));
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.append(el('span', 'sr-only', ' ' + t('newtab')));
    return link;
  }

  function fillScreen(project) {
    const demo = isHttp(project.demoUrl) ? project.demoUrl : null;

    ui.preview.dataset.tone = tone(project);
    ui.preview.replaceChildren(picture(project));
    if (demo && project.frameable) {
      const iframe = el('iframe');
      iframe.title = t('preview', project.title);
      iframe.referrerPolicy = 'no-referrer';
      iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
      iframe.addEventListener('load', () => iframe.classList.add('is-loaded'));
      iframe.src = demo;
      ui.preview.append(iframe);
    }

    const stars = project.stars > 0 ? (project.stars === 1 ? t('star') : t('stars', project.stars)) : '';
    ui.name.textContent = project.title;
    ui.facts.textContent = [
      t('cat.' + category(project)),
      project.status && t('status.' + project.status),
      formatDate(project.pushedAt),
      stars
    ].filter(Boolean).join(' · ');
    ui.text.textContent = I18N.pick(project.description);
    ui.tech.replaceChildren(...(project.tech || []).map((item) => el('li', 'chip', I18N.pick(item))));

    const actions = [];
    if (demo) actions.push(actionLink(demo, 'demo', 'btn-primary'));
    if (project.isPrivate) {
      const chip = el('span', 'chip');
      chip.append(icon('lock'), el('span', '', t('private')));
      actions.push(chip);
    } else if (isHttp(project.repoUrl)) {
      actions.push(actionLink(project.repoUrl, 'code', 'btn-secondary'));
    }
    ui.actions.replaceChildren(...actions);
  }

  /* ---------- Entrada ---------- */

  function onKey(event) {
    if (ui.dialog.contains(event.target) || event.altKey || event.ctrlKey || event.metaKey) return;
    const last = carts.length - 1;
    const action = {
      ArrowLeft: () => step(-1),
      ArrowRight: () => step(1),
      Home: () => goTo(0),
      End: () => goTo(last)
    }[event.key];
    if (!action) return;
    event.preventDefault();
    if (state !== 'idle' || !carts.length) return;
    wantFocus = hasCartFocus();
    action();
    render();
  }

  function bindDrag() {
    let drag = null;
    let dragged = false;

    ui.viewport.addEventListener('pointerdown', (event) => {
      dragged = false;
      if (state !== 'idle' || !event.isPrimary || event.button !== 0 || carts.length < 2) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, active: false };
    });

    ui.viewport.addEventListener('pointermove', (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      if (state !== 'idle' || !event.buttons) { drag = null; return; }
      const dx = event.clientX - drag.x;
      if (!drag.active) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - drag.y)) return;
        ui.viewport.setPointerCapture(drag.id);
        ui.viewport.classList.add('is-dragging');
        stop();
        insertOnSettle = false;
        Object.assign(drag, { active: true, x: event.clientX, from: pos, speed: 0, time: event.timeStamp, last: pos });
        dragged = true;
        return;
      }
      let next = drag.from - dx / (1.2 * ui.ring.offsetWidth);
      if (!circular()) {
        // Resistencia en los extremos
        const edge = clamp(next, 0, carts.length - 1);
        next = edge + (next - edge) * 0.3;
      }
      const dt = Math.max(1, event.timeStamp - drag.time) / 1000;
      drag.speed = drag.speed * 0.6 + ((next - drag.last) / dt) * 0.4;
      drag.time = event.timeStamp;
      drag.last = pos = next;
      const near = Math.round(pos);
      setCurrent(circular() ? mod(near, carts.length) : clamp(near, 0, carts.length - 1));
      render();
    });

    const end = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const { active, speed, time } = drag;
      drag = null;
      if (!active) return;
      ui.viewport.classList.remove('is-dragging');
      const inertia = event.type === 'pointerup' && event.timeStamp - time < 80 ? speed : 0;
      velocity = clamp(inertia, -12, 12);
      const base = Math.round(pos);
      spinTo(clamp(Math.round(pos + inertia * 0.16), base - 3, base + 3));
    };
    ui.viewport.addEventListener('pointerup', end);
    ui.viewport.addEventListener('pointercancel', end);
    ui.viewport.addEventListener('lostpointercapture', end);

    ui.viewport.addEventListener('click', (event) => {
      if (dragged) { dragged = false; return; }
      if (state !== 'idle') return;
      const index = carts.findIndex((c) => c.node.contains(event.target));
      if (index < 0) return;
      if (index === current) insert();
      else goTo(index);
    });
  }

  /* ---------- API ---------- */

  function button(className, onClick) {
    const node = el('button', className);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  }

  function mount(host) {
    if (!host || root) return;
    root = host;
    root.setAttribute('role', 'region');

    const bar = el('div', 'wheel-bar');
    ui.filters = el('div', 'wheel-filters');
    ui.filters.setAttribute('role', 'group');
    for (const id of ['all', ...CATEGORIES]) {
      const node = button('wheel-filter', () => setFilter(id));
      node.dataset.filter = id;
      ui.filters.append(node);
    }
    ui.sound = button('wheel-sound', () => {
      soundOn = !soundOn;
      try { localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off'); } catch (e) { /* sin almacenamiento */ }
      play('step');
      paint();
    });
    bar.append(ui.filters, ui.sound);

    ui.viewport = el('div', 'wheel-viewport');
    const back = el('div', 'console-back');
    back.append(el('div', 'console-slot'));
    ui.ring = el('div', 'wheel-ring');
    ui.front = el('div', 'console-front');
    const body = el('div', 'console-body');
    const power = el('div', 'console-power');
    power.append(el('span', 'console-button'), el('span', 'console-led'));
    body.append(power, el('span', 'console-name', 'Pausiar'), el('span', 'console-grille'));
    ui.front.append(body);
    back.setAttribute('aria-hidden', 'true');
    ui.front.setAttribute('aria-hidden', 'true');
    ui.viewport.append(back, ui.ring, ui.front);

    const caption = el('div', 'wheel-caption');
    caption.setAttribute('aria-live', 'polite');
    caption.setAttribute('aria-atomic', 'true');
    ui.title = el('p', 'wheel-title');
    ui.meta = el('p', 'wheel-meta');
    caption.append(ui.title, ui.meta);

    ui.controls = el('div', 'wheel-controls');
    ui.prev = button('wheel-step', () => step(-1));
    ui.prev.append(icon('prev'));
    ui.insert = button('btn btn-primary wheel-insert', insert);
    ui.next = button('wheel-step', () => step(1));
    ui.next.append(icon('next'));
    ui.controls.append(ui.prev, ui.insert, ui.next);

    ui.notice = el('p', 'wheel-notice');
    ui.notice.setAttribute('role', 'status');

    ui.dialog = el('dialog', 'screen');
    ui.dialog.setAttribute('aria-labelledby', 'screen-title');
    ui.close = button('screen-close', () => ui.dialog.close());
    ui.close.append(icon('close'));
    ui.scroll = el('div', 'screen-scroll');
    const monitor = el('div', 'screen-monitor');
    ui.preview = el('div', 'screen-preview');
    monitor.append(ui.preview);
    const info = el('div', 'screen-info');
    const heading = el('div', 'screen-heading');
    ui.name = el('h3');
    ui.name.id = 'screen-title';
    ui.facts = el('p', 'screen-meta');
    heading.append(ui.name, ui.facts);
    ui.text = el('p', 'screen-text');
    ui.tech = el('ul', 'screen-tech');
    ui.actions = el('div', 'screen-actions');
    info.append(heading, ui.text, ui.tech, ui.actions);
    ui.scroll.append(monitor, info);
    ui.dialog.append(ui.close, ui.scroll);
    ui.dialog.addEventListener('close', eject);
    ui.dialog.addEventListener('click', (event) => { if (event.target === ui.dialog) ui.dialog.close(); });

    root.replaceChildren(bar, ui.viewport, caption, ui.controls, ui.notice, ui.dialog);
    root.addEventListener('keydown', onKey);
    bindDrag();
    addEventListener('resize', () => { if (!frame) render(); });
    reduced.addEventListener('change', () => { if (frame && reduced.matches) settle(); });
    document.addEventListener('i18n:change', () => {
      allCarts.forEach(labelCart);
      paint();
      if (state === 'open') fillScreen(carts[current].project);
    });
    setState('idle');
    paint();
  }

  function setProjects(list) {
    const seen = new Set();
    const clean = (list || []).filter((p) => p && p.name && !seen.has(p.name) && seen.add(p.name));
    if (!root) return;
    if (state !== 'idle') { pending = clean; return; }
    projects = clean;
    rebuild();
  }

  function setFilter(id) {
    if (!root || state !== 'idle' || id === filter || !['all', ...CATEGORIES].includes(id)) return;
    filter = id;
    rebuild(true);
  }

  function open(name) {
    if (!root || state !== 'idle') return;
    if (!carts.some((c) => c.project.name === name)) setFilter('all');
    const index = carts.findIndex((c) => c.project.name === name);
    if (index < 0) return;
    goTo(index);
    insert();
  }

  window.ProjectWheel = {
    mount,
    setProjects,
    setNotice(text) { notice = text || null; if (root) paint(); },
    setFilter,
    open,
    close() { if (state === 'open') ui.dialog.close(); }
  };
}());
