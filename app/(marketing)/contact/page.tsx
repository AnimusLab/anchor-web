import { LegalPage, Section } from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal/config";

export const metadata = { title: "Contact | AnimusLab" };

export default function ContactPage() {
  return (
    <LegalPage title="Contact Us">
      <Section title="Business details">
        <p>
          <strong>{LEGAL.operator}</strong>
          <br />
          {LEGAL.address}
        </p>
        <p>
          Email: <a className="underline" href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
          <br />
          Phone: {LEGAL.phone}
        </p>
      </Section>
      <Section title="Support and sales">
        <p>We reply to emails within 2 business days.</p>
      </Section>
      <Section title="Privacy and grievances">
        <p>
          Grievance officer: {LEGAL.grievanceOfficer},{" "}
          <a className="underline" href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.
        </p>
      </Section>
      <Section title="Security reports">
        <p>
          Report vulnerabilities privately to {LEGAL.email}. Please do not post details publicly
          until we have had a chance to fix them.
        </p>
      </Section>
    </LegalPage>
  );
}
