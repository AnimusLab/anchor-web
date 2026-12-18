import { LegalPage, Section, List } from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal/config";

export const metadata = { title: "Privacy Policy | AnimusLab" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={
        <>
          This policy explains what personal data {LEGAL.operator} collects through the
          {" "}{LEGAL.brand} website, quote requests and hosted hub, why, who we share it with,
          and what choices you have. We do not sell personal data.
        </>
      }
    >
      <Section title="1. The open-source library (anchor-audit)">
        <p>
          The library does not contact any server by default. Telemetry is opt-in (set{" "}
          <code>ANCHOR_TELEMETRY=on</code>). When enabled it sends only the fields documented
          at{" "}
          <a className="underline" href="https://github.com/AnimusLab/Anchor/blob/main/docs/telemetry.md">
            docs/telemetry.md
          </a>
          : event ID, tenant ID, project name, node key fingerprint, verdict, risk score, and
          violation metadata (rule ID, severity, file or function path). Source code and call
          payloads are not sent.
        </p>
      </Section>

      <Section title="2. What we collect">
        <List
          items={[
            <><strong>Quote and contact requests:</strong> company name, country, address and tax ID (if you give them), contact name, job title, email, phone, and the authorised signatory’s details.</>,
            <><strong>Hub accounts:</strong> name, work email, role and clearance level, authenticator (two-factor) setup data, login events and administrative audit logs.</>,
            <><strong>Onboarding invitations:</strong> the recipient’s email address and invitation status. Invitation tokens are stored only as one-way hashes.</>,
            <><strong>Website visits:</strong> technical data such as IP address, browser type and pages requested, kept in server logs by our hosting provider.</>,
            <><strong>Browser storage:</strong> a sign-in session cookie (<code>access_token</code>) for signed-in users and a theme preference (<code>anchor-theme</code>). We do not use advertising or analytics cookies.</>,
            <><strong>Payments:</strong> invoice and payment records such as amounts, dates and references. Card numbers are never collected by this website. Bank or provider details are handled by the payment provider.</>,
            <><strong>Emails:</strong> messages you send us and our replies.</>,
          ]}
        />
      </Section>

      <Section title="3. Why we use it">
        <List
          items={[
            "to answer quotes and enquiries and to prepare contracts and invoices;",
            "to create, secure and administer hub accounts and to prevent misuse;",
            "to send service messages, such as invitations and security notices;",
            "to keep accounting and tax records and to meet legal obligations;",
            "to protect and improve the service.",
          ]}
        />
        <p>
          Where you give us data directly, we process it with your consent or to carry out a
          request you made. Where the GDPR or UK GDPR applies, our bases are performance of a
          contract, legitimate interests (running and securing the service), legal obligation
          and, where needed, consent.
        </p>
      </Section>

      <Section title="4. Who we share it with">
        <p>We use these service providers (processors) to run the service:</p>
        <List
          items={[
            <>Hosting and delivery: {LEGAL.hostingProvider}.</>,
            "Database: Neon (PostgreSQL), with our website and account database hosted in Singapore.",
            "Email delivery: Resend.",
            <>Payments: {LEGAL.paymentProvider}.</>,
            "Source hosting and issue tracking: GitHub, for the open-source project.",
          ]}
        />
        <p>
          We may also disclose data where the law requires it or to protect rights and
          security. We do not sell personal data or share it for advertising.
        </p>
      </Section>

      <Section title="5. International transfers">
        <p>
          We are based in India and our providers may process data in other countries,
          including Singapore and the United States. Where required, we rely on appropriate
          safeguards such as contractual terms with those providers.
        </p>
      </Section>

      <Section title="6. How long we keep it">
        <List
          items={[
            "Quote and enquiry data: up to 3 years after the last contact, unless a contract follows.",
            "Hub account data: while the account is active and for up to 90 days afterwards.",
            "Server logs: up to 90 days.",
            "Invoices and payment records: for the period tax and accounting law requires.",
          ]}
        />
      </Section>

      <Section title="7. Security">
        <p>
          We use encrypted connections (HTTPS), hashed one-time tokens, two-factor
          authentication for hub administrators, and access limited to people who need it.
          No system is perfectly secure. If a breach affects your data, we will notify you
          and the authorities as the law requires.
        </p>
      </Section>

      <Section title="8. Your rights">
        <p>
          You can ask us to access, correct or delete your personal data, to withdraw consent
          you gave, and to nominate someone to exercise these rights for you. Under the GDPR
          or UK GDPR you may also object to or restrict processing and ask for portability.
          Email {LEGAL.email}. We aim to reply within 30 days. Some records, such as invoices,
          must be kept by law even after a deletion request.
        </p>
      </Section>

      <Section title="9. Children">
        <p>
          Our services are for businesses and are not directed to anyone under 18. We do not
          knowingly collect data from children.
        </p>
      </Section>

      <Section title="10. Grievance contact">
        <p>
          Grievance officer: {LEGAL.grievanceOfficer}, {LEGAL.email}. If we do not resolve a
          complaint, you may contact the Data Protection Board of India or, where the GDPR or
          UK GDPR applies, your local data protection authority.
        </p>
      </Section>

      <Section title="11. Changes">
        <p>
          We will post updates on this page with a new date, and tell account holders about
          material changes.
        </p>
      </Section>
    </LegalPage>
  );
}
