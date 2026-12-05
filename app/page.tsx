import Link from 'next/link';
import Nav from '@/components/Nav';
import Ticker from '@/components/Ticker';
import FunnelViz from '@/components/FunnelViz';
import Footer from '@/components/Footer';
import GuestChat from '@/components/GuestChat';
import { TPL_LIST } from '@/lib/templates';

const steps = [
  ['Upload your resume once', 'PDF, DOCX or pasted text. Add optional preferences like city, notice period and relocation.'],
  ['Paste the job description', 'Copy it straight from the job posting into the chat.'],
  ['Answer a few quick questions', 'Only about gaps that matter for that role. Then you see a short plan.'],
  ['Press BUILD, edit, download', 'Pick a style, tweak any line, then download Word or PDF.'],
];
const feats = [
  ['Matched to every JD', 'Skills, tagline and section order are reordered around the keywords the job asks for.'],
  ['Only your facts', 'Nothing invented. Anything the JD wants that you do not have is flagged as not claimed.'],
  ['Built for ATS', 'Single column, real text, no tables, no photos. Clean Calibri, easy to parse.'],
  ['Edit in the preview', 'Tap any line to change it. Move, add or delete bullets. Free and unlimited.'],
  ['Word and PDF', 'Unlimited downloads of every saved CV in the style you chose.'],
  ['Track your hunt', 'Mark each job as Tailored, Applied, Interview or Offer and keep your streak alive.'],
];
const faqs = [
  ['What counts as one tailored CV?', 'Each time you press BUILD for a job description. The questions and plan before it are free, and so are edits and downloads. You get 70 to 100 per monthly cycle, depending on usage.'],
  ['Are downloads limited?', 'No. Download any saved CV as Word or PDF as many times as you like.'],
  ['Will it make things up?', 'No. It only uses your resume, your preferences and your answers. If you lack something the job wants, it says so instead of adding it.'],
  ['Does it guarantee interviews?', 'No tool can. It gives you a sharper CV for each job so you apply with confidence. The rest is your hustle.'],
  ['What happens after 30 days?', 'Your tailors reset when you renew. Unused ones do not carry over.'],
];

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <section className="hero wrap">
          <Ticker />
          <h1>Your next job starts with a CV that fits it</h1>
          <p className="sub">Paste a job description. Get an ATS-friendly CV tailored to it in about a minute. Up to 100 applications a month, one simple price.</p>
          <div className="cta">
            <Link className="btn pri" href="/login">Start for {'₹'}499 a month</Link>
            <a className="btn" href="#how">See how it works</a>
          </div>
          <div className="gwrap"><GuestChat /></div>
        </section>

        <section className="sec wrap" id="funnel">
          <h2>How your job search works?</h2>
          <p className="lead">Most drop-offs happen before a human reads your CV. A tailored CV helps you clear the first filters and stay in the race.</p>
          <FunnelViz />
          <p className="fnote">Illustrative example for a well-matched, tailored applicant. Real results vary by role, market and experience, and are not a promise. Market averages: <a href="https://www.pin.com/blog/recruitment-funnel-benchmarks/" target="_blank" rel="noopener noreferrer">CareerPlug 2025</a> and <a href="https://candidate.fyi/post/recruiting-funnel-benchmarks" target="_blank" rel="noopener noreferrer">candidate.fyi 2026</a>.</p>
        </section>

        <section className="sec wrap" id="how">
          <h2>From job post to polished CV</h2>
          <p className="lead">Four steps. No design work. No copy-paste headaches.</p>
          <div className="grid">
            {steps.map((s, i) => (
              <div className="card" key={i}><div className="num">{i + 1}</div><h3>{s[0]}</h3><p>{s[1]}</p></div>
            ))}
          </div>
        </section>


        <section className="sec wrap" id="templates">
          <h2>Four styles. Switch in one tap.</h2>
          <p className="lead">All single column and ATS-safe. Change style after your CV is built, at no extra cost.</p>
          <div className="tcards">
            {TPL_LIST.map((t) => (
              <div className="tcard" key={t.id}>
                <div className="mini">
                  <b style={{ background: t.swatch, width: '55%', height: 12 }} />
                  <s style={{ width: '80%' }} /><s style={{ width: '65%' }} />
                  <b style={{ background: t.swatch, width: '28%', height: 5, marginTop: 10 }} />
                  <s style={{ width: '92%' }} /><s style={{ width: '88%' }} /><s style={{ width: '70%' }} />
                  <b style={{ background: t.swatch, width: '28%', height: 5, marginTop: 10 }} />
                  <s style={{ width: '90%' }} /><s style={{ width: '60%' }} />
                </div>
                <h3>{t.label}</h3><p>{t.blurb}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="sec wrap">
          <h2>Everything a serious job hunt needs</h2>
          <p className="lead">Tailor, edit, download and track, all in one chat.</p>
          <div className="grid">
            {feats.map((f, i) => (<div className="card" key={i}><h3>{f[0]}</h3><p>{f[1]}</p></div>))}
          </div>
        </section>

        <section className="sec wrap" id="pricing">
          <h2>One plan. One price.</h2>
          <p className="lead">About the cost of a movie night, for the thing that decides your next salary.</p>
          <div className="price">
            <div className="amt">{'₹'}499<small> / month</small></div>
            <div style={{ color: 'var(--mut)', fontSize: 14, marginTop: 6 }}>Inclusive of 18% GST</div>
            <ul>
              <li>70 to 100 tailored CVs every month</li>
              <li>4 styles, edit in the preview</li>
              <li>Unlimited Word and PDF downloads</li>
              <li>Save and track every application</li>
              <li>Works on phone and desktop</li>
            </ul>
            <Link className="btn pri" style={{ width: '100%' }} href="/login">Get started</Link>
          </div>
        </section>

        <section className="sec wrap" id="faq">
          <h2>Questions</h2>
          <div style={{ maxWidth: 740, margin: '28px auto 0' }}>
            {faqs.map((f, i) => (<details key={i}><summary>{f[0]}</summary><p>{f[1]}</p></details>))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
