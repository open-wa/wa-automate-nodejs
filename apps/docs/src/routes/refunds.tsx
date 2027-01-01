import { createFileRoute } from '@tanstack/react-router';
import { LegalPage, legalHead } from '@/components/legal-page';
import { COMPANY } from '@/lib/company';

const title = 'Refunds';

export const Route = createFileRoute('/refunds')({
  head: () => legalHead('/refunds', title, 'How refunds and cancellation work for open-wa licenses.'),
  component: Refunds,
});

function Refunds() {
  return (
    <LegalPage title={title} intro="How refunds work depends on where you bought your license.">
      <h2>Bought in the openwa.cloud dashboard</h2>
      <p>You bought from {COMPANY.name}, and the <a href="https://idk.uno/refund/">{COMPANY.name} refund policy</a> applies. Payments are final by default.</p>
      <p>If something exceptional happened, such as a billing error or a duplicate payment, email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> within 14 days of the payment. Include the email address of your open-wa account. We’ll review your request.</p>

      <h2>Canceling</h2>
      <p>Canceling in Billing stops the next renewal. Your license keeps working until the end of the month you’ve paid for, and there’s no refund for part of a month. See the <a href="/terms">terms of sale</a>.</p>

      <h2>Bought on Gumroad</h2>
      <p>Gumroad took your payment. Reply to your Gumroad receipt email to ask about a refund. You can cancel from the link in that email.</p>

      <h2>Your legal rights</h2>
      <p>This doesn’t affect your legal rights. If the law gives you a cooling-off period or another right to a refund, that right comes first.</p>
    </LegalPage>
  );
}
