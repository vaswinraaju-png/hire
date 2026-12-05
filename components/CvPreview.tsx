'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { splitNums, type Cv } from '@/lib/shared';
import { TPLS } from '@/lib/templates';

const px = (pt: number) => (pt * 4) / 3;
const PAGE_H = 1123, PAD = 58;

export default function CvPreview({ cv, tplId, edit, onChange, onPages, compact }: { compact?: boolean; cv: Cv; tplId: string; edit?: boolean; onChange?: (c: Cv) => void; onPages?: (n: number) => void }) {
  const T = TPLS[tplId] || TPLS.classic;
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [sc, setSc] = useState(1);
  const [ch, setCh] = useState(0);
  useEffect(() => {
    const f = () => {
      if (!wrap.current) return;
      const fit = Math.min(1, wrap.current.clientWidth / 794);
      setSc(edit ? Math.max(fit, 0.7) : fit);
    };
    f();
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, [edit]);
  const pages = Math.max(1, Math.ceil(ch / (PAGE_H - 2 * PAD)));
  useEffect(() => {
    if (!inner.current) return;
    const h = inner.current.offsetHeight;
    if (h !== ch) setCh(h);
    if (onPages) onPages(Math.max(1, Math.ceil(h / (PAGE_H - 2 * PAD))));
  });

  const set = (fn: (c: Cv) => void) => { const c: Cv = JSON.parse(JSON.stringify(cv)); fn(c); onChange && onChange(c); };
  const ed = (v: string, cb: (t: string) => void, ph = '', st: CSSProperties = {}) =>
    edit ? (
      <span contentEditable suppressContentEditableWarning spellCheck={false} data-ph={ph}
        onBlur={(e) => { const t = e.currentTarget.innerText.replace(/\s*\n\s*/g, ' ').trim(); if (t !== v) cb(t); }}
        style={{ outline: '1px dashed #93c5fd', outlineOffset: 1, display: 'inline-block', minWidth: 24, ...st }}>{v}</span>
    ) : (<>{v}</>);

  const bullets = (list: string[], upd: (fn: (a: string[]) => void) => void) => (
    <ul style={{ margin: 0, paddingLeft: 18 }}>
      {list.map((b, i) => (
        <li key={i + b}>
          {edit ? ed(b, (t) => upd((a) => { a[i] = t; }), 'bullet', { display: 'inline' }) : T.boldNums ? splitNums(b).map((p, k) => (p.b ? <b key={k}>{p.t}</b> : <span key={k}>{p.t}</span>)) : b}
          {edit && (
            <span className="bc">
              <button type="button" onClick={() => upd((a) => { if (i > 0) [a[i - 1], a[i]] = [a[i], a[i - 1]]; })}>{'↑'}</button>
              <button type="button" onClick={() => upd((a) => { if (i < a.length - 1) [a[i + 1], a[i]] = [a[i], a[i + 1]]; })}>{'↓'}</button>
              <button type="button" onClick={() => upd((a) => { a.splice(i, 1); })}>{'×'}</button>
            </span>
          )}
        </li>
      ))}
      {edit && <li style={{ listStyle: 'none' }}><button type="button" className="addb" onClick={() => upd((a) => { a.push('New bullet'); })}>+ bullet</button></li>}
    </ul>
  );

  const head = (t: string, onEdit?: (s: string) => void) => (
    <div style={{
      margin: `${px(T.headBefore)}px 0 ${px(T.headAfter)}px`, color: T.headColor, fontWeight: 700, fontSize: px(T.headSize), textTransform: 'uppercase',
      letterSpacing: px(T.headSpace), textAlign: T.headAlign,
      borderBottom: T.headRule === 'none' ? 'none' : `${T.headRule === 'full' ? 1 : 0.6}px solid ${T.headRuleColor}`, paddingBottom: 1,
      ...(T.headBar ? { borderLeft: `4px solid ${T.headColor}`, paddingLeft: 8 } : {}),
    }}>{onEdit ? ed(t, onEdit, 'section', { textTransform: 'uppercase' }) : t}</div>
  );

  const contactKeys: ('city' | 'phone' | 'email' | 'linkedin')[] = ['city', 'phone', 'email', 'linkedin'];
  const al = T.align;

  return (
    <div ref={wrap} className="pv-wrap" style={{ height: (compact ? ch + 2 * PAD : Math.max(PAGE_H, ch + 2 * PAD)) * sc, overflowX: edit ? 'auto' : 'hidden' }}>
      <div className="pv" style={{ minHeight: compact ? 0 : undefined, transform: `scale(${sc})`, color: T.bodyColor, padding: PAD }}>
        {Array.from({ length: pages - 1 }).map((_, k) => (<div key={k} style={{ position: 'absolute', left: 0, right: 0, top: PAD + (k + 1) * (PAGE_H - 2 * PAD), borderTop: '1px dashed #93C5FD' }}><span style={{ position: 'absolute', right: 8, top: 2, fontSize: 10, color: '#93C5FD' }}>page {k + 2}</span></div>))}
        <div ref={inner} style={{ display: 'flow-root' }}>
          <div style={T.band ? { background: T.band, margin: `-${PAD}px -${PAD}px 6px`, padding: `${PAD}px ${PAD}px 16px` } : {}}>
          <div style={{ textAlign: al, fontWeight: 700, fontSize: px(T.nameSize), color: T.nameColor, textTransform: T.nameCaps ? 'uppercase' : 'none', letterSpacing: T.nameCaps ? 1 : 0, lineHeight: 1.15 }}>
            {ed(cv.name, (t) => set((c) => { c.name = t; }), 'name', { textTransform: T.nameCaps ? 'uppercase' : 'none' })}
          </div>
          {(cv.tagline || edit) && (
            <div style={{ textAlign: al, fontSize: px(T.tagSize), fontWeight: T.tagBold ? 700 : 400, fontStyle: T.tagItalic ? 'italic' : 'normal', color: T.tagColor, ...(T.tagBar ? { background: T.tagBar, padding: '3px 8px', margin: '3px 0' } : {}) }}>
              {ed(cv.tagline, (t) => set((c) => { c.tagline = t; }), 'tagline')}
            </div>
          )}
          <div style={{ textAlign: al, color: T.contactColor }}>
            {edit
              ? contactKeys.map((k, i) => (<span key={k}>{i > 0 ? ' | ' : ''}{ed(cv[k], (t) => set((c) => { c[k] = t; }), k)}</span>))
              : [cv.city, cv.phone, cv.email, cv.linkedin].filter(Boolean).join(' | ')}
          </div>
          {(cv.relocation || edit) && <div style={{ textAlign: al, color: T.contactColor }}>{ed(cv.relocation, (t) => set((c) => { c.relocation = t; }), 'relocation line')}</div>}
          </div>

          {(cv.summary || edit) && (<>{head('Summary')}<div>{ed(cv.summary, (t) => set((c) => { c.summary = t; }), 'summary', { display: 'inline' })}</div></>)}
          {(cv.skills.length > 0 || edit) && (
            <>
              {head('Skills')}
              {cv.skills.map((k, i) => (
                <div key={i}><b style={{ color: T.labelColor }}>{ed(k.label, (t) => set((c) => { c.skills[i].label = t; }), 'label')}{': '}</b>{ed(k.items, (t) => set((c) => { c.skills[i].items = t; }), 'items', { display: 'inline' })}
                  {edit && <span className="bc"><button type="button" onClick={() => set((c) => { c.skills.splice(i, 1); })}>{'×'}</button></span>}</div>
              ))}
              {edit && <button type="button" className="addb" onClick={() => set((c) => { c.skills.push({ label: 'Label', items: 'Item 1, Item 2' }); })}>+ skill group</button>}
            </>
          )}
          {cv.sections.map((s, si) => (
            <div key={si}>
              {head(s.title, (t) => set((c) => { c.sections[si].title = t; }))}
              {s.entries.map((e, ei) => (
                <div key={ei} style={{ marginTop: px(T.entryBefore), ...(T.dateLeft ? { display: 'flex', gap: 10 } : {}), ...(T.dots ? { borderLeft: '1.5px solid #9CA3AF', paddingLeft: 12, marginLeft: 4, position: 'relative' as const } : {}) }}>
                  {T.dots && <span style={{ position: 'absolute', left: -5, top: 5, width: 8, height: 8, borderRadius: 4, background: '#4B5563' }} />}
                  {T.dateLeft && <span style={{ width: 110, flex: '0 0 110px', color: T.dateColor, fontWeight: 700 }}>{ed(e.dates, (t) => set((c) => { c.sections[si].entries[ei].dates = t; }), 'dates')}</span>}
                  <div style={T.dateLeft ? { flex: 1, minWidth: 0 } : {}}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                    <span>
                      <b>{ed(e.heading, (t) => set((c) => { c.sections[si].entries[ei].heading = t; }), 'title')}</b>
                      {(e.sub || edit) && <span style={{ color: T.subColor }}>{', '}{ed(e.sub, (t) => set((c) => { c.sections[si].entries[ei].sub = t; }), 'company')}</span>}
                    </span>
                    {!T.dateLeft && <span style={{ color: T.dateColor, whiteSpace: 'nowrap' }}>{ed(e.dates, (t) => set((c) => { c.sections[si].entries[ei].dates = t; }), 'dates')}</span>}
                  </div>
                  {(e.bullets.length > 0 || edit) && bullets(e.bullets, (fn) => set((c) => fn(c.sections[si].entries[ei].bullets)))}
                  </div>
                </div>
              ))}
              {s.projects.length > 0 && (
                <div style={{ marginTop: 3 }}>
                  <b style={{ color: T.labelColor }}><i>Projects</i></b>
                  {s.projects.map((p, pi) => (
                    <div key={pi}>
                      <b>{ed(p.name, (t) => set((c) => { c.sections[si].projects[pi].name = t; }), 'project')}</b>
                      {bullets(p.bullets, (fn) => set((c) => fn(c.sections[si].projects[pi].bullets)))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
