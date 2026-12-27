import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* smooth scroll */
let lenis;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.09 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* header: solid after scroll, hide on scroll down */
const header = $('[data-header]');
let lastY = 0;
const onScroll = () => {
  const y = scrollY;
  header.classList.toggle('scrolled', y > 40);
  header.classList.toggle('hide', y > 400 && y > lastY && !document.body.classList.contains('nav-open'));
  lastY = y;
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();
$('[data-nav-toggle]')?.addEventListener('click', (e) => {
  const open = document.body.classList.toggle('nav-open');
  e.currentTarget.setAttribute('aria-expanded', String(open));
  open ? lenis?.stop() : lenis?.start();
});

/* split headline */
$$('[data-split]').forEach((el) => {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part.trim()) return frag.append(part);
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.textContent = part; w.append(i); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
  $$('.w > span', el).forEach((s, k) => (s.style.transitionDelay = `${0.15 + k * 0.07}s`));
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
});

/* hero slideshow */
const hero = $('[data-hero]');
if (hero) {
  const slides = $$('.hero-slides img', hero);
  let i = 0;
  const show = (n) => {
    slides[i].classList.remove('active');
    i = (n + slides.length) % slides.length;
    const img = slides[i];
    if (img.loading === 'lazy') img.loading = 'eager';
    img.classList.add('active');
  };
  if (!reduce) setInterval(() => !document.hidden && !document.documentElement.classList.contains('video-playing') && show(i + 1), 6000);
  gsap.to('.hero-content', { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
}

/* reveal on scroll */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.reveal').forEach((el) => io.observe(el));

/* counters */
const cio = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  const el = e.target, end = +el.dataset.count, o = { v: 0 };
  gsap.to(o, { v: end, duration: reduce ? 0 : 2, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(o.v)) });
  cio.unobserve(el);
}), { threshold: 0.6 });
$$('[data-count]').forEach((el) => { if (!reduce) { el.textContent = '0'; cio.observe(el); } });

/* model → materials → light → final: each stage wipes across the render as you scroll */
const build = $('[data-build]');
if (build) {
  const stages = $$('.stage', build), steps = $$('.build-steps li', build);
  const line = $('.wipe-line', build), num = $('[data-stage-n]', build), name = $('[data-stage-name]', build), label = $('.stage-label', build);
  const names = ['Model', 'Materials', 'Lighting', 'Final'];
  // scroll windows in which stage 2, 3 and 4 wipe in
  const wins = [[0.10, 0.32], [0.38, 0.60], [0.66, 0.88]];
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let current = -1;
  const render = (p) => {
    let active = 0, edge = null;
    wins.forEach(([a, b], i) => {
      const t = Math.min(1, Math.max(0, (p - a) / (b - a))), e = ease(t);
      stages[i + 1].style.clipPath = `inset(0 ${(100 - e * 100).toFixed(2)}% 0 0)`;
      if (e >= 0.5) active = i + 1;
      if (t > 0 && t < 1) edge = { x: e * 100, stage: i + 2 };
    });
    if (edge) { line.style.left = `${edge.x}%`; line.dataset.stage = edge.stage; line.classList.add('on'); }
    else line.classList.remove('on');
    stages[3].style.transform = `scale(${(1.06 - 0.06 * Math.min(1, Math.max(0, (p - 0.66) / 0.34))).toFixed(4)})`;
    build.style.setProperty('--p', p.toFixed(3));
    if (active !== current) {
      current = active;
      steps.forEach((li, k) => li.classList.toggle('on', k === active));
      num.textContent = `0${active + 1}`; name.textContent = names[active];
      label.classList.remove('pop'); void label.offsetWidth; label.classList.add('pop');
    }
  };
  if (reduce) { stages.forEach((s) => (s.style.clipPath = 'none')); steps.forEach((li) => li.classList.add('on')); }
  else ScrollTrigger.create({ trigger: build, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: (st) => render(st.progress), onRefresh: (st) => render(st.progress) });
  if (!reduce) render(0);

  // First visit: the hidden stages used to be decoded only when they first wiped in, which made the
  // first pass stutter. Decode all four before the section arrives, then paint them once while it is
  // still just below the screen, so the GPU already holds every layer when the scroll reaches it.
  if (!reduce) {
    let decoded = false, warmed = false;
    const decodeAll = () => {
      if (decoded) return; decoded = true;
      stages.forEach((im) => { im.loading = 'eager'; im.decode?.().catch(() => {}); });
    };
    const ready = (im) => (im.complete ? Promise.resolve() : new Promise((r) => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }))
      .then(() => im.decode?.()).catch(() => {});
    const warm = () => {
      if (warmed) return; warmed = true;
      Promise.all(stages.map(ready)).then(() => {
        if (build.getBoundingClientRect().top < innerHeight) return; // already on screen: don't flash anything
        stages.forEach((im) => (im.style.clipPath = 'none'));
        requestAnimationFrame(() => requestAnimationFrame(() => render(ScrollTrigger.getAll().find((t) => t.trigger === build)?.progress ?? 0)));
      });
    };
    const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { decodeAll(); warm(); near.disconnect(); } }), { rootMargin: '0px 0px 250% 0px' });
    near.observe(build);
    // also start decoding as soon as the page is idle, so a fast scroll still finds them ready
    (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(decodeAll);
  }
}

/* featured projects: images unveil with a soft wipe as they enter the screen */
const wio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); wio.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
$$('.wipe').forEach((el) => (reduce ? el.classList.add('in') : wio.observe(el)));
if (!reduce) $$('.feat-img img').forEach((im) => gsap.fromTo(im, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: im.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

/* interiors mosaic stays still so nothing slides over the text below it */

/* page hero subtle zoom */
$$('.page-hero-img').forEach((im) => !reduce && gsap.fromTo(im, { scale: 1.1 }, { scale: 1, yPercent: 8, ease: 'none', scrollTrigger: { trigger: im.parentElement, start: 'top top', end: 'bottom top', scrub: true } }));

/* YouTube modal (loads the player only on click) */
const modal = $('#video-modal'), frame = $('.modal-frame', modal);
let warmed = false;
const warm = () => {
  if (warmed) return; warmed = true;
  ['https://www.youtube-nocookie.com', 'https://www.youtube.com', 'https://i.ytimg.com', 'https://www.google.com', 'https://googleads.g.doubleclick.net', 'https://static.doubleclick.net', 'https://jnn-pa.googleapis.com']
    .forEach((h) => { const l = document.createElement('link'); l.rel = 'preconnect'; l.href = h; l.crossOrigin = ''; document.head.append(l); });
};
document.addEventListener('pointerover', (e) => e.target.closest?.('[data-yt]') && warm(), { passive: true });
document.addEventListener('touchstart', (e) => e.target.closest?.('[data-yt]') && warm(), { passive: true });
const setPlaying = (on) => {
  document.documentElement.classList.toggle('video-playing', on);
  on ? (lenis?.stop(), ScrollTrigger.getAll().forEach((t) => t.disable(false))) : (lenis?.start(), ScrollTrigger.getAll().forEach((t) => t.enable()));
};
let returnTo = { y: 0, el: null };
const closeModal = () => {
  modal.hidden = true; frame.innerHTML = ''; setPlaying(false);
  window.scrollTo(0, returnTo.y); lenis?.scrollTo(returnTo.y, { immediate: true });
  returnTo.el?.focus({ preventScroll: true });
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-yt]');
  if (!b) return;
  e.preventDefault();
  warm();
  returnTo = { y: scrollY, el: b };
  frame.innerHTML = `<iframe src="https://www.youtube.com/embed/${b.dataset.yt}?autoplay=1&rel=0&playsinline=1" title="${(b.dataset.title || 'Video').replace(/"/g, '&quot;')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  $('.modal-title', modal).textContent = b.dataset.title || '';
  $('[data-yt-link]', modal).href = `https://www.youtube.com/watch?v=${b.dataset.yt}`;
  modal.hidden = false; setPlaying(true);
  $('[data-fs]', modal).focus();
});
/* full screen: the player fills the whole screen; phones turn sideways where the browser allows */
const fsTarget = () => $('.modal-frame', modal);
const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
async function toggleFs() {
  const el = fsTarget();
  try {
    if (isFs()) { await (document.exitFullscreen?.() ?? document.webkitExitFullscreen?.()); return; }
    if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else { // iPhone Safari: hand over to YouTube's own full-screen player
      window.open($('[data-yt-link]', modal).href, '_blank', 'noopener'); return;
    }
    try { await screen.orientation?.lock?.('landscape'); } catch {}
  } catch { window.open($('[data-yt-link]', modal).href, '_blank', 'noopener'); }
}
const syncFs = () => { const on = isFs(); const b = $('[data-fs] span', modal); if (b) b.textContent = on ? 'Exit full screen' : 'Full screen'; if (!on) try { screen.orientation?.unlock?.(); } catch {} };
document.addEventListener('fullscreenchange', syncFs);
document.addEventListener('webkitfullscreenchange', syncFs);
modal.addEventListener('click', (e) => {
  if (e.target.closest('[data-fs]')) return toggleFs();
  if (e.target === modal || e.target.closest('.modal-close')) { if (isFs()) document.exitFullscreen?.(); closeModal(); }
});

/* lightbox */
const lb = $('#lightbox'), lbImg = $('img', lb), lbCap = $('.lb-cap', lb);
let group = [], gi = 0;
const showLb = (k) => { gi = (k + group.length) % group.length; const it = group[gi]; lbImg.src = it.dataset.full; lbImg.alt = it.dataset.cap || ''; lbCap.textContent = it.dataset.cap || ''; };
document.addEventListener('click', (e) => {
  const it = e.target.closest('[data-full]');
  if (!it) return;
  group = $$('[data-full]', it.closest('[data-lightbox-group]')).filter((x) => !x.classList.contains('hidden'));
  showLb(group.indexOf(it)); lb.hidden = false; lenis?.stop(); $('.lb-close', lb).focus();
});
const closeLb = () => { lb.hidden = true; lbImg.src = ''; lenis?.start(); };
lb.addEventListener('click', (e) => {
  if (e.target.closest('.lb-next')) return showLb(gi + 1);
  if (e.target.closest('.lb-prev')) return showLb(gi - 1);
  if (e.target === lb || e.target.closest('.lb-close')) closeLb();
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !isFs()) { if (!modal.hidden) closeModal(); if (!lb.hidden) closeLb(); }
  if (!modal.hidden && (e.key === 'f' || e.key === 'F') && document.activeElement?.tagName !== 'IFRAME') toggleFs();
  if (!lb.hidden && e.key === 'ArrowRight') showLb(gi + 1);
  if (!lb.hidden && e.key === 'ArrowLeft') showLb(gi - 1);
});

/* portfolio filters */
$$('[data-filter]').forEach((btn) => btn.addEventListener('click', () => {
  $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  const f = btn.dataset.filter;
  history.replaceState(null, '', f === 'all' ? location.pathname : `#${f}`);
  $$('[data-filterable] .m-item').forEach((it) => it.classList.toggle('hidden', f !== 'all' && it.dataset.cat !== f));
  ScrollTrigger.refresh();
}));

/* YouTube has no HD thumbnail for some older videos: swap to the standard one */
const fixThumb = (im) => { if (im.dataset.fallback && (im.naturalWidth > 0 && im.naturalWidth <= 120)) { im.src = im.dataset.fallback; delete im.dataset.fallback; } };
$$('img[data-fallback]').forEach((im) => {
  im.addEventListener('error', () => { if (im.dataset.fallback) { im.src = im.dataset.fallback; delete im.dataset.fallback; } }, { once: true });
  im.complete ? fixThumb(im) : im.addEventListener('load', () => fixThumb(im), { once: true });
});

addEventListener('load', () => ScrollTrigger.refresh());

/* open the portfolio on a section via link, e.g. /portfolio/#interior */
const fromHash = location.hash.slice(1);
if (fromHash) $(`[data-filter="${fromHash}"]`)?.click();
