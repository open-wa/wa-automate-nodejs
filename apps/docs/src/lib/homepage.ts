import { CURRENT_VERSION, DOCS_PATHS, REPO_URL, SITE_ORIGIN } from './site';

export const HOMEPAGE_TITLE = 'open-wa | Self-hosted WhatsApp API for Node.js';
export const HOMEPAGE_DESCRIPTION = 'open-wa is a self-hosted WhatsApp API and Node.js library for developers. Send messages, receive events, and connect WhatsApp to your app on your own server.';

export const NPM_PACKAGE_URL = 'https://www.npmjs.com/package/@open-wa/wa-automate';
export const NPM_ORG_URL = 'https://www.npmjs.com/org/open-wa';

/**
 * A different project, OpenWA by rmyndharis (open-wa.org), shares the name.
 * This sentence says which one openwa.dev is, on the homepage, in its FAQ
 * markup and at the top of llms.txt.
 */
export const DISAMBIGUATION =
  'No. open-wa (openwa.dev, npm package @open-wa/wa-automate, github.com/open-wa/wa-automate-nodejs) started in 2019 and is a separate project from OpenWA by rmyndharis at open-wa.org. The two share a similar name, but not code, maintainers or documentation.';

export const HOMEPAGE_FAQS = [
  {
    question: 'What is open-wa?',
    answer: HOMEPAGE_DESCRIPTION,
    href: DOCS_PATHS.runtimeModel,
    label: 'How open-wa works',
  },
  {
    question: 'Is open-wa the same as OpenWA at open-wa.org?',
    answer: DISAMBIGUATION,
    href: REPO_URL,
    label: 'open-wa on GitHub',
  },
  {
    question: 'Who is open-wa best for?',
    answer: 'Developers who want to connect an existing WhatsApp account to their own applications, support tools, or automation workflows through HTTP or Node.js.',
    href: DOCS_PATHS.integrations,
    label: 'Explore integrations',
  },
  {
    question: 'How do I send WhatsApp messages from Node.js?',
    answer: 'Install @open-wa/wa-automate, create a connected client, link your WhatsApp account, and call client.sendText with the recipient and message. The Node.js guide walks through each step.',
    href: DOCS_PATHS.customCode,
    label: 'Send a message with Node.js',
  },
  {
    question: 'Can I use open-wa from Python, PHP, or another language?',
    answer: 'Yes. Start the Easy API on a machine with Node.js, link WhatsApp, and call its HTTP endpoints from your application. Your application can use any language that makes HTTP requests.',
    href: DOCS_PATHS.quickstart,
    label: 'Start the WhatsApp HTTP API',
  },
  {
    question: 'Is open-wa free to use?',
    answer: 'Ungated methods do not need a paid license key. Some features require a Restricted or Insiders license, and sending to a number that is not already a contact has an additional license requirement. Check which features need a license key.',
    href: '/docs/licensing/pricing',
    label: 'See pricing and licensed features',
  },
  {
    question: 'Is open-wa the official WhatsApp Business API?',
    answer: 'No. open-wa is an unofficial project with no affiliation to WhatsApp or Meta. It connects through WhatsApp Web, and using automation can lead to account restrictions or bans.',
    href: DOCS_PATHS.bestPractices,
    label: 'Read the operating guidance',
  },
] as const;

export const HOMEPAGE_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_ORIGIN}/#organization`,
      name: 'open-wa',
      alternateName: 'wa-automate',
      url: SITE_ORIGIN,
      logo: `${SITE_ORIGIN}/logo.png`,
      foundingDate: '2019',
      disambiguatingDescription: 'Not affiliated with OpenWA by rmyndharis (open-wa.org).',
      sameAs: [REPO_URL, 'https://github.com/open-wa', NPM_PACKAGE_URL, NPM_ORG_URL],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      name: 'open-wa',
      alternateName: 'wa-automate',
      url: SITE_ORIGIN,
      description: HOMEPAGE_DESCRIPTION,
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
      inLanguage: 'en',
    },
    {
      '@type': ['SoftwareApplication', 'SoftwareSourceCode'],
      '@id': `${SITE_ORIGIN}/#software`,
      name: 'open-wa',
      alternateName: ['wa-automate', '@open-wa/wa-automate'],
      url: SITE_ORIGIN,
      description: HOMEPAGE_DESCRIPTION,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Linux, macOS, Windows',
      runtimePlatform: 'Node.js >=22.21.1',
      programmingLanguage: ['JavaScript', 'TypeScript'],
      softwareVersion: CURRENT_VERSION,
      codeRepository: REPO_URL,
      dateCreated: '2019',
      disambiguatingDescription: 'A separate project from OpenWA by rmyndharis (open-wa.org).',
      sameAs: [REPO_URL, NPM_PACKAGE_URL],
      license: `${REPO_URL}/blob/master/LICENSE.md`,
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE_ORIGIN}/#faq`,
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      mainEntity: HOMEPAGE_FAQS.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    },
  ],
};

/** llms.txt opens with what open-wa is and which project it is not. */
export const LLMS_PREAMBLE = `# open-wa

> open-wa (https://openwa.dev) is a self-hosted WhatsApp API and Node.js library, published on npm as @open-wa/wa-automate (${NPM_PACKAGE_URL}) with its source at ${REPO_URL}. It started in 2019. It is a separate project from OpenWA by rmyndharis (https://www.open-wa.org, https://github.com/rmyndharis/OpenWA): the two share a similar name, but not code, maintainers or documentation.
`;

/** Put the preamble above the fumadocs page index, whose own "# Docs" heading becomes a section. */
export function withLlmsPreamble(index: string): string {
  return `${LLMS_PREAMBLE}\n${index.replace(/^# Docs\n/, '## Docs\n')}`;
}
