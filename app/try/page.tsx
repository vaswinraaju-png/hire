'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import CvPreview from '@/components/CvPreview';
import Ticker from '@/components/Ticker';
import { TPL_LIST } from '@/lib/templates';
import type { Cv } from '@/lib/shared';

export default function Try() {
  const r = useRouter();
  const [info, setInfo] = useState<{ jd: string; resumeName: string } | null>(null);
  const [res, setRes] = useState<{ cv: Cv; filename: string; fits: boolean } | null>(null);
  const [err, setErr] = useState('');
  const [tpl, setTpl] = useState('modern');
  const started = useRef(false);

  async function build() {
    setErr('');
    const x = await fetch('/api/guest/build', { method: 'POST' });
    const j = await x.json().catch(() => ({}));
    if (x.ok) setRes({ cv: j.cv, filename: j.filename, fits: j.fits });
    else if (j.code === 'none') r.replace('/');
    else setErr(j.error || 'Something went wrong.');
  }
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    fetch('/api/guest').then((x) => x.json()).then((j) => {
      if (j.status === 'none') return r.replace('/');
      setInfo({ jd: j.jd, resumeName: j.resumeName });
      if (j.status === 'ready') setRes({ cv: j.cv, filename: j.filename, fits: j.fits });
      else build();
    }).catch(() => setErr('Network problem. Refresh the page.'));
  }, []); // eslint-disable-line

  return (
    <div className="tryp">
      <header className="trytop">
        <Link href="/" className="logo"><i /> Resume Tailor</Link>
        <div className="trybtns">
          <Link className="btn sm" href="/login?from=cv">Sign in</Link>
          <Link className="btn pri sm" href="/login?from=cv">Get started</Link>
        </div>
      </header>
      <main className="trymain">
        {info && (
          <div className="msg user"><div className="bub">
            <div style={{ whiteSpace: 'pre-wrap' }}>{info.jd}{info.jd.length >= 400 ? '...' : ''}</div>
            <div className="pill" style={{ marginTop: 8 }}>{info.resumeName}</div>
          </div></div>
        )}
        <div className="msg bot"><div className="bub">
          {!res && !err && <div className="gnote" style={{ margin: 0 }}><span className="spin dk" /> Tailoring your CV. This takes about a minute...</div>}
          {err && <div><div className="err">{err}</div><button className="btn" style={{ marginTop: 8 }} onClick={build}>Try again</button></div>}
          {res && (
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
                <div className="pillp"><Ticker /></div>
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
      </main>
    </div>
  );
}
