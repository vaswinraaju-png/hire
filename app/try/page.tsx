'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import CvPreview from '@/components/CvPreview';
import Ticker from '@/components/Ticker';
import { TPL_LIST } from '@/lib/templates';
import { pending } from '@/lib/pending';
import type { Cv } from '@/lib/shared';

const STAT = ['Tailored', 'Applied', 'Interview', 'Offer'];

export default function Try() {
  const r = useRouter();
  const [info, setInfo] = useState<{ jd: string; resumeName: string } | null>(null);
  const [phase, setPhase] = useState<'reading' | 'tailoring' | 'done' | 'err'>('reading');
  const [res, setRes] = useState<{ cv: Cv; filename: string; fits: boolean } | null>(null);
  const [err, setErr] = useState<{ m: string; code?: string } | null>(null);
  const [tpl, setTpl] = useState('modern');
  const [drawer, setDrawer] = useState(false);
  const started = useRef(false);

  async function build() {
    setErr(null); setPhase('tailoring');
    try {
      const x = await fetch('/api/guest/build', { method: 'POST' });
      const j = await x.json().catch(() => ({}));
      if (x.ok) { setRes({ cv: j.cv, filename: j.filename, fits: j.fits }); setPhase('done'); }
      else if (j.code === 'none') r.replace('/');
      else { setErr({ m: j.error || 'Something went wrong.', code: j.code }); setPhase('err'); }
    } catch { setErr({ m: 'Network problem. Try again.' }); setPhase('err'); }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      if (pending.jd) {
        const p = { jd: pending.jd, file: pending.file, text: pending.text };
        pending.jd = ''; pending.file = null; pending.text = '';
        setInfo({ jd: p.jd.slice(0, 400), resumeName: p.file ? p.file.name : 'Pasted resume' });
        const fd = new FormData();
        fd.set('jd', p.jd);
        if (p.file) fd.set('file', p.file); else fd.set('text', p.text);
        try {
          const x = await fetch('/api/guest/start', { method: 'POST', body: fd });
          const j = await x.json().catch(() => ({}));
          if (!x.ok) { setErr({ m: j.error || 'Something went wrong.', code: j.code }); setPhase('err'); return; }
        } catch { setErr({ m: 'Network problem. Try again.' }); setPhase('err'); return; }
        return build();
      }
      try {
        const j = await (await fetch('/api/guest')).json();
        if (j.status === 'none') return r.replace('/');
        setInfo({ jd: j.jd, resumeName: j.resumeName });
        if (j.status === 'ready') { setRes({ cv: j.cv, filename: j.filename, fits: j.fits }); setPhase('done'); }
        else build();
      } catch { setErr({ m: 'Network problem. Refresh the page.' }); setPhase('err'); }
    })();
  }, []); // eslint-disable-line

  return (
    <div className="shell">
      <div className={'drawer-bg' + (drawer ? ' open' : '')} onClick={() => setDrawer(false)} />
      <aside className={'side' + (drawer ? ' open' : '')}>
        <div className="top">
          <Link href="/" className="logo" style={{ padding: '0 6px' }}><i /> Resume Tailor</Link>
          <Link href="/" className="newc"><span className="pl"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></span> New CV</Link>
        </div>
        <div className="scroll">
          <div className="pcard">
            <div className="t">{phase === 'done' ? '1' : '0'} of 100 tailored this cycle</div>
            <div className="meter"><i style={{ width: phase === 'done' ? '1%' : '0%' }} /></div>
            <div className="s">Next badge: First CV tailored</div>
            <div className="s">Streak: 0 days. Sign in to track yours.</div>
          </div>
          <div className="stat4">{STAT.map((s, i) => <div key={s}><b>{i === 0 && phase === 'done' ? 1 : 0}</b><span>{s}</span></div>)}</div>
          <h4>Recents</h4>
          {phase === 'done' && info ? (
            <div className="rec"><span className="tt">{info.resumeName}</span><div className="gnote" style={{ margin: 0 }}>Free CV. Sign in to keep it.</div></div>
          ) : <div style={{ fontSize: 14, color: 'var(--mut)', padding: '0 8px' }}>Your CVs will show up here.</div>}
        </div>
        <div className="bot">
          <div className="gnote" style={{ margin: '0 0 10px' }}>Sign in to download, edit and tailor up to 100 CVs a month.</div>
          <div className="links">
            <Link className="btn sm" href="/login?from=cv">Sign in</Link>
            <Link className="btn pri sm" href="/login?from=cv">Get started</Link>
          </div>
        </div>
      </aside>

      <section className="main">
        <div className="bar">
          <button className="btn sm mbtn" aria-label="Menu" onClick={() => setDrawer(true)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
          <div className="mot" />
          <div className="trybtns">
            <Link className="btn sm" href="/login?from=cv">Sign in</Link>
            <Link className="btn pri sm" href="/login?from=cv">Get started</Link>
          </div>
        </div>
        <div className="chat">
          <div className="col">
            {info && (
              <div className="msg user"><div className="bub">
                <div style={{ whiteSpace: 'pre-wrap' }}>{info.jd}{info.jd.length >= 400 ? '...' : ''}</div>
                <div className="pill" style={{ marginTop: 8 }}>{info.resumeName}</div>
              </div></div>
            )}
            <div className="msg bot"><div className="bub">
              {(phase === 'reading' || phase === 'tailoring') && <p style={{ margin: 0 }}>{phase === 'reading' ? 'Reading your resume' : 'Tailoring your CV. This takes about a minute'} <span className="dots"><span /><span /><span /></span></p>}
              {phase === 'err' && err && (
                <div>
                  <div className="err">{err.m}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                    {err.code === 'used' ? <Link className="btn pri" href="/login?from=cv">Sign in to continue</Link> : <Link className="btn pri" href="/">Back to home</Link>}
                    {!err.code && info && phase === 'err' && <button className="btn" onClick={build}>Try again</button>}
                  </div>
                </div>
              )}
              {phase === 'done' && res && (
                <div>
                  <p style={{ margin: '0 0 10px' }}>Here is your tailored CV. Your first one is free.</p>
                  <div className="chips" style={{ marginBottom: 10 }}>
                    {TPL_LIST.map((t) => (
                      <button key={t.id} type="button" className={'tplb' + (tpl === t.id ? ' on' : '')} onClick={() => setTpl(t.id)}><i style={{ background: t.swatch }} />{t.label}</button>
                    ))}
                  </div>
                  <div className="fadewrap nosel">
                    <div className="fadecv"><CvPreview cv={res.cv} tplId={tpl} /></div>
                    <div className="fadeblur"><CvPreview cv={res.cv} tplId={tpl} /></div>
                    <div className="fadewhite" />
                  </div>
                  <div className="unlock">
                    <Ticker />
                    <h2>Unlock your full CV</h2>
                    <p className="sub2">{'₹'}499 a month. 70 to 100 tailored CVs, GST included. One simple price.</p>
                    <ul>
                      <li>See and download the full CV in Word and PDF</li>
                      <li>Edit any line in the preview, all 4 styles</li>
                      <li>Tailor up to 100 more jobs every month</li>
                    </ul>
                    <Link className="btn pri" style={{ width: '100%' }} href="/login?from=cv">Unlock for {'₹'}499</Link>
                    <div className="gnote" style={{ textAlign: 'center' }}>Already a member? <Link href="/login?from=cv" style={{ textDecoration: 'underline' }}>Sign in</Link></div>
                  </div>
                </div>
              )}
            </div></div>
          </div>
        </div>
      </section>
    </div>
  );
}
