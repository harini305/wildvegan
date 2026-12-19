'use client';
import { useState } from 'react';
import { FAQ, QUOTE } from '@/lib/content';

// Good to know: the pinned proof panel (the rating, the one real quote, a photo that fills the spare height and a
// Reserve button) beside eight short answers, one open at a time.
export default function Know() {
  const [open, setOpen] = useState(0);
  return (
    <section className="sec know" id="know" aria-labelledby="kn-h">
      <div className="in kn-grid">
        <aside className="kn-panel">
          <p className="kn-score"><span className="kn-num">4.8</span><span>from 1,200+ Google reviews</span></p>
          <blockquote>
            <p>“{QUOTE}”</p>
          </blockquote>
          <img src="/img/fruit-heart-900.webp" alt="Mangosteen, cacao, passion fruit and butterfly pea flowers on a teak heart plate" loading="lazy" decoding="async" />
          <a className="btn" href="#visit">Reserve a table</a>
        </aside>
        <div className="kn-faq">
          <h2 id="kn-h">Good to know</h2>
          <ul className="acc">
            {FAQ.map(([q, a], i) => (
              <li key={q} className={i === open ? 'open' : ''}>
                <h3>
                  <button type="button" id={`kq-${i}`} aria-expanded={i === open} aria-controls={`ka-${i}`} onClick={() => setOpen(i === open ? -1 : i)}>
                    <span>{q}</span><i aria-hidden="true" />
                  </button>
                </h3>
                <div className="acc-body" id={`ka-${i}`} role="region" aria-labelledby={`kq-${i}`}>
                  <div><p>{a}</p></div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
