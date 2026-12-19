'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { DRINKS, TEAS_ALL, fmtK } from '@/lib/content';
import { onTouch } from '@/lib/touch';
import LiveBackground from './LiveBackground';

const KEYS = ['ferments', 'teas', 'juice'];
const big = (img) => `/img/${img}-1000.webp`;
const bigSet = (img) => (img === 'j-mocktail' ? `/img/${img}-360.webp 360w, /img/${img}-800.webp 800w` : `/img/${img}-360.webp 360w, /img/${img}-1000.webp 1000w`);
const bigSrc = (img) => (img === 'j-mocktail' ? `/img/${img}-800.webp` : big(img));

// Drinks: resting on a drink changes the big photo and tints the kombucha fizz behind the section to that drink.
// "Add to my plate" sets it on the plate's glass spot and sends a column of bubbles up from the button.
export default function Drinks({ plate, add }) {
  const [tab, setTab] = useState(0);
  const [act, setAct] = useState(DRINKS.ferments.items[0]);
  const [said, setSaid] = useState('');
  const dlg = useRef(null);
  const photo = useRef(null);
  const T = DRINKS[KEYS[tab]];
  const small = T.items.find((d) => d.img !== act.img) || T.items[0];

  const show = (d) => {
    if (d.id === act.id) return;
    setAct(d);
    dispatchEvent(new CustomEvent('wv:drink', { detail: { color: d.color } }));
  };
  useEffect(() => {
    const el = photo.current?.querySelector('img');
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(el, { opacity: 0.25, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'power2.out', overwrite: true });
  }, [act]);

  const pick = (i) => {
    setTab(i);
    show(DRINKS[KEYS[i]].items[0]);
  };
  const put = (d, e) => {
    add(d, 'drink');
    setSaid(`${d.name} added to your plate.`);
    const r = e.currentTarget.getBoundingClientRect();
    dispatchEvent(new CustomEvent('wv:burst', { detail: { cx: r.left + r.width / 2, cy: r.top } }));
  };
  const tabKey = (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (tab + d + KEYS.length) % KEYS.length;
    pick(n);
    document.getElementById(`dr-t-${KEYS[n]}`)?.focus();
  };

  return (
    <section className="sec drinks" id="drinks" aria-labelledby="dr-h">
      <div className="fizz-still" aria-hidden="true" />
      <LiveBackground kind="fizz" />
      {/* Pour Scroll: kombucha pours in from a flute and fills down the section, gone by the time it lands */}
      <div className="pour" aria-hidden="true">
        <svg className="pour-flute" viewBox="0 0 80 200">
          <path d="M22 6h36l-4 92c-1 14-6 22-14 22s-13-8-14-22L22 6Z" fill="rgba(245,242,233,.22)" />
          <path d="M26 40h28l-2.4 56c-.8 11-5 17-11.6 17s-10.8-6-11.6-17L26 40Z" fill="#E39A3B" />
          <path d="M40 120v62M26 192h28" stroke="rgba(245,242,233,.5)" strokeWidth="4" strokeLinecap="round" />
        </svg>
        <span className="pour-stream" />
        <div className="pour-sheet">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
            <path d="M0 0H1440V60C1320 96 1200 40 1080 64S840 110 720 70 480 30 360 66 120 104 0 62Z" fill="#D9892F" />
            <path d="M0 62C120 104 240 30 360 66s240 4 360 4 240 34 360-6 240 32 360-4" fill="none" stroke="#F3E3C2" strokeWidth="10" strokeLinecap="round" />
          </svg>
        </div>
      </div>
      <div className="in dr-grid">
        <div className="dr-photos">
          <figure className="dr-big" ref={photo}>
            <img key={act.img} src={bigSrc(act.img)} srcSet={bigSet(act.img)} sizes="(min-width: 900px) 30vw, 70vw" alt={act.name} loading="lazy" decoding="async" />
          </figure>
          <figure className="dr-small">
            <img key={small.img} src={`/img/${small.img}-360.webp`} alt={small.name} loading="lazy" decoding="async" />
          </figure>
        </div>
        <div className="dr-side" data-bg-mask>
          <h2 id="dr-h">Brewed in our own kitchen</h2>
          <div className="tabs on-dark" role="tablist" aria-label="Drinks" onKeyDown={tabKey}>
            {KEYS.map((k, i) => (
              <button key={k} id={`dr-t-${k}`} type="button" role="tab" aria-selected={i === tab} aria-controls="dr-list" tabIndex={i === tab ? 0 : -1} className={i === tab ? 'on' : ''} onClick={() => pick(i)} {...onTouch(() => pick(i))}>{DRINKS[k].label}</button>
            ))}
          </div>
          <div id="dr-list" role="tabpanel" aria-labelledby={`dr-t-${KEYS[tab]}`}>
            <p className="dr-line">{T.line}</p>
            <ul className="dr-rows">
              {T.items.map((d) => {
                const on = plate.drink?.id === d.id;
                const t = onTouch(() => show(d));
                return (
                  <li key={d.id} className={`dr-row${act.id === d.id ? ' on' : ''}`} {...t} onFocus={() => show(d)}>
                    <button type="button" className="dr-name" onClick={() => show(d)} aria-pressed={act.id === d.id}>
                      <span>{d.name}</span>
                      <span className="dr-note">{d.note}</span>
                    </button>
                    <span className="price">{d.price ? fmtK(d.price) : 'Price on request'}</span>
                    {d.price ? (
                      <button type="button" className={`plus${on ? ' done' : ''}`} onClick={(e) => put(d, e)} aria-label={on ? `${d.name} is on your plate` : `Add ${d.name} to my plate`}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">{on ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M12 5v14M5 12h14" />}</svg>
                      </button>
                    ) : <span className="plus-gap" aria-hidden="true" />}
                  </li>
                );
              })}
            </ul>
            {tab === 1 && <button type="button" className="link-btn" onClick={() => { dlg.current?.showModal(); window.__lenis?.stop(); }}>All 18 herbal teas</button>}
          </div>
        </div>
      </div>
      <dialog className="teas" ref={dlg} data-lenis-prevent onClose={() => window.__lenis?.start()} aria-labelledby="teas-h" onClick={(e) => e.target === dlg.current && dlg.current.close()}>
        <div className="teas-in">
          <div className="teas-head">
            <h3 id="teas-h">Our herbal teas</h3>
            <button type="button" className="x" onClick={() => dlg.current.close()} aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          </div>
          <p>Herbal and medicinal blends from traditional Balinese and global herbal practice, brewed fresh. Pair a pot with lunch or dinner.</p>
          <ul>
            {TEAS_ALL.map(([n, d]) => <li key={n}><strong>{n}</strong><span>{d}</span></li>)}
          </ul>
        </div>
      </dialog>
      <p className="sr" aria-live="polite">{said}</p>
    </section>
  );
}
