import LegalShell from '@/components/LegalShell';

export const metadata = { title: 'Contact | TalentBuddy AI' };

export default function Contact() {
  return (
    <LegalShell title="Contact information">
      <p>Questions about your plan, a CV or your account? Reach us any time and we will get back to you.</p>
      <div className="cgrid">
        <div className="ccard"><h3>Phone</h3><p><a href="tel:+919980291663">+91 99802 91663</a></p></div>
        <div className="ccard"><h3>Email</h3><p><a href="mailto:info@talentbuddy.xyz">info@talentbuddy.xyz</a></p></div>
        <div className="ccard"><h3>Address</h3><p>4, Sengunthar St,<br />Orleanpet,<br />Puducherry 605005,<br />India</p></div>
      </div>
    </LegalShell>
  );
}
