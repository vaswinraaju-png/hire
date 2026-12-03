'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import CvPreview from './CvPreview';
import { TPL_LIST } from '@/lib/templates';
import type { Cv } from '@/lib/shared';

export default function GuestChat() {
  const [jd, setJd] = useState('');
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [showPaste, setShowPaste] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [used, setUsed] = useState(false);
  const [res, setRes] = useState<{ cv: Cv; filename: string; fits: boolean } | null>(null);
  const [tpl, setTpl] = useState('modern');
  const [lock, setLock] = useState(false);
  const fi = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch('/api/guest').then((r) => r.json()).then((j) => { if (j.cv) setRes({ cv: j.cv, filename: j.filename, fits: j.fits }); }).catch(() => {});
  }, []);

  async function send() {
    setErr('');
    if (jd.trim().length < 80) return setErr('Paste the full job description first.');
    if (!file && text.trim().length < 150) { setShowPaste(true); return setErr('Add your resume: attach a file or paste the text.'); }
    setBusy(true);
    const fd = new FormData();
    fd.set('jd', jd);
    if (file) fd.set('file', file); else fd.set('text', text);
    try {
      const r = await fetch('/api/guest', { method: 'POST', body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { if (j.code === 'used') setUsed(true); setErr(j.error || 'Something went wrong. Try again.'); }
      else setRes({ cv: j.cv, filename: j.filename, fits: j.fits });
    } catch { setErr('Network problem. Try again.'); }
    setBusy(false);
  }

  if (res) {
    return (
      <div className="gchat done">
        <div className="chips" style={{ marginBottom: 10 }}>
          {TPL_LIST.map((t) => (
            <button key={t.id} type="button" className={'tplb' + (tpl === t.id ? ' on' : '')} onClick={() => setTpl(t.id)}><i style={{ background: t.swatch }} />{t.label}</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
          {res.fits ? <span className="pill">Fits one page</span> : <span className="pill w">Slightly over one page</span>}
          <span style={{ fontSize: 13, color: 'var(--mut)' }}>Your free tailored CV</span>
        </div>
        <div className="nosel"><CvPreview cv={res.cv} tplId={tpl} /></div>
        <div className="actions">
          <button className="btn pri" type="button" onClick={() => setLock(true)}>Download Word</button>
          <button className="btn pri" type="button" onClick={() => setLock(true)}>Download PDF</button>
        </div>
        <p className="gnote">Your CV is saved. Sign in and activate your plan to download and edit it.</p>
        {lock && (
          <div className="modal" onClick={() => setLock(false)}>
            <div className="box" onClick={(e) => e.stopPropagation()}>
              <h1>Download your CV</h1>
              <p className="s">Sign in and activate the plan to download Word and PDF, edit any line and tailor up to 100 CVs a month.</p>
              <Link className="btn pri" style={{ width: '100%' }} href="/login?from=cv">Sign in and continue</Link>
              <button className="btn" style={{ width: '100%', marginTop: 8 }} type="button" onClick={() => setLock(false)}>Not now</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="gchat">
      <textarea className="gta" value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste a job description to tailor your CV..." rows={4} aria-label="Job description" />
      {showPaste && <textarea className="gta sm" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your resume text here, or attach a file below" rows={4} aria-label="Resume text" />}
      <div className="grow">
        <input ref={fi} type="file" accept=".pdf,.docx,.txt" hidden onChange={(e) => { setFile(e.target.files?.[0] || null); }} />
        <button type="button" className="tag btn-t" onClick={() => fi.current?.click()}>{file ? file.name.slice(0, 26) : 'Attach resume'}</button>
        {!showPaste && !file && <button type="button" className="tag btn-t" onClick={() => setShowPaste(true)}>or paste text</button>}
        <button type="button" className="send" onClick={send} disabled={busy} aria-label="Tailor my CV">
          {busy ? <span className="spin" /> : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>}
        </button>
      </div>
      {busy && <div className="gnote">Tailoring your CV. This takes about a minute...</div>}
      {err && <div className="err" style={{ marginTop: 8 }}>{err}</div>}
      {used && <Link className="btn pri" style={{ marginTop: 10 }} href="/login?from=cv">Sign in to continue</Link>}
      {!busy && !err && <div className="gnote">Your first CV is free. No sign up needed.</div>}
    </div>
  );
}
