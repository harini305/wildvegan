'use client';
import { useState } from 'react';
import { DESSERTS, fmtK } from '@/lib/content';

// Desserts: five equal cards that turn round when the cursor touches them (tap or focus on touch and keyboard).
// The back holds the real ingredients and "Add to my plate", which sets the dessert on the plate's saucer.
export default function Desserts({ plate, add }) {
  const [flip, setFlip] = useState(null);
  const [said, setSaid] = useState('');

  const put = (d) => {
    add(d, 'dessert');
    setSaid(`${d.name} added to your plate.`);
  };

  return (
    <section className="sec desserts" id="desserts" aria-labelledby="ds-h">
      <div className="in ds-in">
        <div className="ds-head">
          <h2 id="ds-h">Sweet, without white sugar</h2>
          <p>All our sweets are made without refined sugar, using dates, maple syrup and bananas instead. Most are raw, so the nuts and fruit keep their goodness.</p>
        </div>
        <ul className="ds-cards">
          {DESSERTS.map((d) => {
            const on = plate.dessert?.id === d.id;
            return (
              <li key={d.id} className="dcard">
                <div
                  className={`flip${flip === d.id ? ' turned' : ''}`}
                  onClick={(e) => { if (!e.target.closest('button')) setFlip((f) => (f === d.id ? null : d.id)); }}
                >
                  <div className="face front">
                    <img src={`/img/${d.img}-800.webp`} srcSet={`/img/${d.img}-360.webp 360w, /img/${d.img}-800.webp 800w`} sizes="(min-width: 900px) 19vw, 72vw" alt={d.name} loading="lazy" decoding="async" />
                    <div className="cap">
                      <h3>{d.name.replace('Raw Vegan ', 'Raw ')}</h3>
                      <p><span className={`tag tag-${d.tag.toLowerCase()}`}>{d.tag}</span><span className="price">{fmtK(d.price)}</span></p>
                    </div>
                  </div>
                  <div className="face back">
                    <h3>{d.name}</h3>
                    <p className="ing">{d.back}</p>
                    <p className="price">{fmtK(d.price)}</p>
                    <button type="button" className={`btn small${on ? ' done' : ''}`} onClick={() => put(d)} onFocus={() => setFlip(d.id)} onBlur={() => setFlip(null)} aria-label={`Add ${d.name} to my plate`}>
                      {on ? 'On your plate' : 'Add to my plate'}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="sr" aria-live="polite">{said}</p>
      </div>
    </section>
  );
}
