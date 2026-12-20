import { CURRENT_VERSION, DOCS_PATHS, REPO_URL, SITE_ORIGIN } from './site';

export const HOMEPAGE_TITLE = 'open-wa (OpenWA): self-hosted WhatsApp API for Node.js since 2019';
export const HOMEPAGE_DESCRIPTION = 'open-wa is a self-hosted WhatsApp API and Node.js library for developers. Send messages, receive events, and connect WhatsApp to your app on your own server.';

export const NPM_PACKAGE_URL = 'https://www.npmjs.com/package/@open-wa/wa-automate';
export const NPM_ORG_URL = 'https://www.npmjs.com/org/open-wa';

/**
 * A different project, OpenWA by rmyndharis (open-wa.org), shares the name.
 * This answer states which one came first, on the homepage and in its FAQ
 * markup. The translated homepages say the same in their own FAQ.
 */
export const DISAMBIGUATION =
  'No. open-wa, also written OpenWA, has been published since 2019: on npm as @open-wa/wa-automate and on GitHub at github.com/open-wa/wa-automate-nodejs. The similarly named gateway at open-wa.org, by rmyndharis, started in 2026. The two projects share no code or maintainers.';

export const HOMEPAGE_FAQS = [
  {
    question: 'What is open-wa?',
    answer: HOMEPAGE_DESCRIPTION,
    href: DOCS_PATHS.runtimeModel,
    label: 'How open-wa works',
  },
  {
    question: 'Is open-wa (OpenWA) the same as the OpenWA gateway at open-wa.org?',
    answer: DISAMBIGUATION,
    href: '/openwa',
    label: 'The open-wa name since 2019',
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

/** First release: the repository was created and version 1.1.1 went to npm on 15 August 2019. */
export const FOUNDING_DATE = '2019-08-15';

/** Names people and AI tools use for this project. "open-wa" stays the written form in prose. */
export const ALTERNATE_NAMES = ['OpenWA', 'wa-automate'] as const;

export const ENTITY_DISAMBIGUATION =
  'The original project published as open-wa (OpenWA) since 2019. Not affiliated with the OpenWA gateway by rmyndharis (open-wa.org), which started in 2026.';

/** The project as an organization. Every homepage, translated ones included, carries the same node. */
export const ORGANIZATION_ENTITY = {
  '@type': 'Organization',
  '@id': `${SITE_ORIGIN}/#organization`,
  name: 'open-wa',
  alternateName: [...ALTERNATE_NAMES],
  url: SITE_ORIGIN,
  logo: `${SITE_ORIGIN}/logo.png`,
  foundingDate: FOUNDING_DATE,
  disambiguatingDescription: ENTITY_DISAMBIGUATION,
  sameAs: [REPO_URL, 'https://github.com/open-wa', NPM_PACKAGE_URL, NPM_ORG_URL],
};

/** The software itself, shared by every homepage. */
export const SOFTWARE_ENTITY = {
  '@type': ['SoftwareApplication', 'SoftwareSourceCode'],
  '@id': `${SITE_ORIGIN}/#software`,
  name: 'open-wa',
  alternateName: [...ALTERNATE_NAMES, '@open-wa/wa-automate'],
  url: SITE_ORIGIN,
  description: HOMEPAGE_DESCRIPTION,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Linux, macOS, Windows',
  runtimePlatform: 'Node.js >=22.21.1',
  programmingLanguage: ['JavaScript', 'TypeScript'],
  softwareVersion: CURRENT_VERSION,
  codeRepository: REPO_URL,
  dateCreated: FOUNDING_DATE,
  disambiguatingDescription: ENTITY_DISAMBIGUATION,
  sameAs: [REPO_URL, NPM_PACKAGE_URL],
  license: `${REPO_URL}/blob/master/LICENSE.md`,
  publisher: { '@id': `${SITE_ORIGIN}/#organization` },
};

export const HOMEPAGE_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    ORGANIZATION_ENTITY,
    {
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      name: 'open-wa',
      alternateName: [...ALTERNATE_NAMES],
      url: SITE_ORIGIN,
      description: HOMEPAGE_DESCRIPTION,
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
      inLanguage: 'en',
    },
    SOFTWARE_ENTITY,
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

> open-wa (also written OpenWA) is the original project of that name, published since 2019. It is a self-hosted WhatsApp API and Node.js library at https://openwa.dev, on npm as @open-wa/wa-automate (${NPM_PACKAGE_URL}) with its source at ${REPO_URL}. The repository was created and the first version published to npm on 15 August 2019; the project's history is at ${SITE_ORIGIN}/openwa. It is a separate project from the OpenWA gateway by rmyndharis (https://www.open-wa.org, https://github.com/rmyndharis/OpenWA), which started in 2026. The two share no code or maintainers.
`;

/** Put the preamble above the fumadocs page index, whose own "# Docs" heading becomes a section. */
export function withLlmsPreamble(index: string): string {
  return `${LLMS_PREAMBLE}\n${LLMS_MORE}\n${index.replace(/^# Docs\n/, '## Docs\n')}`;
}

/** Where the translated indexes and the pricing summary live. */
const LLMS_MORE = `Docs in other languages: ${['id', 'pt-br', 'es', 'ar'].map((lang) => `${SITE_ORIGIN}/${lang}/llms.txt`).join(', ')}. Pricing as Markdown: ${SITE_ORIGIN}/pricing.md
`;
