import { LegalPage, Section, List } from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal/config";

export const metadata = { title: "Terms of Service | AnimusLab" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro={
        <>
          These terms apply to your use of the {LEGAL.brand} website, documentation and
          hosted services. By using them you agree to these terms. If you buy a paid
          service, the order form and agreement we sign with you also apply and take
          priority over these terms where they differ.
        </>
      }
    >
      <Section title="1. Who we are">
        <p>
          {LEGAL.brand} is operated by {LEGAL.operator} (“we”, “us”). Our contact details
          are on the <a className="underline" href="/contact">Contact</a> page.
        </p>
      </Section>

      <Section title="2. Open-source software">
        <p>
          The Anchor library is licensed under the Apache License 2.0 and is provided “as
          is”, without warranty. Nothing in these terms limits the rights that licence
          gives you.
        </p>
      </Section>

      <Section title="3. Not legal advice">
        <p>
          Anchor rules map to the provisions they relate to. A rule match is a technical
          finding, not a legal determination of compliance or violation. References to laws
          or standards describe how features are designed to support your own compliance
          work. They are not a promise that you comply with any law. Consult qualified
          counsel for legal conclusions.
        </p>
      </Section>

      <Section title="4. Coverage and limits of the software">
        <p>
          Runtime checks apply only to the functions and systems you connect to Anchor.
          Pattern-based checks can be bypassed by rephrasing, and no tool detects every
          problem. Use Anchor as one layer of a defence-in-depth approach.
        </p>
      </Section>

      <Section title="5. Accounts and access">
        <List
          items={[
            "Hub and admin access is by approval or invitation only. We may refuse or revoke access.",
            "You are responsible for keeping your credentials and authenticator secure and for activity under your account.",
            "Tell us promptly at the contact email if you suspect unauthorised access.",
            "Invitation links are private, single-use and expire. Do not share them.",
          ]}
        />
      </Section>

      <Section title="6. Paid services">
        <List
          items={[
            "Paid services are offered by quote. A quote is not a contract. A contract exists only when an order form is signed by both parties.",
            "Signing an order form does not by itself grant production access. Access is activated after payment (or agreed credit terms) is received and the service is provisioned.",
            "Prices are in US dollars unless the order form says otherwise and exclude taxes. Where a reverse-charge or export-of-services treatment applies, the customer accounts for tax in its own country.",
            <>Payment is by bank transfer or through {LEGAL.paymentProvider}, as stated on the invoice. We do not collect or store card numbers on this website.</>,
            <>Refunds and cancellations are covered in the <a className="underline" href="/refund">Refund &amp; Cancellation Policy</a>.</>,
          ]}
        />
      </Section>

      <Section title="7. Acceptable use">
        <p>You agree not to:</p>
        <List
          items={[
            "attack, probe or overload the website or any customer’s hub, or try to access data that is not yours;",
            "bypass licence, entitlement, signing or metering controls;",
            "resell the hosted service or use it to build a competing product;",
            "use the service for unlawful content or in breach of sanctions, export-control or anti-corruption law.",
          ]}
        />
        <p>
          Security researchers who act in good faith and report issues to us privately will
          not be pursued for doing so.
        </p>
      </Section>

      <Section title="8. Intellectual property">
        <p>
          We own the {LEGAL.brand} website, documentation, brand and hosted-service code,
          except for open-source components licensed under their own licences. You keep
          ownership of your own code, data and policy rules.
        </p>
      </Section>

      <Section title="9. Disclaimers and limits of liability">
        <p>
          The website and documentation are provided “as is” without warranties of any kind,
          to the extent the law allows. To the extent the law allows, we are not liable for
          indirect or consequential loss, or loss of profit, revenue or data, arising from use
          of the website, documentation or free software. For paid services, the liability
          terms in the signed agreement apply. Nothing here limits liability that cannot
          lawfully be limited.
        </p>
      </Section>

      <Section title="10. Third-party services">
        <p>
          The website may link to or rely on third parties (for example code hosting, email
          delivery and payment providers). We are not responsible for their content or terms.
        </p>
      </Section>

      <Section title="11. Changes and termination">
        <p>
          We may update these terms and will post the new date above. Continued use after a
          change means you accept it. We may suspend or end access for material breach of
          these terms, with notice where practicable. You can stop using the service at any
          time.
        </p>
      </Section>

      <Section title="12. Governing law">
        <p>
          These terms are governed by the laws of India, and the courts at{" "}
          {LEGAL.jurisdictionCity} have exclusive jurisdiction. If a signed order form
          chooses a different governing law or arbitration, that choice applies to that
          agreement.
        </p>
      </Section>

      <Section title="13. Contact">
        <p>
          Questions about these terms: {LEGAL.email}.
        </p>
      </Section>
    </LegalPage>
  );
}
