import { createFileRoute } from '@tanstack/react-router';
import { LegalPage, legalHead } from '@/components/legal-page';
import { COMPANY } from '@/lib/company';
import { DOCS_PATHS, REPO_URL } from '@/lib/site';

const title = 'Terms of sale';

export const Route = createFileRoute('/terms')({
  head: () => legalHead('/terms', title, 'The terms for an open-wa Restricted license bought in the openwa.cloud dashboard.'),
  component: Terms,
});

function Terms() {
  return (
    <LegalPage title={title} intro={<>These terms cover a Restricted license bought in the openwa.cloud dashboard. The open-wa software is free and has its own <a className="underline underline-offset-4" href={`${REPO_URL}/blob/master/LICENSE.md`}>software license</a>.</>}>
      <h2>Who you buy from</h2>
      <p>{COMPANY.name}, registered in England and Wales, company number {COMPANY.number}, {COMPANY.address}. {COMPANY.name} is not registered for VAT, so no VAT is charged. Contact: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.</p>

      <h2>Licenses bought on Gumroad</h2>
      <p>Insiders is sold on Gumroad. Gumroad also has Restricted and Premium licenses. If you bought there, Gumroad took your payment and you manage the subscription there. These terms don’t cover those purchases.</p>

      <h2>What you buy</h2>
      <p>A Restricted license unlocks the <a href={DOCS_PATHS.licensedFeatures}>licensed features</a> of open-wa for one WhatsApp number. You can move it to another number in your <a href="https://app.openwa.cloud/dashboard?view=licenses">open-wa account</a>. You run open-wa on your own server, and hosting isn’t included.</p>

      <h2>Price and payment</h2>
      <p>One license costs £10 a month. The price of each extra license falls as you buy more, and you see the total before you pay. See <a href={DOCS_PATHS.pricing}>pricing</a>.</p>
      <p>You pay for each month in advance. Your license starts when your payment is confirmed. Airwallex takes the payment and saves your payment method, so that we can collect renewals and licenses you add. We never see your card number.</p>

      <h2>Renewal</h2>
      <p>Your subscription renews every month until you cancel. We collect the payment a few hours before the month you’ve paid for ends.</p>

      <h2>Adding and removing licenses</h2>
      <ul>
        <li>If you add a license during the month, you pay for the time left until your next renewal.</li>
        <li>These charges are added to your next renewal while they total £20 or less. Above £20, we collect the full amount straight away.</li>
        <li>Removing a number doesn’t lower your bill. Lower the number of licenses in Billing. There’s no credit for unused time.</li>
        <li>A bulk discount has a minimum number of licenses. You keep that minimum for as long as you have the discount.</li>
      </ul>

      <h2>Canceling</h2>
      <p>You can cancel at any time in Billing. Your license keeps working until the end of the month you’ve paid for. If you added licenses and haven’t paid for them yet, that amount is still due.</p>
      <p>When a license ends, the licensed features stop. The free parts of open-wa keep working.</p>

      <h2>Refunds</h2>
      <p>See <a href="/refunds">refunds</a>.</p>

      <h2>WhatsApp accounts</h2>
      <p>open-wa is an independent project. WhatsApp controls access to your account and warns that unofficial software can lead to a temporary or permanent ban. A license doesn’t protect you from that.</p>

      <h2>What you may not do</h2>
      <p>Don’t use a license for anything illegal. The software license also limits how open-wa may be used. We may end a license that is used in breach of these rules.</p>

      <h2>Which law applies</h2>
      <p>The law of England and Wales. If you live elsewhere, you keep the consumer rights of your own country.</p>
      <p>Last changed on 1 January 2027.</p>
    </LegalPage>
  );
}
