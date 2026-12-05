import LegalShell from '@/components/LegalShell';
import Link from 'next/link';

export const metadata = { title: 'Privacy Policy | TalentBuddy AI' };

export default function Privacy() {
  return (
    <LegalShell title="Privacy Policy" updated="5 December 2026">
      <p>TalentBuddy ("we", "us") helps job seekers tailor their CV to a job description. This policy explains what we collect, why, and the choices you have. By using the service you agree to it.</p>
      <h2>What we collect</h2>
      <ul>
        <li>Account details: the name you sign in with.</li>
        <li>Your resume text and any preferences you give us (city, phone, email, LinkedIn, target roles, notice period).</li>
        <li>The job descriptions you paste and the CVs we generate for you.</li>
        <li>Basic usage and billing records, such as how many CVs you tailored and when you paid.</li>
        <li>Your IP address in hashed form, only to limit free trial use.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To create, store, edit and let you download your tailored CVs.</li>
        <li>To run your plan, limits and payments, and to prevent misuse.</li>
        <li>To fix problems and improve the service.</li>
      </ul>
      <p>We do not sell your personal data. We do not use your resume to build CVs for other users.</p>
      <h2>Who processes your data</h2>
      <p>To work, your resume and job description are sent to our technology providers: cloud hosting and database services, an AI service that writes the CV text, and a payment gateway when payments are switched on. They process data only to provide their service to us. We do not store card or UPI details; the payment gateway handles them.</p>
      <h2>How long we keep it</h2>
      <p>We keep your resume and CVs while your account is active so you can come back to them. You can ask us to delete your account and data at any time.</p>
      <h2>Security</h2>
      <p>Data is stored with access controls and encrypted connections. No online service is perfectly secure, so please avoid putting in anything you would not share with an employer.</p>
      <h2>Cookies</h2>
      <p>We use only essential cookies to keep you signed in and to hold your free preview.</p>
      <h2>Your rights</h2>
      <p>You can ask to access, correct or delete your data, or withdraw consent. Write to us from the <Link href="/contact">Contact</Link> page and we will respond within a reasonable time.</p>
      <h2>Changes</h2>
      <p>We may update this policy. The date above shows the latest version.</p>
    </LegalShell>
  );
}
