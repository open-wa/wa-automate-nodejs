import { createFileRoute } from '@tanstack/react-router';
import { LegalPage, legalHead } from '@/components/legal-page';
import { COMPANY } from '@/lib/company';

const title = 'Privacy';

export const Route = createFileRoute('/privacy')({
  head: () => legalHead('/privacy', title, 'What openwa.dev, open-wa accounts and license checks collect, why, and who receives it.'),
  component: Privacy,
});

function Privacy() {
  return (
    <LegalPage title={title} intro="This covers openwa.dev, open-wa accounts on openwa.cloud, and the checks open-wa makes when it runs.">
      <h2>Who is responsible</h2>
      <p>{COMPANY.name}, company number {COMPANY.number}, {COMPANY.address}. Contact: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.</p>

      <h2>When you read openwa.dev</h2>
      <ul>
        <li>Cloudflare hosts the site. It handles your network address, browser details and the page you ask for.</li>
        <li>We don’t use advertising or analytics cookies.</li>
        <li>If you answer “Was this helpful?”, we keep your answer, the page, the docs version and the time.</li>
        <li>Anonymous setup metrics are off until you turn them on. We then count actions, such as copying a setup command, as daily totals. They don’t include files, chats or form data.</li>
        <li>The sound sticker and voice note tools work in your browser and don’t upload your files to us.</li>
      </ul>

      <h2>What we store in your browser</h2>
      <ul>
        <li>One cookie, kept for up to 7 days, that shows if you’re signed in to an open-wa account. It’s set only after you sign in.</li>
        <li>Your choices on the site, such as your setup metrics choice.</li>
        <li>In the API Explorer, the server address and API key you save. The key is kept for that tab only, unless you choose Remember.</li>
      </ul>

      <h2>When you choose a license</h2>
      <p>The form asks for a license, your GitHub username, your WhatsApp number and what you’ll use open-wa for. These details are passed to your open-wa account page in its web address. If you choose Insiders, they’re passed on to Gumroad with your email address when you continue.</p>

      <h2>When you have an account</h2>
      <ul>
        <li><strong>Sign-in:</strong> your name, your email address, and how you sign in. That can be a password, a passkey, Google, GitHub or Discord. While you’re signed in, we keep your network address and browser details.</li>
        <li><strong>Billing:</strong> your name, billing address, email address, licenses, invoices and payment status. Airwallex handles your card details, and we never see your card number.</li>
        <li><strong>Licenses:</strong> the WhatsApp numbers you license, and a record of changes to them.</li>
      </ul>

      <h2>When open-wa runs</h2>
      <ul>
        <li><strong>With a license key:</strong> open-wa sends us the key, the WhatsApp number it’s logged in as, the versions of open-wa and WhatsApp Web, and the browser and operating system. It doesn’t send your messages or contacts with this check.</li>
        <li><strong>With or without a key:</strong> open-wa downloads runtime updates from us, or from GitHub if our server can’t be reached. The request includes the open-wa and WhatsApp Web versions.</li>
        <li>We count license checks and their results, without the key or number.</li>
        <li>If you turn on the open-wa router, requests to your session pass through it on Cloudflare, including message content. The router doesn’t store messages, keys or tokens.</li>
      </ul>

      <h2>Who receives your details</h2>
      <ul>
        <li><strong>Cloudflare</strong> hosts the site, accounts and license checks, and sends our account and billing emails.</li>
        <li><strong>Airwallex</strong> takes payments for dashboard licenses.</li>
        <li><strong>Gumroad</strong> sells Insiders and some older licenses. We send it a Gumroad key to confirm the key is valid.</li>
        <li><strong>Google Cloud</strong> runs our older license checker, which still handles some keys.</li>
        <li><strong>Discord</strong> carries a private notice to us about a sale or license change. It can include your name, email address, workspace, the amount and the last digits of the number.</li>
        <li><strong>Google, GitHub or Discord</strong>, if you use one of them to sign in.</li>
      </ul>
      <p>We don’t sell your details. Some of these companies handle data outside the UK.</p>

      <h2>Why we use them</h2>
      <p>We use account, billing and license details to supply what you bought, and keep payment records because the law requires it. We use technical details to keep the service working and secure, which is our legitimate interest. Setup metrics need your consent, and you can turn them off at any time.</p>

      <h2>How long we keep them</h2>
      <p>We keep your account and licensed numbers until you ask us to delete them, and payment records for six years. Page feedback and setup metrics don’t identify you, so we keep them for as long as they’re useful.</p>

      <h2>Your rights</h2>
      <p>You can ask for a copy of your details, or ask us to correct or delete them. Email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. You can also complain to the UK’s <a href="https://ico.org.uk/make-a-complaint/">Information Commissioner’s Office</a>.</p>
      <p>Last changed on 1 January 2027.</p>
    </LegalPage>
  );
}
