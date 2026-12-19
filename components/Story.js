'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { STORY } from '@/lib/content';
import { onTouch } from '@/lib/touch';

const set = (p) => p.w.map((w) => `/img/${p.name}-${w}.webp ${w}w`).join(', ');
const src = (p) => `/img/${p.name}-${p.w[p.w.length - 1]}.webp`;

// Story: three word tabs. Resting on a tab (or choosing it) swaps the three photos with a vertical leaf-wipe:
// the new photo rises behind a rounded, leaf-shaped top edge. The paragraphs share one grid cell, so nothing jumps.
export default function Story() {
  const [tab, setTab] = useState(0);
  const prev = useRef(0);
  const box = useRef(null);
  const tabs = useRef([]);

  useEffect(() => {
    if (prev.current === tab) return;
    prev.current = tab;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ins = box.current.querySelectorAll(`.st-slot img[data-tab="${tab}"]`);
    if (reduced) return;
    gsap.fromTo(ins,
      { clipPath: 'inset(100% 0% 0% 0% round 50% 50% 0% 0%)', scale: 1.06 },
      { clipPath: 'inset(0% 0% 0% 0% round 0% 0% 0% 0%)', scale: 1, duration: 0.75, ease: 'power3.out', stagger: 0.08, overwrite: true, clearProps: 'clipPath,transform' });
  }, [tab]);

  const key = (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (tab + d + STORY.length) % STORY.length;
    setTab(n);
    tabs.current[n]?.focus();
  };

  return (
    <section className="sec story" id="story" aria-labelledby="story-h">
      <div className="in story-grid" ref={box}>
        <div className="story-text">
          <h2 id="story-h">Cooked the way herbal medicine thinks</h2>
          <div className="tabs" role="tablist" aria-label="What makes it medicinal" onKeyDown={key}>
            {STORY.map((t, i) => (
              <button
                key={t.key}
                ref={(n) => (tabs.current[i] = n)}
                type="button"
                role="tab"
                id={`st-t-${t.key}`}
                aria-selected={i === tab}
                aria-controls={`st-p-${t.key}`}
                tabIndex={i === tab ? 0 : -1}
                className={i === tab ? 'on' : ''}
                onClick={() => setTab(i)}
                {...onTouch(() => setTab(i))}
              >{t.label}</button>
            ))}
          </div>
          <div className="stack">
            {STORY.map((t, i) => (
              <p key={t.key} id={`st-p-${t.key}`} role="tabpanel" aria-labelledby={`st-t-${t.key}`} className={i === tab ? 'on' : ''} hidden={false} aria-hidden={i !== tab}>{t.text}</p>
            ))}
          </div>
          <ul className="chips" aria-label="At a glance">
            <li>100% vegan</li>
            <li>Halal-friendly</li>
            <li>Organic farm in Tabanan</li>
          </ul>
        </div>
        <div className="story-photos">
          {[0, 1, 2].map((s) => (
            <div key={s} className={`st-slot st-slot-${s}`}>
              {STORY.map((t, i) => {
                const p = t.photos[s];
                return (
                  <img
                    key={t.key}
                    data-tab={i}
                    className={i === tab ? 'on' : ''}
                    src={src(p)}
                    srcSet={set(p)}
                    sizes={s === 0 ? '(min-width: 900px) 26vw, 50vw' : '(min-width: 900px) 22vw, 50vw'}
                    alt={i === tab ? p.alt : ''}
                    aria-hidden={i === tab ? undefined : true}
                    loading="lazy"
                    decoding="async"
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
