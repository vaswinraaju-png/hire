'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { pending } from '@/lib/pending';

export default function GuestChat() {
  const r = useRouter();
  const [jd, setJd] = useState('');
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [showPaste, setShowPaste] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const fi = useRef<HTMLInputElement>(null);

  function send() {
    setErr('');
    if (jd.trim().length < 80) return setErr('Paste the full job description first.');
    if (!file && text.trim().length < 150) { setShowPaste(true); return setErr('Add your resume: attach a file or paste the text.'); }
    setBusy(true);
    pending.jd = jd; pending.file = file; pending.text = text;
    r.push('/try');
  }

  return (
    <div className="gchat">
      <textarea className="gta" value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste a job description to tailor your CV..." rows={4} aria-label="Job description" />
      {showPaste && <textarea className="gta sm" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your resume text here, or attach a file below" rows={4} aria-label="Resume text" />}
      <div className="grow">
        <input ref={fi} type="file" accept=".pdf,.docx,.txt" hidden onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button type="button" className="tag btn-t" onClick={() => fi.current?.click()}>{file ? file.name.slice(0, 26) : 'Attach resume'}</button>
        {!showPaste && !file && <button type="button" className="tag btn-t" onClick={() => setShowPaste(true)}>or paste text</button>}
        <button type="button" className="send" onClick={send} disabled={busy} aria-label="Tailor my CV">
          {busy ? <span className="spin" /> : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>}
        </button>
      </div>
      {err && <div className="err" style={{ marginTop: 8 }}>{err}</div>}
      {!err && <div className="gnote">Your first CV is free. No sign up needed.</div>}
    </div>
  );
}
