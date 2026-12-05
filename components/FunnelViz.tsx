'use client';
import { useEffect, useRef, useState } from 'react';

const ROWS = [
  { label: 'Applied', sub: 'You send 100 applications', n: '100', pct: '100%', w: 100, c: ['#0B1F5C', '#13307F'] },
  { label: 'Pass the ATS and keyword filter', sub: '65 move on', n: '65', pct: '65%', w: 84, c: ['#13307F', '#1D4ED8'] },
  { label: 'Pass the HR screen, first call', sub: '38% of those move on', n: '25', pct: '25%', w: 68, c: ['#1D4ED8', '#2563EB'] },
  { label: 'Interview rounds', sub: '56% of those move on', n: '14', pct: '14%', w: 54, c: ['#2563EB', '#3B82F6'] },
  { label: 'Final round', sub: '50% of those move on', n: '7', pct: '7%', w: 42, c: ['#3B82F6', '#60A5FA'] },
  { label: 'Offer letters in hand', sub: 'Your goal', n: '3 to 5', pct: '3 to 5%', w: 32, c: ['#16A34A', '#22C55E'], last: true },
];

export default function FunnelViz() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return setOn(true);
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={'fviz' + (on ? ' on' : '')}>
      {ROWS.map((r, i) => {
        const next = ROWS[i + 1]?.w ?? r.w - 8;
        const ti = (100 - r.w) / 2, bi = (100 - next) / 2;
        return (
          <div className="frow" key={i} style={{ ['--d' as any]: i * 110 + 'ms' }}>
            <div className="fshape" style={{ clipPath: `polygon(${ti}% 0,${100 - ti}% 0,${100 - bi}% 100%,${bi}% 100%)`, background: `linear-gradient(180deg,${r.c[0]},${r.c[1]})` }}>
              <b>{r.n}</b>
            </div>
            <div className="finfo">
              <div className="ft"><span className={'fpct' + (r.last ? ' g' : '')}>{r.pct}</span>{r.label}</div>
              <div className="fs">{r.sub}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
