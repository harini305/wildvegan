'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ADDRESS, HERO, HOURS } from '@/lib/content';

// Hero, "The helix braid": two leaf-shaped strands from the logo's double helix sweep across the photo,
// twisting round each other, each carrying the next photo; they widen as they cross until they fill the frame.
// A thin logo-green lip glows on each strand's leading edge. Each change varies the direction, the number of
// crossings and which strand leads; a tap starts the next change with the strands crossing at the tapped point.
const ANGLES = [0, -35, 180, 90];
const TURNS = [2, 3, 2, 3];
const HOLD = 6.5;
const DUR = 1.5;

const srcSet = (n) => `/img/${n}-1280.webp 1280w, /img/${n}-1920.webp 1920w`;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export default function Hero() {
  const [cur, setCur] = useState(0);
  const [ready, setReady] = useState(false); // the other slides load after the first paint
  const curRef = useRef(0);
  const root = useRef(null);
  const canvas = useRef(null);
  const imgs = useRef([]);
  const api = useRef({});

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const ctx = cv.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 1, H = 1, dpr = 1, change = 0, busy = false, visible = true, timer = null, tween = null, dead = false;
    const zooms = [];

    const size = () => {
      const r = cv.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);

    // the incoming slide's own zoom restarts at 1.00, so the canvas draws it unscaled and the swap is seamless
    const zoom = (i) => {
      if (reduced) return;
      zooms[i]?.kill();
      zooms[i] = gsap.fromTo(imgs.current[i], { scale: 1 }, { scale: 1.03, duration: 9, ease: 'sine.inOut' });
    };

    // the same crop as object-fit: cover with the slide's object-position
    const cover = (img) => {
      const cs = getComputedStyle(img);
      const [px, py] = cs.objectPosition.split(' ').map((v) => parseFloat(v) / 100);
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const s = Math.max(W / iw, H / ih);
      const dw = iw * s, dh = ih * s;
      return [(W - dw) * (isNaN(px) ? 0.5 : px), (H - dh) * (isNaN(py) ? 0.5 : py), dw, dh];
    };

    // one strand: a leaf-tipped ribbon along a sine about the axis, in a frame rotated by ang, through (ox, oy)
    const strand = (p, sign, lead, g) => {
      const { ang, k, ox, oy, L, A, D, reach } = g;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const head = -L + (2 * L + D * 0.5) * smooth(0, 0.62, p + lead);
      const hw = D * 0.012 + reach * smooth(0.18, 1, p);  // half width grows until it covers the frame
      const leaf = D * 0.34;
      const tail = -L - D * 0.1;
      const N = 46;
      const left = [], right = [];
      for (let i = 0; i <= N; i++) {
        const u = tail + (head - tail) * (i / N);
        const v = sign * A * Math.sin(k * u);
        const dv = sign * A * k * Math.cos(k * u);
        const n = 1 / Math.hypot(1, dv);
        const w = hw * Math.sqrt(Math.max(0, Math.min(1, (head - u) / leaf))) * (0.75 + 0.25 * Math.cos(k * u * 0.5 + sign));
        const nx = -dv * n, ny = n;
        left.push([u + nx * w, v + ny * w]);
        right.push([u - nx * w, v - ny * w]);
      }
      const pts = left.concat(right.reverse()).map(([u, v]) => [ox + u * ca - v * sa, oy + u * sa + v * ca]);
      return { pts, head: [ox + head * ca - sign * A * Math.sin(k * head) * sa, oy + head * sa + sign * A * Math.sin(k * head) * ca], left };
    };

    // the incoming photo is scaled once into an offscreen canvas; each frame is then an unscaled, clipped copy
    const off = document.createElement('canvas');
    const octx = off.getContext('2d');
    const prep = (img) => {
      off.width = cv.width; off.height = cv.height;
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.drawImage(img, ...cover(img));
    };
    const draw = (p, g) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const a = strand(p, 1, g.lead === 0 ? 0.05 : 0, g);
      const b = strand(p, -1, g.lead === 1 ? 0.05 : 0, g);
      ctx.save();
      ctx.beginPath();
      [a, b].forEach(({ pts }) => { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); });
      ctx.clip('nonzero');
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(off, 0, 0);
      ctx.restore();
      // the logo-green lip on each strand's leading edge, fading as the strands merge
      const glow = 1 - smooth(0.45, 0.85, p);
      if (glow > 0.01) {
        ctx.save();
        ctx.lineCap = 'round';
        // a wide soft stroke under a thin bright one: the glow without a per-frame blur
        const lip = new Path2D();
        [a, b].forEach(({ pts }) => {
          const n = Math.floor(pts.length / 2 * 0.7);
          lip.moveTo(pts[n][0], pts[n][1]);
          for (let i = n + 1; i < pts.length - n; i++) lip.lineTo(pts[i][0], pts[i][1]);
        });
        ctx.strokeStyle = `rgba(106, 174, 44, ${0.28 * glow})`;
        ctx.lineWidth = 10;
        ctx.stroke(lip);
        ctx.strokeStyle = `rgba(150, 210, 70, ${0.9 * glow})`;
        ctx.lineWidth = 2.4;
        ctx.stroke(lip);
        ctx.restore();
      }
    };

    const go = async (next, at) => {
      if (busy || dead || next === curRef.current) return;
      const img = imgs.current[next];
      if (!img) return;
      busy = true;
      clearTimeout(timer);
      if (!img.complete || !img.naturalWidth) await new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); });
      try { await img.decode(); } catch {}
      if (dead) return;
      const done = () => {
        curRef.current = next;
        setCur(next);
        zoom(next);
        requestAnimationFrame(() => requestAnimationFrame(() => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }));
        busy = false;
        schedule();
      };
      if (reduced) {
        // a quiet 0.6s fade, only on request
        gsap.fromTo(img, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power1.inOut', onComplete: () => { done(); requestAnimationFrame(() => requestAnimationFrame(() => gsap.set(img, { clearProps: 'opacity,zIndex' }))); } });
        gsap.set(img, { zIndex: 2 });
        return;
      }
      const c = change++;
      const ang = (ANGLES[c % 4] * Math.PI) / 180;
      const D = Math.hypot(W, H);
      const reach = at ? D : D * 0.62;
      const L = reach + D * 0.05;
      const turns = TURNS[c % 4];
      const g = {
        ang, L, D, reach,
        A: Math.min(W, H) * 0.16,
        k: (turns * Math.PI) / (2 * L),
        ox: at ? at[0] : W / 2,
        oy: at ? at[1] : H / 2,
        lead: c % 2,
      };
      prep(img);
      const s = { p: 0 };
      tween = gsap.to(s, { p: 1, duration: DUR, ease: 'power2.inOut', onUpdate: () => draw(s.p, g), onComplete: done });
    };
    const schedule = () => {
      clearTimeout(timer);
      if (reduced || !visible || document.hidden) return;
      timer = setTimeout(() => go((curRef.current + 1) % HERO.length), HOLD * 1000);
    };
    api.current.go = go;
    api.current.reduced = reduced;

    zoom(0);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) schedule(); else clearTimeout(timer);
    }, { threshold: 0.2 });
    io.observe(el);
    const onVis = () => (document.hidden ? clearTimeout(timer) : schedule());
    document.addEventListener('visibilitychange', onVis);
    const later = () => (window.requestIdleCallback ? requestIdleCallback(() => setReady(true), { timeout: 1500 }) : setTimeout(() => setReady(true), 300));
    document.readyState === 'complete' ? later() : addEventListener('load', later, { once: true });

    return () => {
      dead = true;
      clearTimeout(timer);
      tween?.kill();
      zooms.forEach((z) => z?.kill());
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const tap = (e) => {
    if (e.target.closest('a, button, .hero-copy')) return;
    const r = canvas.current.getBoundingClientRect();
    api.current.go?.((curRef.current + 1) % HERO.length, [e.clientX - r.left, e.clientY - r.top]);
  };

  return (
    <section className="hero" id="top" ref={root} onClick={tap} aria-label="Wild Vegan">
      <div className="hero-frame">
        {HERO.map((h, i) => (
          <picture key={h.name}>
            {(i === 0 || ready) && <source media="(max-width: 699px) and (orientation: portrait)" srcSet={`/img/${h.name}-p-900.webp`} />}
            <img
              ref={(n) => (imgs.current[i] = n)}
              className={`hero-img${i === cur ? ' on' : ''}`}
              src={i === 0 || ready ? `/img/${h.name}-1920.webp` : undefined}
              srcSet={i === 0 || ready ? srcSet(h.name) : undefined}
              sizes="100vw"
              alt={i === cur ? h.alt : ''}
              aria-hidden={i === cur ? undefined : true}
              style={{ objectPosition: h.pos }}
              fetchPriority={i === 0 ? 'high' : 'low'}
              decoding="async"
              width="1920"
              height="1080"
            />
          </picture>
        ))}
        <canvas ref={canvas} className="hero-braid" aria-hidden="true" />
      </div>
      <div className="hero-scrim" aria-hidden="true" />
      <div className="hero-copy">
        <h1>Healthy vegan food, made with medicinal herbs</h1>
        <p className="hero-line">Organic, 100% plant-based and cooked fresh when you order, on a quiet street in central Ubud.</p>
        <div className="hero-cta">
          <a className="btn" href="#visit">Reserve a table</a>
          <a className="btn ghost" href="#menu">See the menu</a>
        </div>
        <p className="hero-facts"><span>{HOURS}</span><span>{ADDRESS.split(',')[0]}</span></p>
      </div>
      <div className="hero-dots" role="group" aria-label="Choose a photo">
        {HERO.map((h, i) => (
          <button key={h.name} type="button" aria-label={`Photo ${i + 1} of ${HERO.length}`} aria-current={i === cur ? 'true' : undefined} className={i === cur ? 'on' : ''} onClick={() => api.current.go?.(i)} />
        ))}
      </div>
    </section>
  );
}
