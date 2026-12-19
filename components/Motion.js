'use client';
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { open, smooth } from '@/lib/scrollFlow';

// the leaf of the logo's double helix: pointed at both ends, one side fuller than the other
const LEAF = 'M4 96C8 52 40 10 96 4C92 50 58 90 4 96Z';
const LEAF_R = 'M96 96C92 52 60 10 4 4C8 50 42 90 96 96Z';

// Page motion: the header turns solid after the hero and steps aside at Visit; text reveals once per section with a
// 2s failsafe (the plate's rim draws, the Good to know panel slides, the reservation card unfolds).
// Pour Scroll runs on the seam from Desserts into Drinks and is finished when Drinks lands under the header.
// Scroll flow, "Served" (asked for after the first preview): soft Lenis scrolling on mouse and trackpad; Story's tall
// photo and every dessert open out of the logo's helix leaf as their section arrives, Story's side photos settle from
// different depths, and the heart plate is served across the mat. Every scrubbed scene ends exactly when its section
// lands under the header, where the nav stops. Drinks keeps its pour; Good to know and Visit stay calm.
export default function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (!location.hash) scrollTo(0, 0);
    const root = document.documentElement;
    const $ = (s) => document.querySelector(s);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wide = matchMedia('(min-width: 900px)').matches;
    const hdr = () => $('.hdr').offsetHeight;

    // header: solid after the hero; hidden with the WhatsApp button once Visit and the footer take the screen
    const visit = $('#visit');
    let raf = 0;
    const bar = () => {
      raf = 0;
      root.toggleAttribute('data-solid', scrollY > innerHeight * 0.75);
      root.toggleAttribute('data-away', visit.getBoundingClientRect().top < innerHeight * 0.35);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(bar); };
    addEventListener('scroll', onScroll, { passive: true });
    bar();

    const ios = [];
    const timers = [];
    const ctx = gsap.context(() => {});
    // a paused reveal per section, played when 25% of it is seen; forced to its end 2s later whatever happens
    const reveal = (sel, build) => {
      const el = $(sel);
      if (!el) return;
      let tl;
      ctx.add(() => { tl = build(gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })); });
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        tl.play();
        timers.push(setTimeout(() => tl.progress(1), 2000));
      }, { threshold: 0.25 });
      io.observe(el);
      ios.push(io);
    };

    if (!reduced) {
      // photos that open with the scroll get no timed reveal here (one reveal per photo)
      reveal('#story', (tl) => tl
        .from('#story h2', { y: 28, opacity: 0, duration: 0.7 })
        .from('#story .tabs, #story .stack, #story .chips', { y: 20, opacity: 0, duration: 0.6, stagger: 0.08 }, 0.25));
      reveal('#menu', (tl) => tl
        .fromTo('.plate .rim', { strokeDashoffset: 1, strokeDasharray: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' })
        .from('.menu-side > *', { y: 22, opacity: 0, duration: 0.6, stagger: 0.07 }, 0.15));
      reveal('#desserts', (tl) => tl
        .from('.ds-head > *', { y: 22, opacity: 0, duration: 0.6, stagger: 0.08 }));
      reveal('#drinks', (tl) => tl
        .from('.dr-side > *', { y: 20, opacity: 0, duration: 0.6, stagger: 0.07 }, 0.15)
        .from('.dr-small', { y: 30, opacity: 0, duration: 0.7 }, 0.3));
      reveal('#know', (tl) => tl
        .from('.kn-panel', { x: -40, opacity: 0, duration: 0.8 })
        .from('.kn-faq h2, .acc > li', { y: 22, opacity: 0, duration: 0.55, stagger: 0.05 }, 0.1));
      reveal('#visit', (tl) => tl
        .from('.vs-info > *', { y: 20, opacity: 0, duration: 0.6, stagger: 0.07 })
        .from('.vs-card', { rotationX: -70, opacity: 0, transformPerspective: 1200, transformOrigin: '50% 0%', duration: 0.9, clearProps: 'transform' }, 0.1));
    }

    // Pour Scroll: transform and opacity only. Desktop scrubs with the scroll; phones get a short timed pour.
    const pour = $('.pour');
    if (pour && !reduced) {
      const make = (tl) => tl
        .set(pour, { opacity: 1 })
        .fromTo('.pour-flute', { y: -40, rotation: 0, opacity: 0 }, { y: 0, rotation: -28, opacity: 1, duration: 0.18, ease: 'power2.out' }, 0)
        .fromTo('.pour-stream', { scaleY: 0 }, { scaleY: 1, duration: 0.2, ease: 'power1.in' }, 0.1)
        .fromTo('.pour-sheet', { yPercent: -100 }, { yPercent: 40, duration: 0.5, ease: 'power1.inOut' }, 0.2)
        .to('.pour-stream', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.12 }, 0.58)
        .to('.pour-flute', { opacity: 0, y: -30, duration: 0.14 }, 0.6)
        .to('.pour-sheet', { opacity: 0, duration: 0.3, ease: 'power1.in' }, 0.66)
        .set(pour, { opacity: 0 }, 1);
      ctx.add(() => {
        if (wide) {
          make(gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#drinks', start: 'top bottom', end: () => `top ${hdr()}px`, scrub: 0.4, invalidateOnRefresh: true } }));
        } else {
          const tl = make(gsap.timeline({ paused: true }));
          tl.duration(0.8);
          ScrollTrigger.create({ trigger: '#drinks', start: 'top 75%', once: true, onEnter: () => tl.play() });
        }
      });
    }

    // Scroll flow "Served": scrubbed both ways, each scene finished when its section lands under the header
    const offs = [];
    if (!reduced) {
      const sc = (trigger, start) => ({ trigger, start, end: () => `top ${hdr()}px`, scrub: 0.4, invalidateOnRefresh: true });
      offs.push(open($('.st-slot-0'), { path: LEAF, size: 0.52, start: 'top 92%' }));
      document.querySelectorAll('.dcard .front img').forEach((im, i) => {
        offs.push(open(im, { path: i % 2 ? LEAF_R : LEAF, size: 0.5, start: `top ${98 - i * 5}%` }));
      });
      if (wide) {
        ctx.add(() => {
          gsap.fromTo('.st-slot-1', { yPercent: 22 }, { yPercent: 0, ease: 'power1.out', scrollTrigger: sc('#story', 'top bottom') });
          gsap.fromTo('.st-slot-2', { yPercent: 44 }, { yPercent: 0, ease: 'power1.out', scrollTrigger: sc('#story', 'top bottom') });
          // the heart plate is served: it slides across the mat from the right and turns square to the table
          gsap.fromTo('.plate', { xPercent: 24, rotation: 10, scale: 0.9 }, { xPercent: 0, rotation: 0, scale: 1, ease: 'power2.out', scrollTrigger: sc('#menu', 'top 92%') });
          gsap.fromTo('.label', { y: () => innerHeight * 0.14, opacity: 0.25 }, { y: 0, opacity: 1, ease: 'power1.out', scrollTrigger: sc('#menu', 'top 75%') });
        });
      }
    }
    offs.push(smooth());

    const refresh = () => ScrollTrigger.refresh();
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(() => {
      refresh();
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' });
    });
    addEventListener('load', refresh);
    let rt;
    const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(refresh, 150); });
    ro.observe(document.querySelector('main'));

    return () => {
      timers.forEach(clearTimeout);
      ios.forEach((io) => io.disconnect());
      clearTimeout(rt);
      ro.disconnect();
      removeEventListener('load', refresh);
      removeEventListener('scroll', onScroll);
      offs.forEach((f) => f());
      ctx.revert();
    };
  }, []);
  return null;
}
