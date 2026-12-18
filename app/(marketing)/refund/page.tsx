import { LegalPage, Section, List } from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal/config";

export const metadata = { title: "Refund & Cancellation Policy | AnimusLab" };

export default function RefundPage() {
  return (
    <LegalPage
      title="Refund & Cancellation Policy"
      intro={
        <>
          {LEGAL.brand} sells digital software services to businesses. Nothing is shipped.
          This page explains when payments are refunded and how to cancel. For a signed
          order form, the agreement’s own terms apply first.
        </>
      }
    >
      <Section title="1. Free software and quotes">
        <p>
          The open-source Anchor library is free. Requesting a quote costs nothing and does
          not oblige you to buy.
        </p>
      </Section>

      <Section title="2. Subscriptions and hub access (signed order form)">
        <List
          items={[
            "Fees are prepaid for the term stated in the order form. Renewal is never automatic. A new order form is needed to renew.",
            "Prepaid fees are refundable only in the cases the agreement provides, such as an uncured material breach by us, a regulator-directed or legal-compliance termination, repeated failure of the agreed service levels, or an unresolved IP-infringement claim. In those cases the refund is pro-rated for the unused part of the term.",
            "Otherwise, prepaid subscription fees are non-refundable once the service has been activated.",
          ]}
        />
      </Section>

      <Section title="3. Professional services">
        <List
          items={[
            <>If you cancel in writing within {LEGAL.refundWindowDays} days of payment and before work has started, we refund the amount in full, less non-recoverable bank or payment-provider charges.</>,
            "Once work has started, you pay for work already done and we refund the unperformed portion.",
            "Delivered work is not refundable for a change of mind.",
          ]}
        />
      </Section>

      <Section title="4. Duplicate or mistaken payments">
        <p>
          If you were charged twice, or paid an amount that does not match the invoice,
          email us with the payment reference. We will refund the excess or correct the
          invoice.
        </p>
      </Section>

      <Section title="5. How to request a refund or cancel">
        <List
          items={[
            <>Email {LEGAL.email} from the address on your account, quoting the invoice or order number and the reason.</>,
            "We reply within 2 business days with a decision.",
            <>Approved refunds are sent to the original payment method within {LEGAL.refundProcessingDays} business days. Your bank or payment provider may take longer to show it.</>,
            "Refunds are made in the currency you paid. Bank and currency-conversion charges applied by third parties are not refunded unless the refund is due to our error.",
          ]}
        />
      </Section>

      <Section title="6. Disputes and chargebacks">
        <p>
          Please contact us before raising a dispute with your bank or payment provider. We
          resolve most issues within a few days.
        </p>
      </Section>
    </LegalPage>
  );
}
