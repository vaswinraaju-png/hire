'use client';
import { useEffect, useState } from 'react';
import Brand from '@/components/Brand';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Checkout() {
  const r = useRouter();
  const [me, setMe] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    fetch('/api/me').then(async (x) => {
      if (!x.ok) return r.replace('/login');
      setMe(await x.json());
    });
  }, [r]);
  async function pay() {
    setBusy(true); setErr('');
    const res = await fetch('/api/pay/mock', { method: 'POST' });
    if (!res.ok) { setErr((await res.json().catch(() => ({}))).error || 'Payment failed.'); setBusy(false); return; }
    r.push('/app');
  }
  if (!me) return <div className="center">Loading...</div>;
  return (
    <div className="center">
      <div className="box">
        <Link href="/" className="logo" style={{ marginBottom: 14 }}><i /> <Brand /></Link>
        <h1>Complete your plan</h1>
        <p className="s">Hi {me.name}. One plan, everything included.</p>
        <div className="row2"><span>Monthly plan: 70 to 100 tailored CVs</span><b>{'₹'}422.88</b></div>
        <div className="row2"><span>GST (18%)</span><b>{'₹'}76.12</b></div>
        <div className="row2" style={{ fontSize: 18 }}><b>Total today</b><b>{'₹'}499.00</b></div>
        <ul style={{ paddingLeft: 18, color: 'var(--mut)', fontSize: 14 }}>
          <li>Unlimited .docx downloads</li>
          <li>Preview, save and track every application</li>
          <li>Renews every 30 days</li>
        </ul>
        {me.planActive ? (
          <Link className="btn pri" style={{ width: '100%' }} href="/app">Plan active. Continue</Link>
        ) : (
          <button className="btn pri" style={{ width: '100%' }} onClick={pay} disabled={busy}>{busy ? 'Processing...' : `Pay ₹499`}</button>
        )}
        {err && <div className="err">{err}</div>}
        {me.mock && <div className="note">Test mode: no real payment is taken. The live payment gateway will be connected soon.</div>}
      </div>
    </div>
  );
}
