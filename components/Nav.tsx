'use client';
import { useState } from 'react';
import Link from 'next/link';

const PHONE = '+917094956963';
export default function Nav() {
  const [open, setOpen] = useState(false);
  const links = (
    <>
      <a className="btn sm" href={`tel:${PHONE}`}>Call</a>
      <a className="btn sm" href="https://wa.me/917094956963" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a className="btn sm" href="mailto:v.aswinraaju@gmail.com">Email</a>
      <Link className="btn sm pri" href="/login">Sign in</Link>
    </>
  );
  return (
    <header className="nav">
      <div className="wrap in">
        <Link href="/" className="logo"><i /> Resume Tailor</Link>
        <div className="links">
          <span style={{ fontSize: 14, color: 'var(--mut)', marginRight: 6 }}>Aswin Raaju</span>
          {links}
        </div>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
      </div>
      <div className={'menu' + (open ? ' open' : '')}>
        <div style={{ fontWeight: 600 }}>Aswin Raaju</div>
        {links}
      </div>
    </header>
  );
}
