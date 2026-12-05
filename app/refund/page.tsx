import LegalShell from '@/components/LegalShell';
import Link from 'next/link';

export const metadata = { title: 'Refund Policy | TalentBuddy AI' };

export default function Refund() {
  return (
    <LegalShell title="Refund Policy" updated="5 December 2026">
      <div className="callout"><b>All payments are final. We do not offer refunds.</b></div>
      <p>TalentBuddy is a digital service. Once you pay for a plan, your access starts immediately and the tailored CVs are produced on demand, so we cannot take them back or refund the plan fee.</p>
      <h2>What this means</h2>
      <ul>
        <li>No refund for a plan once payment is complete, including unused tailors in the 30-day cycle.</li>
        <li>No refund because a job application did not lead to an interview or an offer. We help you present your own experience well; we cannot promise a hiring outcome.</li>
        <li>Your access continues until the end of the paid 30-day cycle.</li>
      </ul>
      <h2>The one exception</h2>
      <p>If you were charged twice for the same plan, or charged and did not get access because of a technical error, tell us and we will correct it. Contact us within 7 days using the details on the <Link href="/contact">Contact</Link> page and include your payment reference.</p>
      <p>Please try the free preview before you pay, so you know what you are buying.</p>
    </LegalShell>
  );
}
