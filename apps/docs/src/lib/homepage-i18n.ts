import { DEFAULT_LOCALE, LOCALE_TAGS, localizePath, type Locale } from './i18n';
import { DOCS_PATHS, REPO_URL, SITE_ORIGIN } from './site';

/**
 * Translated homepages at /<lang>. Each one follows the English homepage's
 * structure, but leads with the Easy API command and then real jobs. The H1
 * implies the account rather than naming it; the search title and body can
 * name it.
 */
export type HomepageLocale = Exclude<Locale, 'en'>;

type Link = [label: string, href: string];

export type LocalHomeCopy = {
  /** `<title>`: the target query, then ` | open-wa`. */
  title: string;
  description: string;
  /** Three H1 lines; the last one is accented. */
  h1: [string, string, string];
  lead: string;
  requirements: [before: string, link: string, after: string];
  steps: [string, string, string];
  stepsLabel: string;
  commandLabel: [before: string, link: string];
  copy: { copy: string; copied: string; failed: string; code: string; command: string };
  primary: string;
  secondary: string;
  setup: [beforeCd: string, and: string, easyApi: string, dashboard: string, afterDashboard: string, quickstart: string, end: string];
  example: {
    language: string;
    http: [before: string, linking: string, and: string, checking: string, call: string, end: string];
    node: [before: string, client: string, call: string];
    instructions: [before: string, middle: string, link: string, end: string];
    recipient: string;
    message: string;
    illustration: string;
    footer: string;
  };
  shortcuts: { label: string; client: string; events: string; troubleshooting: string };
  jobsTitle: string;
  jobsLink: string;
  /** Title, description, link label per job, in the order of `HOMEPAGE_JOBS`. */
  jobs: Array<[string, string, string]>;
  guidesTitle: string;
  guidesLink: string;
  /** Title, description and links per group, in the order of `GUIDE_GROUPS`. */
  guides: Array<{ title: string; description: string; links: string[] }>;
  license: { title: string; text: string; link: string };
  faqTitle: string;
  faqLink: string;
  faqs: Array<{ question: string; answer: string; href: string; label: string }>;
  footer: { name: string; tagline: string; version: string; docs: string; community: string; licensing: string; label: string };
};

/** Jobs, in order: bookings, OTP, support bot, stickers, n8n, ChatGPT. */
export const HOMEPAGE_JOBS = [
  DOCS_PATHS.bookingConfirmation,
  DOCS_PATHS.sendOtp,
  DOCS_PATHS.supportBot,
  DOCS_PATHS.media,
  '/docs/guides/n8n-whatsapp',
  '/docs/guides/chatgpt-always-on',
] as const;

export const GUIDE_GROUPS = [
  [DOCS_PATHS.messages, DOCS_PATHS.media, DOCS_PATHS.referenceClient],
  [DOCS_PATHS.sessionEvents, DOCS_PATHS.webhooks, DOCS_PATHS.chatwoot, '/docs/guides/mcp'],
  [DOCS_PATHS.multiSession, DOCS_PATHS.configuration, DOCS_PATHS.errorHandling],
] as const;

const DISAMBIGUATION_LINK = REPO_URL;

export const LOCAL_HOMEPAGES: Partial<Record<HomepageLocale, LocalHomeCopy>> = {
  'pt-br': {
    title: 'API WhatsApp auto-hospedada para desenvolvedores | open-wa',
    description:
      'Use a API WhatsApp do open-wa no seu próprio servidor. Envie mensagens, receba webhooks e conecte sua conta ao seu sistema por HTTP ou Node.js. Comece com um comando.',
    h1: ['Conecte o seu número', 'ao seu código.', 'No seu servidor.'],
    lead:
      'O open-wa é uma API WhatsApp auto-hospedada e uma biblioteca para Node.js. Envie mensagens, receba eventos e conecte o WhatsApp ao seu sistema no seu próprio servidor.',
    requirements: ['Você precisa do ', 'Node.js 22.21.1 ou mais recente', ' e de um celular com WhatsApp.'],
    steps: ['Crie o projeto', 'Vincule o WhatsApp', 'Envie uma mensagem'],
    stepsLabel: 'Como começar',
    commandLabel: ['Crie o projeto no terminal com a Easy API, ou ', 'escolha a configuração visualmente'],
    copy: { copy: 'Copiar', copied: 'Copiado', failed: 'Selecione para copiar', code: 'Copiar código', command: 'Copiar comando' },
    primary: 'Envie sua primeira mensagem',
    secondary: 'Explore a API',
    setup: ['Depois rode ', ' e ', '. Na Easy API, ', 'abra o painel local', '. O ', 'guia rápido', ' mostra como vincular o WhatsApp e enviar uma mensagem.'],
    example: {
      language: 'Linguagem do exemplo',
      http: ['Depois de ', 'vincular sua conta', ' e ', 'confirmar que ela está pronta', ', chame ', ' em outro terminal.'],
      node: ['Primeiro ', 'crie um Client conectado', ' no seu app Node.js e depois chame '],
      instructions: ['Troque ', ' pelo ', 'número internacional seguido de @c.us', ' de um destinatário conhecido, sem o sinal de + e sem espaços. Troque também a mensagem pelo seu texto.'],
      recipient: '5511987654321@c.us',
      message: 'Seu pedido está pronto para retirada!',
      illustration: 'Exemplo de mensagem',
      footer: 'Siga o guia de configuração antes de enviar a primeira mensagem.',
    },
    shortcuts: { label: 'Atalhos da API', client: 'API do Client', events: 'Eventos', troubleshooting: 'Solução de problemas' },
    jobsTitle: 'O que você pode criar com a API',
    jobsLink: 'Todas as receitas',
    jobs: [
      ['Confirmar agendamentos', 'Envie a confirmação com botões, trate a resposta do cliente e mande um lembrete antes do horário.', 'Confirmar um agendamento'],
      ['Enviar códigos OTP', 'Envie códigos de uso único para clientes que pediram o código e confira se chegaram.', 'Enviar um OTP'],
      ['Bot de atendimento', 'Responda às perguntas frequentes automaticamente e passe a conversa para uma pessoa quando precisar.', 'Criar o bot'],
      ['Figurinhas e mídia', 'Envie imagens, áudios, documentos e figurinhas com som a partir do seu código.', 'Enviar mídia'],
      ['Automação com n8n', 'Importe um fluxo do n8n, receba mensagens por webhook da Easy API e responda a partir do fluxo.', 'Conectar ao n8n'],
      ['ChatGPT no seu número', 'Rode a Easy API em um computador sempre ligado e conecte o ChatGPT ao seu número.', 'Conectar o ChatGPT'],
    ],
    guidesTitle: 'Continue a partir da primeira mensagem',
    guidesLink: 'Toda a documentação',
    guides: [
      { title: 'Envie mensagens e arquivos', description: 'Envie uma atualização, compartilhe um documento ou responda quando chegar uma mensagem.', links: ['Enviar uma mensagem', 'Enviar imagens e arquivos', 'Métodos do Client'] },
      { title: 'Conecte suas ferramentas', description: 'Passe as mensagens recebidas para o seu sistema, conecte um helpdesk ou dê acesso a um cliente de IA pelo MCP.', links: ['Tratar eventos recebidos', 'Receber webhooks', 'Conectar o Chatwoot', 'Configurar o MCP'] },
      { title: 'Gerencie suas sessões', description: 'Use mais de uma conta, ajuste as configurações e resolva problemas de conexão.', links: ['Várias contas', 'Configurar o runtime', 'Resolver problemas de sessão'] },
    ],
    license: {
      title: 'Escolha uma licença para os recursos de que precisa',
      text: 'Veja quais recursos exigem acesso Restricted ou Insiders, com os requisitos de conta e as limitações atuais, antes de comprar.',
      link: 'Comparar recursos licenciados',
    },
    faqTitle: 'Perguntas sobre a API WhatsApp',
    faqLink: 'Preços e licenças',
    faqs: [
      {
        question: 'O que é o open-wa?',
        answer:
          'O open-wa é uma API WhatsApp auto-hospedada e uma biblioteca para Node.js, feita para desenvolvedores. Envie mensagens, receba eventos e conecte o WhatsApp ao seu sistema no seu próprio servidor.',
        href: DOCS_PATHS.runtimeModel,
        label: 'Como o open-wa funciona',
      },
      {
        question: 'O open-wa é o mesmo projeto que o OpenWA do open-wa.org?',
        answer:
          'Não. O open-wa (openwa.dev, pacote npm @open-wa/wa-automate, github.com/open-wa/wa-automate-nodejs) começou em 2019 e é um projeto separado do OpenWA de rmyndharis, em open-wa.org. Os dois têm nomes parecidos, mas não compartilham código, mantenedores nem documentação.',
        href: DISAMBIGUATION_LINK,
        label: 'O open-wa no GitHub',
      },
      {
        question: 'Para quem é o open-wa?',
        answer:
          'Para desenvolvedores que querem conectar uma conta de WhatsApp existente aos seus próprios sistemas, ferramentas de atendimento ou automações, por HTTP ou Node.js.',
        href: DOCS_PATHS.integrations,
        label: 'Ver integrações',
      },
      {
        question: 'Como envio mensagens de WhatsApp pelo Node.js?',
        answer:
          'Instale o @open-wa/wa-automate, crie um client conectado, vincule sua conta de WhatsApp e chame client.sendText com o destinatário e a mensagem. O guia de Node.js mostra cada etapa.',
        href: DOCS_PATHS.customCode,
        label: 'Enviar uma mensagem com Node.js',
      },
      {
        question: 'Posso usar o open-wa com PHP, Python ou outra linguagem?',
        answer:
          'Sim. Inicie a Easy API em uma máquina com Node.js, vincule o WhatsApp e chame os endpoints HTTP a partir do seu sistema. Qualquer linguagem que faça requisições HTTP funciona.',
        href: DOCS_PATHS.quickstart,
        label: 'Iniciar a API HTTP',
      },
      {
        question: 'O open-wa é gratuito?',
        answer:
          'Os métodos sem restrição não precisam de uma chave de licença paga. Alguns recursos exigem uma licença Restricted ou Insiders, e enviar para um número que ainda não é contato tem um requisito de licença adicional. Veja quais recursos precisam de uma chave.',
        href: '/docs/licensing/pricing',
        label: 'Ver preços e recursos licenciados',
      },
      {
        question: 'O open-wa é a API oficial do WhatsApp Business?',
        answer:
          'Não. O open-wa é um projeto não oficial, sem vínculo com o WhatsApp ou a Meta. Ele se conecta pelo WhatsApp Web, e automatizar uma conta pode levar a restrições ou ao banimento.',
        href: DOCS_PATHS.bestPractices,
        label: 'Ler as orientações de operação',
      },
    ],
    footer: {
      name: 'open-wa em openwa.dev',
      tagline: 'Automação de WhatsApp na sua própria infraestrutura.',
      version: 'Versão',
      docs: 'Documentação',
      community: 'Comunidade',
      licensing: 'Licenças',
      label: 'Rodapé',
    },
  },
};

export const HOMEPAGE_LOCALES = Object.keys(LOCAL_HOMEPAGES) as HomepageLocale[];

/** Each homepage's language, in its own language, for the footer links. */
export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: 'English',
  'pt-br': 'Português',
  id: 'Bahasa Indonesia',
  es: 'Español',
};

/** The other homepages, for the footer: English plus every translated one except `current`. */
export function otherHomepages(current: Locale): Array<{ locale: Locale; href: string; name: string }> {
  return ([DEFAULT_LOCALE, ...HOMEPAGE_LOCALES] as Locale[])
    .filter((locale) => locale !== current)
    .map((locale) => ({ locale, href: localizePath('/', locale), name: LANGUAGE_NAMES[locale] }));
}

export function hasLocalHomepage(locale: string): locale is HomepageLocale {
  return (HOMEPAGE_LOCALES as string[]).includes(locale);
}

/** hreflang alternates shared by / and every /<lang> homepage. */
export function homepageAlternates(): Array<{ hreflang: string; path: string }> {
  return [
    { hreflang: LOCALE_TAGS[DEFAULT_LOCALE], path: '/' },
    ...HOMEPAGE_LOCALES.map((locale) => ({ hreflang: LOCALE_TAGS[locale], path: localizePath('/', locale) })),
    { hreflang: 'x-default', path: '/' },
  ];
}

export function homepageAlternateLinks() {
  return homepageAlternates().map(({ hreflang, path }) => ({
    rel: 'alternate',
    hrefLang: hreflang,
    href: path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${path}`,
  }));
}

/** JSON-LD for a translated homepage: a WebPage in its language plus its FAQ. */
export function localHomepageSchema(locale: HomepageLocale) {
  const copy = LOCAL_HOMEPAGES[locale]!;
  const url = `${SITE_ORIGIN}${localizePath('/', locale)}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: copy.title,
        description: copy.description,
        inLanguage: LOCALE_TAGS[locale],
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        about: { '@id': `${SITE_ORIGIN}/#software` },
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: LOCALE_TAGS[locale],
        isPartOf: { '@id': `${url}#webpage` },
        mainEntity: copy.faqs.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  };
}
