import { createFileRoute } from '@tanstack/react-router';
import { LegalPage, legalHead } from '@/components/legal-page';
import { COMPANY } from '@/lib/company';
import { REPO_URL } from '@/lib/site';

const title = 'Contact';

export const Route = createFileRoute('/contact')({
  head: () => legalHead('/contact', title, 'How to reach the company behind openwa.dev about licenses, payments, privacy or the software.'),
  component: Contact,
});

function Contact() {
  return (
    <LegalPage title={title} intro="Choose the place that fits your question.">
      <h2>Licenses, payments and privacy</h2>
      <p>Email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. For a license or payment, include the email address of your open-wa account. Don’t send your license key or card details.</p>

      <h2>Help with the software</h2>
      <p>Ask on <a href="https://discord.gg/dpan7EYE3t">Discord</a>, or report a bug on <a href={`${REPO_URL}/issues`}>GitHub</a>. Both are public, so hide your license key and WhatsApp number.</p>

      <h2>Licenses bought on Gumroad</h2>
      <p>Reply to your Gumroad receipt email.</p>

      <h2>Company details</h2>
      <p>{COMPANY.name}, registered in England and Wales, company number {COMPANY.number}.<br />Registered office: {COMPANY.address}.</p>
    </LegalPage>
  );
}
