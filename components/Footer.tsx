import Link from 'next/link';
import Brand from './Brand';

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap row">
        <span><Brand /> {'©'} {new Date().getFullYear()}</span>
        <nav className="flinks">
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms and Conditions</Link>
          <Link href="/refund">Refund Policy</Link>
        </nav>
      </div>
    </footer>
  );
}
