// Scroll flow toolkit. Optional: only for sites whose approved plan chose it (see references/scroll-flow.md).
// Wild Vegan uses Smooth (Lenis, mouse/trackpad) and Open (photos grow from the logo's helix leaf). Hold is not used.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const header = (el) => parseFloat(getComputedStyle(el).scrollMarginTop) || 0; // the sections' scroll-margin-top is the one header offset

// 1. Smooth: soft mouse-wheel scrolling. Loaded only for a mouse or trackpad; phones keep their own scrolling.
// snap: a selector for the sections to settle on. Leave it out unless every section fits one screen.
export function smooth({ lerp = 0.11, snap } = {}) {
  if (still() || !matchMedia('(pointer: fine)').matches) return () => {};
  let dead = false, stop = () => {};
  (async () => {
    const [{ default: Lenis }, Snap] = await Promise.all([import('lenis'), snap ? import('lenis/snap').then((m) => m.default) : null]);
    if (dead) return;
    const lenis = new Lenis({ lerp, anchors: true }), tick = (t) => lenis.raf(t * 1000);
    lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis; // dialogs call __lenis?.stop() when they open and __lenis?.start() when they close
    let s; const points = () => {
      s?.destroy(); s = null; if (!Snap || !matchMedia('(min-width: 1024px)').matches) return;
      s = new Snap(lenis, { type: 'proximity', distanceThreshold: '35%', debounce: 220, duration: 0.8 });
      document.querySelectorAll(snap).forEach((el) => { const top = Math.round(el.getBoundingClientRect().top + scrollY - header(el)); s.add(top); if (el.classList.contains('is-held')) s.add(Math.round(top + header(el) + el.offsetHeight - innerHeight)); });
    };
    points(); ScrollTrigger.addEventListener('refresh', points);
    stop = () => { ScrollTrigger.removeEventListener('refresh', points); s?.destroy(); gsap.ticker.remove(tick); gsap.ticker.lagSmoothing(500, 33); lenis.destroy(); delete window.__lenis; };
  })().catch(() => {}); // if it can't load, normal scrolling stays
  return () => { dead = true; stop(); };
}

// 2. Open: a photo grows from a brand shape to its full frame, tied to the scroll, and closes again on the way back.
// el: the photo's frame. path: the "d" of one simple closed SVG shape, traced from this site's own brand.
// size: how big the shape starts, compared with the frame's shorter side. leave: close again as the section goes out at the top.
export function open(el, { path, size = 0.62, start = 'top 88%', scrub = 0.35, leave = false } = {}) {
  if (still()) return () => {};
  const N = 144, p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', path);
  const len = p.getTotalLength(), raw = Array.from({ length: N }, (_, i) => p.getPointAtLength((i / N) * len));
  const xs = raw.map((q) => q.x), ys = raw.map((q) => q.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), big = Math.max(x1 - x0, y1 - y0);
  const unit = raw.map((q) => [(q.x - (x0 + x1) / 2) / big, (q.y - (y0 + y1) / 2) / big]); // centred, longest side = 1
  const section = el.closest('section') || el, s = { in: 0, out: 0 }; let from = [], to = [];
  const measure = () => {
    const w = el.clientWidth || 1, h = el.clientHeight || 1, k = Math.min(w, h) * size;
    from = unit.map(([x, y]) => [50 + (x * k * 100) / w, 50 + (y * k * 100) / h]); // same proportions in any frame
    to = from.map(([x, y]) => { const dx = x - 50 || 0.001, dy = y - 50 || 0.001, r = 73 / Math.hypot(dx, dy); return [50 + dx * r, 50 + dy * r]; }); // an oval around the whole frame: the shape stays soft as it grows, and the corners fill last
  };
  const draw = () => { const t = s.in * (1 - s.out * 0.85); el.style.clipPath = t > 0.999 ? 'none' : `polygon(${from.map(([x, y], i) => `${(x + (to[i][0] - x) * t).toFixed(2)}% ${(y + (to[i][1] - y) * t).toFixed(2)}%`).join(',')})`; };
  measure(); draw();
  const onRefresh = () => { measure(); draw(); };
  const tweens = [gsap.to(s, { in: 1, ease: 'power1.inOut', onUpdate: draw, scrollTrigger: { trigger: section, start, end: () => `top ${header(section) + 1}px`, scrub, invalidateOnRefresh: true, onRefresh } })];
  if (leave) tweens.push(gsap.to(s, { out: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: section, start: 'bottom 70%', end: 'bottom 10%', scrub } }));
  return () => { tweens.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); }); el.style.clipPath = ''; };
}

