import LegalShell from '@/components/LegalShell';
import Link from 'next/link';

export const metadata = { title: 'Terms and Conditions | TalentBuddy AI' };

export default function Terms() {
  return (
    <LegalShell title="Terms and Conditions" updated="5 December 2026">
      <p>These terms apply when you use TalentBuddy ("the service"). By using it you accept them.</p>
      <h2>The service</h2>
      <p>TalentBuddy tailors a CV to a job description, using only the information you provide. You can preview, edit and download the result. We may improve or change features over time.</p>
      <h2>Your plan</h2>
      <ul>
        <li>The plan is {'₹'}499 for a 30-day cycle, GST included.</li>
        <li>Each cycle includes a limited number of tailored CVs, typically 70 to 100, depending on usage. Limits reset when you renew; unused ones do not carry over.</li>
        <li>Downloads of your saved CVs are not limited.</li>
        <li>Payments are non-refundable. See the <Link href="/refund">Refund Policy</Link>.</li>
      </ul>
      <h2>Your content</h2>
      <p>You own your resume and the CVs created for you. You allow us to process them only to provide the service. You are responsible for making sure what you submit is true and that you have the right to use it.</p>
      <h2>Please check your CV</h2>
      <p>The service is built to use only the facts you give it, but you must read every CV before you send it. You are responsible for what you submit to employers.</p>
      <h2>No guarantee of results</h2>
      <p>We do not guarantee interviews, job offers or that any applicant tracking system will accept your CV. Hiring decisions are made by employers.</p>
      <h2>Fair use</h2>
      <ul>
        <li>Do not share your login, resell the service, or use it to submit false or misleading information.</li>
        <li>Do not try to break, overload or bypass the limits of the service.</li>
        <li>We may suspend access for misuse.</li>
      </ul>
      <h2>Liability</h2>
      <p>The service is provided as is. To the extent allowed by law, our total liability is limited to the amount you paid for the current cycle, and we are not liable for indirect losses such as missed job opportunities.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India. Disputes fall under the courts at Puducherry.</p>
      <h2>Contact</h2>
      <p>Questions about these terms: see the <Link href="/contact">Contact</Link> page.</p>
    </LegalShell>
  );
}
