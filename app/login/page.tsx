'use client';
import { useEffect, useState } from 'react';
import Brand from '@/components/Brand';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Login() {
  const r = useRouter();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [fromCv, setFromCv] = useState(false);
  useEffect(() => { setFromCv(new URLSearchParams(window.location.search).get('from') === 'cv'); }, []);
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr('');
    const res = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, code }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) { setErr(j.error || 'Could not sign in.'); setBusy(false); return; }
    r.push(j.planActive ? '/app' : '/checkout');
  }
  return (
    <div className="center">
      <form className="box" onSubmit={go}>
        <Link href="/" className="logo" style={{ marginBottom: 14 }}><i /> <Brand /></Link>
        <h1>Sign in</h1>
        <p className="s">{fromCv ? 'Your free CV is saved. Sign in to download it.' : 'Enter your name and access code.'}</p>
        <label className="f" htmlFor="n">Full name</label>
        <input id="n" className="in" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
        <label className="f" htmlFor="c">Access code</label>
        <input id="c" className="in" value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="characters" autoComplete="off" required />
        {err && <div className="err">{err}</div>}
        <button className="btn pri" style={{ width: '100%', marginTop: 18 }} disabled={busy}>{busy ? 'Signing in...' : 'Continue'}</button>
      </form>
    </div>
  );
}
