'use client';
import { useEffect, useRef, useState } from 'react';
import { ADDRESS, DIRECTIONS, EMAIL, HOURS, MAP_Q, PHONE, WA } from '@/lib/content';
import { plateText } from './Menu';

const TIMES = Array.from({ length: 24 }, (_, i) => `${String(10 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);

// Visit: the facts and a lazy map on the left; the reservation on the right. It writes a WhatsApp message
// (or an email) with the date, time, party and the plate built in Menu. Nothing is sent from the page itself.
export default function Visit({ plate, booked }) {
  const [f, setF] = useState({ party: 2, date: '', time: '19:00', name: '', note: '' });
  const [mine, setMine] = useState('');
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState('');
  const [map, setMap] = useState(false);
  const mapRef = useRef(null);

  // "Reserve with this plate" hands over the plate; otherwise the field follows the plate as it changes
  useEffect(() => { if (!dirty) setMine(plateText(plate)); }, [plate, dirty]);
  useEffect(() => { if (booked) { setMine(booked); setDirty(false); } }, [booked]);

  useEffect(() => {
    const el = mapRef.current;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setMap(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const set = (k) => (e) => { setF((x) => ({ ...x, [k]: e.target.value })); setStatus(''); };
  const step = (d) => setF((x) => ({ ...x, party: Math.min(12, Math.max(1, x.party + d)) }));
  const today = new Date().toISOString().slice(0, 10);
  const text = () => [
    'Hello Wild Vegan, I’d like to reserve a table.',
    f.date ? `Date: ${f.date}` : '',
    `Time: ${f.time}`,
    `Guests: ${f.party}`,
    mine.trim() ? `My plate:\n${mine.trim()}` : '',
    f.note.trim() ? `Note: ${f.note.trim()}` : '',
    `Name: ${f.name.trim()}`,
  ].filter(Boolean).join('\n');
  const send = (via) => {
    if (!f.name.trim()) { setStatus('Please add your name, so the team knows who the table is for.'); document.getElementById('bk-name')?.focus(); return; }
    if (!f.date) { setStatus('Please choose a date.'); document.getElementById('bk-date')?.focus(); return; }
    if (via === 'wa') {
      window.open(`https://wa.me/${WA}?text=${encodeURIComponent(text())}`, '_blank', 'noopener');
      setStatus('WhatsApp opened with your message ready. Press send there, and the team confirms your table.');
    } else {
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Table for ${f.party} on ${f.date}`)}&body=${encodeURIComponent(text())}`;
      setStatus('Your email app opened with the request written. Press send there, and the team confirms your table.');
    }
  };

  return (
    <section className="sec visit last" id="visit" aria-labelledby="vs-h">
      <div className="in vs-grid">
        <div className="vs-info">
          <h2 id="vs-h">Come to the table</h2>
          <p className="vs-line">Book ahead in July, August and December. Walk-ins are welcome whenever there is a free table.</p>
          <dl className="vs-facts">
            <div><dt>Address</dt><dd>{ADDRESS}</dd></div>
            <div><dt>Hours</dt><dd>{HOURS}, lunch and dinner</dd></div>
            <div><dt>WhatsApp</dt><dd><a href={`https://wa.me/${WA}`} target="_blank" rel="noopener noreferrer">{PHONE}</a></dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
          </dl>
          <div className="vs-map" ref={mapRef}>
            {map && <iframe title="Map: Wild Vegan on Jl. Sugriwa, Ubud" src={`https://www.google.com/maps?q=${encodeURIComponent(MAP_Q)}&z=16&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
            <a className="vs-dir" href={DIRECTIONS} target="_blank" rel="noopener noreferrer">Get directions</a>
          </div>
        </div>
        <form className="vs-card" onSubmit={(e) => { e.preventDefault(); send('wa'); }} noValidate>
          <h3>Reserve a table</h3>
          <div className="vs-row">
            <div className="fld party">
              <span className="lbl" id="bk-party-l">Guests</span>
              <div className="stepper" role="group" aria-labelledby="bk-party-l">
                <button type="button" onClick={() => step(-1)} aria-label="One guest fewer" disabled={f.party <= 1}>−</button>
                <output aria-live="polite">{f.party}</output>
                <button type="button" onClick={() => step(1)} aria-label="One guest more" disabled={f.party >= 12}>+</button>
              </div>
            </div>
            <label className="fld"><span className="lbl">Date</span><input id="bk-date" type="date" min={today} value={f.date} onChange={set('date')} required /></label>
            <label className="fld"><span className="lbl">Time</span>
              <select value={f.time} onChange={set('time')}>{TIMES.map((t) => <option key={t}>{t}</option>)}</select>
            </label>
          </div>
          <label className="fld"><span className="lbl">Name</span><input id="bk-name" type="text" autoComplete="name" value={f.name} onChange={set('name')} required /></label>
          <label className="fld grow"><span className="lbl">My plate</span><textarea rows={3} value={mine} onChange={(e) => { setMine(e.target.value); setDirty(true); }} placeholder="Fill your heart plate in the menu, or write what you’d like" /></label>
          <label className="fld"><span className="lbl">Note</span><input type="text" value={f.note} onChange={set('note')} placeholder="Allergies, a celebration, a quiet table" /></label>
          <div className="vs-send">
            <button type="submit" className="btn">Send on WhatsApp</button>
            <button type="button" className="btn ghost" onClick={() => send('mail')}>Email instead</button>
          </div>
          <p className="vs-status" role="status">{status || 'WhatsApp opens with your message ready; the team confirms your table.'}</p>
        </form>
      </div>
    </section>
  );
}
