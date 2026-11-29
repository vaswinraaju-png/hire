'use client';
import { useState } from 'react';
import Link from 'next/link';

const PHONE = '+917094956963';
export default function Nav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <div className="util">
        <div className="wrap in2">
          <span>Aswin Raaju</span>
          <span>
            <a href={`tel:${PHONE}`}>Call</a>
            <a href="https://wa.me/917094956963" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a href="mailto:v.aswinraaju@gmail.com">Email</a>
          </span>
        </div>
      </div>
      <header className="nav">
        <div className="wrap nin">
          <Link href="/" className="logo"><i /> Resume Tailor</Link>
          <nav className="links">
            <a className="t" href="#how">How it works</a>
            <a className="t" href="#templates">Templates</a>
            <a className="t" href="#pricing">Pricing</a>
            <a className="t" href="#faq">FAQ</a>
            <Link className="btn sm" href="/login">Sign in</Link>
            <Link className="btn sm pri" href="/login">Get started</Link>
          </nav>
          <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
        <div className={'menu' + (open ? ' open' : '')}>
          <a className="t" href="#how" onClick={close}>How it works</a>
          <a className="t" href="#templates" onClick={close}>Templates</a>
          <a className="t" href="#pricing" onClick={close}>Pricing</a>
          <a className="t" href="#faq" onClick={close}>FAQ</a>
          <Link className="btn pri" href="/login">Get started</Link>
          <Link className="btn" href="/login">Sign in</Link>
          <div style={{ fontSize: 14, color: 'var(--mut)', marginTop: 6 }}>Aswin Raaju</div>
          <a className="btn" href={`tel:${PHONE}`}>Call</a>
          <a className="btn" href="https://wa.me/917094956963" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a className="btn" href="mailto:v.aswinraaju@gmail.com">Email</a>
        </div>
      </header>
    </>
  );
}
