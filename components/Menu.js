'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { DESSERTS, DRINKS, MENU, SLOTS, fmtIDR, fmtK, slotOf } from '@/lib/content';
import { onTouch } from '@/lib/touch';

// Signature, "Fill your heart plate": the restaurant's own advice (one warm cooked dish, one raw dish and a
// medicinal drink) becomes their teak heart plate. Cooked dishes land on the left lobe, raw on the right, a drink
// on the glass spot and a dessert on the saucer. The plate writes its own prescription label: each dish's real
// benefit line, kcal where the dish page gives it, and the honest bill with 10% tax and 5% service.
const drinksPriced = [...DRINKS.ferments.items, ...DRINKS.teas.items, ...DRINKS.juice.items].filter((d) => d.price);
const TABS = [
  { key: 'mains', label: 'Mains', items: MENU.mains, kind: 'food' },
  { key: 'starters', label: 'Starters', items: MENU.starters, kind: 'food' },
  { key: 'drinks', label: 'Drinks', items: drinksPriced, kind: 'drink' },
  { key: 'desserts', label: 'Desserts', items: DESSERTS, kind: 'dessert' },
];
export const SPOTS = {
  // percent of the cropped plate drawing (viewBox 28 14 572 516)
  cooked: { x: 27.4, y: 40.2, d: 34.6, rim: [8.7, 17.2] },
  raw: { x: 67.8, y: 40.2, d: 34.6, rim: [86.4, 17.2] },
  drink: { x: 91, y: 9.3, d: 17.3, rim: [79, 1.2] },
  dessert: { x: 6.6, y: 88.4, d: 18.9, rim: [19.2, 77.9] },
};
const ORDER = ['cooked', 'raw', 'drink', 'dessert'];
const tagOf = (item, kind) => (kind === 'drink' ? 'Drink' : kind === 'dessert' ? item.tag : item.tag);
export const tokenSrc = (item) => `/img/${item.img}-360.webp`;
export const plateText = (plate) => {
  const got = ORDER.filter((s) => plate[s]);
  if (!got.length) return '';
  const sub = got.reduce((n, s) => n + plate[s].price, 0);
  return [...got.map((s) => `${SLOTS[s]}: ${plate[s].name} (${fmtK(plate[s].price)})`), `Estimated total with tax and service: ${fmtIDR(sub * 1150)}`].join('\n');
};

const Petal = ({ style }) => (
  <svg className="petal" viewBox="0 0 40 40" style={style} aria-hidden="true">
    <path d="M20 37C9 31 4 21 6 12c2-7 9-10 14-4 5-6 12-3 14 4 2 9-3 19-14 25Z" fill="#E8692C" />
    <path d="M20 35c-1-8-1-17 0-25" stroke="#B4441A" strokeWidth="1.2" fill="none" opacity=".55" />
    <circle cx="20" cy="12" r="2.2" fill="#D9B97A" />
  </svg>
);

export default function Menu({ plate, last, add, remove, reserve }) {
  const [tab, setTab] = useState(0);
  const [peek, setPeek] = useState(null);
  const [aim, setAim] = useState('');
  const [say, setSay] = useState('');
  const [open, setOpen] = useState(false); // phones: the full label
  const plateRef = useRef(null);
  const toks = useRef({});
  const petals = useRef({});
  const glows = useRef({});
  const label = useRef(null);
  const ghost = useRef(null);
  const rows = useRef([]);
  const drag = useRef(null);
  const T = TABS[tab];

  const got = ORDER.filter((s) => plate[s]);
  const sub = got.reduce((n, s) => n + plate[s].price, 0);
  const full = got.length === 4;
  const total = sub * 1150;

  // announce every change in words
  useEffect(() => {
    if (!last) return;
    const it = plate[last.slot];
    if (it) setSay(`${it.name} added to the ${SLOTS[last.slot].toLowerCase()} spot. Estimated total ${Math.round(total).toLocaleString('en-US')} rupiah.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last]);

  // the token flies along a short arc from where it was picked, lands with a small settle; the lobe glows,
  // a nasturtium petal lands on the rim and the label line rises into place
  useLayoutEffect(() => {
    if (!last || !plate[last.slot]) return;
    const el = toks.current[last.slot];
    const pr = plateRef.current?.getBoundingClientRect();
    if (!el || !pr || pr.bottom < 0 || pr.top > innerHeight) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2 }); return; }
    const to = el.getBoundingClientRect();
    const f = last.from;
    const tl = gsap.timeline();
    if (f && f.w) {
      const dx = f.x + f.w / 2 - (to.left + to.width / 2);
      const dy = f.y + f.h / 2 - (to.top + to.height / 2);
      const s0 = f.w / to.width;
      const cx = dx * 0.5, cy = Math.min(dy, 0) * 0.5 - Math.min(160, to.width);
      const o = { t: 0 };
      tl.to(o, {
        t: 1, duration: 0.55, ease: 'power3.out',
        onStart: () => gsap.set(el, { opacity: 1 }),
        onUpdate: () => {
          const t = o.t, u = 1 - t;
          gsap.set(el, { x: u * u * dx + 2 * u * t * cx, y: u * u * dy + 2 * u * t * cy, scale: s0 + (1.06 - s0) * t, rotation: 6 * t });
        },
      }).to(el, { scale: 1, rotation: 0, duration: 0.28, ease: 'power2.out' });
    } else {
      tl.fromTo(el, { y: -40, scale: 0.8, opacity: 0 }, { y: 0, scale: 1.06, opacity: 1, duration: 0.45, ease: 'power3.out' }).to(el, { scale: 1, duration: 0.25, ease: 'power2.out' });
    }
    const g = glows.current[last.slot];
    if (g) tl.fromTo(g, { opacity: 0 }, { opacity: 0.85, duration: 0.18, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0.45);
    const p = petals.current[last.slot];
    if (p) tl.fromTo(p, { y: -70, rotation: -120, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 0.6, ease: 'power2.out' }, 0.3);
    const line = label.current?.querySelector(`[data-slot="${last.slot}"] .lbl-rise`);
    if (line) tl.fromTo(line, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power3.out' }, 0.35);
    const nums = label.current?.querySelectorAll('.lbl-sum .num');
    if (nums?.length) tl.fromTo(nums, { yPercent: 100 }, { yPercent: 0, duration: 0.4, stagger: 0.05, ease: 'power3.out' }, 0.45);
    return () => tl.progress(1).kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last]);

  const stampRef = useRef(null);
  useEffect(() => {
    if (!full || !stampRef.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(stampRef.current, { scale: 1.5, rotation: -2, opacity: 0 }, { scale: 1, rotation: -8, opacity: 1, duration: 0.5, ease: 'back.out(2)', delay: 0.5 });
  }, [full]);

  const rectOf = (n) => { const r = n?.getBoundingClientRect(); return r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null; };
  const put = (item, kind, from) => add(item, slotOf(item, kind), from);
  const take = (slot) => {
    const it = plate[slot];
    remove(slot);
    if (it) setSay(`${it.name} removed from your plate.`);
  };

  // drag a dish from the list onto the plate (mouse and pen; touch uses the Add buttons)
  const down = (e, item, i) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    drag.current = { item, i, x0: e.clientX, y0: e.clientY, on: false, id: e.pointerId, el: e.currentTarget };
  };
  useEffect(() => {
    const g = ghost.current;
    const move = (e) => {
      const d = drag.current;
      if (!d) return;
      if (!d.on) {
        if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 7) return;
        d.on = true;
        g.style.backgroundImage = `url(${tokenSrc(d.item)})`;
        g.hidden = false;
        document.documentElement.classList.add('dragging');
        setAim(slotOf(d.item, T.kind));
      }
      gsap.set(g, { x: e.clientX - 48, y: e.clientY - 48 });
      const pr = plateRef.current.getBoundingClientRect();
      const over = e.clientX > pr.left && e.clientX < pr.right && e.clientY > pr.top && e.clientY < pr.bottom;
      plateRef.current.classList.toggle('over', over);
    };
    const up = (e) => {
      const d = drag.current;
      drag.current = null;
      if (!d || !d.on) return;
      d.el.dataset.dragged = '1';
      setTimeout(() => delete d.el.dataset.dragged, 0);
      document.documentElement.classList.remove('dragging');
      setAim('');
      const pr = plateRef.current.getBoundingClientRect();
      plateRef.current.classList.remove('over');
      const over = e.clientX > pr.left && e.clientX < pr.right && e.clientY > pr.top && e.clientY < pr.bottom;
      if (over) {
        g.hidden = true;
        put(d.item, T.kind, { x: e.clientX - 48, y: e.clientY - 48, w: 96, h: 96 });
      } else {
        const r = d.el.querySelector('.row-thumb').getBoundingClientRect();
        gsap.to(g, { x: r.left + r.width / 2 - 48, y: r.top + r.height / 2 - 48, scale: 0.5, opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: () => { g.hidden = true; gsap.set(g, { scale: 1, opacity: 1 }); } });
      }
    };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const listKey = (e) => {
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    const i = rows.current.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    rows.current[Math.min(T.items.length - 1, Math.max(0, i + d))]?.focus();
  };
  const tabKey = (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (tab + d + TABS.length) % TABS.length;
    setTab(n);
    document.getElementById(`mn-t-${TABS[n].key}`)?.focus();
  };

  const peekSlot = peek ? slotOf(peek.item, peek.kind) : null;
  const lines = useMemo(() => ORDER.map((s) => [s, plate[s]]), [plate]);

  return (
    <section className="sec menu" id="menu" aria-labelledby="menu-h">
      <div className="in menu-grid">
        <div className="table">
          <div className={`plate${aim ? ` aim-${aim}` : ''}`} ref={plateRef}>
            <svg className="plate-svg" viewBox="28 14 572 516" aria-hidden="true">
              <defs>
                <radialGradient id="teak" cx="45%" cy="38%" r="70%">
                  <stop offset="0" stopColor="#5C3B22" />
                  <stop offset=".6" stopColor="#47301C" />
                  <stop offset="1" stopColor="#3B2617" />
                </radialGradient>
                <radialGradient id="shade" cx="50%" cy="50%" r="50%">
                  <stop offset=".55" stopColor="#2C1C10" stopOpacity=".34" />
                  <stop offset="1" stopColor="#2C1C10" stopOpacity="0" />
                </radialGradient>
                <clipPath id="heart-clip"><path d="M300 150C300 150 258 70 182 72 106 74 70 140 74 200c6 100 126 190 226 270 100-80 220-170 226-270 4-60-32-126-108-128-76-2-118 78-118 78Z" /></clipPath>
              </defs>
              <ellipse cx="310" cy="318" rx="285" ry="245" fill="url(#shade)" />
              {/* the coaster for the glass and the dessert saucer */}
              <circle cx="548" cy="62" r="46" fill="#D5C6A6" />
              <circle cx="548" cy="62" r="36" fill="none" stroke="#C6B48F" strokeWidth="3" />
              <circle cx="66" cy="470" r="52" fill="#4A3322" />
              <circle cx="66" cy="470" r="40" fill="#553A26" />
              <path d="M300 150C300 150 258 70 182 72 106 74 70 140 74 200c6 100 126 190 226 270 100-80 220-170 226-270 4-60-32-126-108-128-76-2-118 78-118 78Z" fill="url(#teak)" />
              <g clipPath="url(#heart-clip)" stroke="#2C1C10" fill="none" strokeLinecap="round" opacity=".35">
                {Array.from({ length: 15 }, (_, i) => (
                  <path key={i} strokeWidth={i % 3 ? 1.2 : 2.2} d={`M40 ${70 + i * 30}C160 ${50 + i * 30 + (i % 2 ? 18 : -14)} 260 ${90 + i * 30} 330 ${66 + i * 30 + (i % 3) * 8}S500 ${84 + i * 30} 580 ${62 + i * 30}`} />
                ))}
              </g>
              <path d="M300 172C300 172 262 98 186 98 122 98 98 150 100 200c4 88 110 168 200 240 90-72 196-152 200-240 2-50-22-102-86-102-76 0-114 74-114 74Z" fill="none" stroke="#2C1C10" strokeWidth="3" opacity=".5" />
              <path className="rim" pathLength="1" d="M300 150C300 150 258 70 182 72 106 74 70 140 74 200c6 100 126 190 226 270 100-80 220-170 226-270 4-60-32-126-108-128-76-2-118 78-118 78Z" fill="none" stroke="#7A5233" strokeWidth="7" />
            </svg>
            {/* the lobe glows are their own layers, so they fade on the compositor without repainting the plate */}
            <span className="glow" ref={(n) => (glows.current.cooked = n)} style={{ left: `${SPOTS.cooked.x}%`, top: `${SPOTS.cooked.y}%` }} aria-hidden="true" />
            <span className="glow" ref={(n) => (glows.current.raw = n)} style={{ left: `${SPOTS.raw.x}%`, top: `${SPOTS.raw.y}%` }} aria-hidden="true" />
            {ORDER.map((s) => {
              const sp = SPOTS[s];
              const it = plate[s];
              const style = { left: `${sp.x}%`, top: `${sp.y}%`, width: `${sp.d}%` };
              return (
                <div key={s} className={`spot spot-${s}${it ? ' full' : ''}`} style={style}>
                  {!it && <span className="spot-hint" aria-hidden="true">{s === 'cooked' ? 'Cooked' : s === 'raw' ? 'Raw' : s === 'drink' ? 'Drink' : 'Dessert'}</span>}
                  {peekSlot === s && peek.item.id !== it?.id && <img className="tok peek" src={tokenSrc(peek.item)} alt="" aria-hidden="true" />}
                  {it && (
                    <button
                      type="button"
                      className="tok"
                      ref={(n) => (toks.current[s] = n)}
                      key={it.id}
                      aria-label={`${it.name} on the ${SLOTS[s].toLowerCase()} spot. Press to remove`}
                      onClick={() => take(s)}
                      onKeyDown={(e) => (e.key === 'Delete' || e.key === 'Backspace') && take(s)}
                    >
                      <img src={tokenSrc(it)} alt="" />
                    </button>
                  )}
                </div>
              );
            })}
            {ORDER.map((s) => plate[s] && (
              <span key={`p-${s}`} ref={(n) => (petals.current[s] = n)} className="petal-at" style={{ left: `${SPOTS[s].rim[0]}%`, top: `${SPOTS[s].rim[1]}%` }}><Petal /></span>
            ))}
          </div>

          <div className={`label${full ? ' full' : ''}${open ? ' open' : ''}`} ref={label}>
            <div className="lbl-top">
              <p className="lbl-title">Your plate</p>
              {full && <p className="stamp" ref={stampRef}>Your first visit</p>}
            </div>
            {!got.length && <p className="lbl-empty">Add one cooked dish, one raw dish, a drink and a dessert. Each lands in its own place.</p>}
            <ul className="lbl-lines">
              {lines.map(([s, it]) => it && (
                <li key={s} data-slot={s}>
                  <div className="lbl-rise">
                    <p className="lbl-name"><span>{it.name}</span><span className="num">{fmtK(it.price)}</span></p>
                    <p className="lbl-ben">{it.benefit}{it.kcal ? `. ${it.kcal} kcal` : ''}</p>
                  </div>
                </li>
              ))}
            </ul>
            {got.length > 0 && (
              <dl className="lbl-sum">
                <div><dt>Subtotal</dt><dd><span className="num">{fmtIDR(sub * 1000)}</span></dd></div>
                <div><dt>10% tax, 5% service</dt><dd><span className="num">{fmtIDR(sub * 150)}</span></dd></div>
                <div className="tot"><dt>Estimated total</dt><dd><span className="num">{fmtIDR(total)}</span></dd></div>
              </dl>
            )}
            {got.length > 0 && <button type="button" className="lbl-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? 'Hide label' : 'See label'}</button>}
            {full && (
              <>
                <button type="button" className="btn lbl-cta" onClick={() => reserve(plateText(plate))}>Reserve with this plate</button>
              </>
            )}
          </div>
        </div>

        <div className="menu-side">
          <h2 id="menu-h">Fill your heart plate</h2>
          <p className="menu-line">Order across both menus: one warm cooked dish, one raw dish and a medicinal drink. Drag a dish onto the plate, or add it.</p>
          <div className="tabs" role="tablist" aria-label="Menu" onKeyDown={tabKey}>
            {TABS.map((t, i) => (
              <button key={t.key} id={`mn-t-${t.key}`} type="button" role="tab" aria-selected={i === tab} aria-controls="mn-list" tabIndex={i === tab ? 0 : -1} className={i === tab ? 'on' : ''} onClick={() => setTab(i)} {...onTouch(() => setTab(i))}>{t.label}</button>
            ))}
          </div>
          <div className="rows-wrap" id="mn-list" role="tabpanel" aria-labelledby={`mn-t-${T.key}`}>
          <ul className="rows" data-lenis-prevent aria-label={`${T.label}: choose to add to your plate`} onKeyDown={listKey} onPointerLeave={() => setPeek(null)}>
            {T.items.map((it, i) => {
              const s = slotOf(it, T.kind);
              const on = plate[s]?.id === it.id;
              const t = onTouch(() => setPeek({ item: it, kind: T.kind }));
              return (
                <li key={`${T.key}-${it.id}`}>
                  <button
                    type="button"
                    ref={(n) => (rows.current[i] = n)}
                    className={`row${on ? ' on' : ''}`}
                    aria-label={`${on ? 'On your plate' : 'Add'}: ${it.name}, ${tagOf(it, T.kind).toLowerCase()}, ${fmtK(it.price)}`}
                    onPointerDown={(e) => { t.onPointerDown(e); down(e, it, i); }}
                    onPointerMove={t.onPointerMove}
                    onClick={(e) => { if (e.currentTarget.dataset.dragged) return; put(it, T.kind, rectOf(e.currentTarget.querySelector('.row-thumb'))); }}
                    onPointerLeave={(e) => { t.onPointerLeave(e); setPeek(null); }}
                  >
                    <img className="row-thumb" src={tokenSrc(it)} alt="" loading="lazy" decoding="async" draggable="false" />
                    <span className="row-name">{it.name}</span>
                    <span className={`tag tag-${tagOf(it, T.kind).toLowerCase()}`}>{tagOf(it, T.kind)}</span>
                    <span className="row-price">{fmtK(it.price)}</span>
                    <span className="row-add" aria-hidden="true">{on ? 'Added' : 'Add'}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          </div>
          <p className="menu-note">Prices are before 10% tax and 5% service.</p>
        </div>
      </div>
      <div className="drag-ghost" ref={ghost} hidden aria-hidden="true" />
      <p className="sr" aria-live="polite">{say}</p>
    </section>
  );
}
