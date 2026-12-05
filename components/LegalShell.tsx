import Link from 'next/link';
import Brand from './Brand';
import Footer from './Footer';

export default function LegalShell({ title, updated, children }: { title: string; updated?: string; children: React.ReactNode }) {
  return (
    <>
      <header className="nav">
        <div className="wrap nin">
          <Link href="/" className="logo"><i /> <Brand /></Link>
          <div style={{ display: "flex", gap: 8 }}>
            <Link className="btn sm" href="/">Home</Link>
            <Link className="btn pri sm" href="/login">Sign in</Link>
          </div>
        </div>
      </header>
      <main className="wrap legal">
        <h1>{title}</h1>
        {updated && <p className="upd">Last updated: {updated}</p>}
        {children}
      </main>
      <Footer />
    </>
  );
}
