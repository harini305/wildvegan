'use client';
import { useCallback, useEffect, useState } from 'react';
import { EMAIL, HOURS, NAV, PHONE, SOCIAL, WA } from '@/lib/content';
import Hero from './Hero';
import Story from './Story';
import Menu from './Menu';
import Desserts from './Desserts';
import Drinks from './Drinks';
import Know from './Know';
import Visit from './Visit';
import Motion from './Motion';

const Ico = {
  Instagram: <path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM12 3.6c2.7 0 3 0 4.1.1 2.7.1 4 1.4 4.1 4.1.1 1.1.1 1.4.1 4.1s0 3-.1 4.1c-.1 2.7-1.4 4-4.1 4.1-1.1.1-1.4.1-4.1.1s-3 0-4.1-.1c-2.7-.1-4-1.4-4.1-4.1C3.7 15 3.6 14.7 3.6 12s0-3 .1-4.1C3.8 5.2 5.1 3.9 7.8 3.8 9 3.7 9.3 3.6 12 3.6ZM12 2c-2.7 0-3.1 0-4.1.1C4.2 2.2 2.2 4.2 2.1 7.9 2 8.9 2 9.3 2 12s0 3.1.1 4.1c.1 3.7 2.1 5.7 5.8 5.8 1 .1 1.4.1 4.1.1s3.1 0 4.1-.1c3.7-.1 5.7-2.1 5.8-5.8.1-1 .1-1.4.1-4.1s0-3.1-.1-4.1c-.1-3.7-2.1-5.7-5.8-5.8C15.1 2 14.7 2 12 2Z" />,
  // a cow's head in a ring: a plain glyph, not the HappyCow mark
  HappyCow: <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 1.8a8.2 8.2 0 0 1 7.7 5.4c-.9-.3-1.9-.2-2.8.3A6 6 0 0 0 12 7.2a6 6 0 0 0-4.9 2.3c-.9-.5-1.9-.6-2.8-.3A8.2 8.2 0 0 1 12 3.8ZM9.6 17.5a2.4 2.4 0 0 1 0-4.8h4.8a2.4 2.4 0 0 1 0 4.8H9.6Zm-.4-6.7a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Zm5.6 0a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8ZM10.2 14.4a.7.7 0 1 0 0 1.4.7.7 0 0 0 0-1.4Zm3.6 0a.7.7 0 1 0 0 1.4.7.7 0 0 0 0-1.4Z" />,
  // two linked eyes: a plain glyph, not the TripAdvisor mark
  TripAdvisor: <path d="M7 8.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6Zm0 7.8a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm10-7.8a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6Zm0 7.8a3 3 0 1 1 0-6 3 3 0 0 1 0 6ZM7 11.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm10 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM12 4.6c-2.4 0-4.6.7-6.4 1.9h12.8A11.4 11.4 0 0 0 12 4.6Z" />,
};

const EMPTY = { cooked: null, raw: null, drink: null, dessert: null };

export default function Site() {
  const [plate, setPlate] = useState(EMPTY);
  const [last, setLast] = useState(null); // { slot, from } : where the newest token flew from
  const [booked, setBooked] = useState(''); // the plate text handed to the reservation
  const [menu, setMenu] = useState(false);

  const add = useCallback((item, slot, from = null) => {
    setPlate((p) => ({ ...p, [slot]: item }));
    setLast({ slot, from, n: Date.now() });
  }, []);
  const remove = useCallback((slot) => setPlate((p) => ({ ...p, [slot]: null })), []);

  const reserve = useCallback((text) => {
    setBooked(text);
    const v = document.getElementById('visit');
    if (window.__lenis) window.__lenis.scrollTo(v, { duration: 1.2 });
    else v?.scrollIntoView({ block: 'start' });
    setTimeout(() => document.getElementById('bk-date')?.focus({ preventScroll: true }), 700);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const k = (e) => e.key === 'Escape' && setMenu(false);
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [menu]);

  return (
    <>
      <a className="skip" href="#story">Skip to content</a>
      <header className="hdr">
        <a href="#top" className="logo" aria-label="Wild Vegan, back to the top">
          <img src="/img/logo-cream.webp" alt="" width="516" height="286" />
        </a>
        <nav id="mnav" className={menu ? 'open' : ''} aria-label="Main">
          <ul>
            {NAV.map(([id, label]) => (
              <li key={id}><a href={`#${id}`} onClick={() => setMenu(false)}>{label}</a></li>
            ))}
          </ul>
        </nav>
        <a className="btn hdr-cta" href="#visit" onClick={() => setMenu(false)}>Reserve</a>
        <button type="button" className="menu-btn" aria-expanded={menu} aria-controls="mnav" onClick={() => setMenu((m) => !m)}>
          <span className="sr">Menu</span><i aria-hidden="true" />
        </button>
      </header>
      <main>
        <Hero />
        <Story />
        <Menu plate={plate} last={last} add={add} remove={remove} reserve={reserve} />
        <Desserts plate={plate} add={add} />
        <Drinks plate={plate} add={add} />
        <Know />
        <Visit plate={plate} booked={booked} />
      </main>
      {/* One slim band. The address sits only in Visit, so the footer keeps what a visitor reaches for */}
      <footer className="ftr">
        <a href="#top" className="ftr-logo" aria-label="Wild Vegan, back to the top"><img src="/img/logo-cream.webp" alt="" width="516" height="286" /></a>
        <ul className="ftr-links" aria-label="Contact">
          <li><a href={`https://wa.me/${WA}`} target="_blank" rel="noopener noreferrer">{PHONE}</a></li>
          <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
          <li><span>{HOURS}</span></li>
        </ul>
        <p className="copy">© 2026 Wild Vegan</p>
        <ul className="social" aria-label="Wild Vegan elsewhere">
          {SOCIAL.map(([name, href]) => (
            <li key={name}><a href={href} target="_blank" rel="noopener noreferrer" aria-label={name}><svg viewBox="0 0 24 24" aria-hidden="true">{Ico[name]}</svg></a></li>
          ))}
        </ul>
      </footer>
      <a className="wa" href={`https://wa.me/${WA}`} target="_blank" rel="noopener noreferrer" aria-label="Message Wild Vegan on WhatsApp">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 12 12 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z" /></svg>
      </a>
      <Motion />
    </>
  );
}
