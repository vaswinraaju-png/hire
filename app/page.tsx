import Link from 'next/link';
import Nav from '@/components/Nav';
import Ticker from '@/components/Ticker';

const steps = [
  ['Upload your resume once', 'PDF, DOCX or pasted text. Add optional preferences like city, notice period and relocation.'],
  ['Paste the job description', 'Copy it straight from the job posting.'],
  ['Answer a few quick questions', 'We ask only about gaps that matter for that role, then show a short plan.'],
  ['Press Build, then download', 'A one-page .docx named Name_Role_Company, ready to send.'],
];
const feats = [
  ['Matched to every JD', 'Skills, tagline and section order are reordered to the keywords the job asks for.'],
  ['Only your facts', 'Nothing invented. Anything the JD wants that you do not have is listed as not claimed.'],
  ['Built for ATS', 'Single column, no tables, no photos, no graphics. Calibri 10pt, one page.'],
  ['Unlimited downloads', 'Re-download any saved CV any time as a Word file.'],
  ['Preview, save, track', 'See it before you download. Track each job as Tailored, Applied, Interview or Offer.'],
  ['Made for mobile', 'Tailor a CV from your phone on the bus, between calls, wherever.'],
];
const faqs = [
  ['What counts as one tailored CV?', 'Each time you press Build for a job description. The questions and plan steps before it are free. You get 70 per monthly cycle.'],
  ['Are downloads limited?', 'No. Download any saved CV as many times as you like.'],
  ['Will it make things up?', 'No. It only uses your resume, your preferences and your answers. If you lack something the job wants, it says so instead of adding it.'],
  ['Does it guarantee interviews?', 'No tool can. It gives you a sharper CV for each job so you apply with confidence. The rest is your hustle.'],
  ['What happens after 30 days?', 'Your 70 tailors reset when you renew. Unused ones do not carry over.'],
];

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <section className="hero wrap">
          <Ticker />
          <h1>A CV matched to every job you apply for</h1>
          <p className="sub">Paste the job description. Get a one-page, ATS-friendly CV tailored to it in about a minute. Seventy applications a month, one simple price.</p>
          <div className="cta">
            <Link className="btn pri" href="/login">Start for {'₹'}499 a month</Link>
            <a className="btn" href="#how">See how it works</a>
          </div>
        </section>

        <section className="sec wrap" id="how">
          <h2>From job post to polished CV</h2>
          <p className="lead">Four steps. No design work. No copy-paste headaches.</p>
          <div className="grid">
            {steps.map((s, i) => (
              <div className="card" key={i}><span className="num">{i + 1}</span><h3>{s[0]}</h3><p>{s[1]}</p></div>
            ))}
          </div>
        </section>

        <section className="sec wrap">
          <div className="band">
            <h3>Seventy doors. One month.</h3>
            <p>Every tailored CV is a door you knocked on with your best foot forward.</p>
            <div className="stats">
              <div><b>70</b>tailored applications</div>
              <div><b>{'₹'}7</b>per application</div>
              <div><b>10%</b>reply rate, as an example</div>
              <div><b>7</b>recruiter conversations at that rate</div>
            </div>
            <p style={{ marginTop: 14, fontSize: 13 }}>The 10% reply rate is an illustration, not a promise. Tailored CVs tend to get read, and every conversation starts with a read.</p>
          </div>
        </section>

        <section className="sec wrap">
          <h2>What you get</h2>
          <p className="lead">Everything a serious job hunt needs in one place.</p>
          <div className="grid">
            {feats.map((f, i) => (<div className="card" key={i}><h3>{f[0]}</h3><p>{f[1]}</p></div>))}
          </div>
        </section>

        <section className="sec wrap">
          <h2>Keep the momentum</h2>
          <p className="lead">Inside the app you get a progress meter, milestone badges, a daily streak and a pipeline from Tailored to Offer, because staying consistent is what lands the job.</p>
        </section>

        <section className="sec wrap" id="pricing">
          <h2>One plan. One price.</h2>
          <p className="lead">About the cost of a movie night, for the thing that decides your next salary.</p>
          <div className="price">
            <div className="amt">{'₹'}499<small> / month</small></div>
            <div style={{ color: 'var(--mut)', fontSize: 14 }}>Inclusive of 18% GST</div>
            <ul>
              <li>70 tailored CVs every month</li>
              <li>Preview, save and track every application</li>
              <li>Unlimited .docx downloads</li>
              <li>ATS-friendly one-page format</li>
              <li>Works on phone and desktop</li>
            </ul>
            <Link className="btn pri" style={{ width: '100%' }} href="/login">Get started</Link>
          </div>
        </section>

        <section className="sec wrap">
          <h2>Questions</h2>
          <div style={{ maxWidth: 720, margin: '20px auto 0' }}>
            {faqs.map((f, i) => (<details key={i}><summary>{f[0]}</summary><p>{f[1]}</p></details>))}
          </div>
        </section>
      </main>
      <footer className="foot">
        <div className="wrap row">
          <span>Resume Tailor. Support: Aswin Raaju, +917094956963, v.aswinraaju@gmail.com</span>
          <span>{'©'} {new Date().getFullYear()}</span>
        </div>
      </footer>
    </>
  );
}
