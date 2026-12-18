import { LOCALE_TAGS, i18n, localizePath, type Locale } from './i18n';
import { ORGANIZATION_ENTITY, SOFTWARE_ENTITY } from './homepage';
import { DOCS_PATHS, REPO_URL, SITE_ORIGIN } from './site';

/**
 * /openwa: the history of the open-wa name, in every homepage language. The
 * figures are a snapshot from the git history, the npm registry and the
 * GitHub API, taken on CHECKED_DATE; update them together.
 */
export const OPENWA_PATH = '/openwa';
export const CHECKED_DATE = '2026-12-05';
export const NAMESAKE_URL = 'https://www.open-wa.org';
export const NAMESAKE_REPO_URL = 'https://github.com/rmyndharis/OpenWA';

/** Machine-readable dates for the timeline, in the order of `timeline`. */
export const TIMELINE_DATES = ['2019-08-15', '2019-08-24', '2020-04-08', '2020-08-22', '2021-05-26', '2026-09-28', '2026-12-02'] as const;

/** Links for the "today" cards, in the order of `today`. */
export const TODAY_LINKS = [DOCS_PATHS.easyApi, DOCS_PATHS.customCode, DOCS_PATHS.overview, 'https://openwa.cloud'] as const;

export type OpenWaHistoryCopy = {
  title: string;
  description: string;
  h1: string;
  lead: string;
  checked: string;
  historyTitle: string;
  /** Date label and text per entry, in the order of `TIMELINE_DATES`. */
  timeline: Array<[string, string]>;
  stats: string;
  todayTitle: string;
  /** Name, text and link label per card, in the order of `TODAY_LINKS`. */
  today: Array<[string, string, string]>;
  differTitle: string;
  differIntro: string;
  table: { caption: string; headers: [string, string]; rows: Array<[string, string, string]> };
  differOutro: string;
  links: { ours: string; theirs: string };
  faqTitle: string;
  faqs: Array<{ question: string; answer: string }>;
  cta: { primary: string; secondary: string };
};

const sourceRow = (label: string): [string, string, string] => [label, 'github.com/open-wa/wa-automate-nodejs', 'github.com/rmyndharis/OpenWA'];

export type HistoryLocale = Exclude<Locale, 'ar'>;
export const OPENWA_HISTORY: Record<HistoryLocale, OpenWaHistoryCopy> = {
  en: {
    title: 'OpenWA (open-wa): the original, since 2019 | open-wa',
    description:
      'open-wa, also written OpenWA, has been published on npm and GitHub since August 2019. See its release history and how it differs from the OpenWA gateway at open-wa.org.',
    h1: 'OpenWA and open-wa: one project since 2019',
    lead:
      'open-wa is a self-hosted messaging API and Node.js library, published on npm as @open-wa/wa-automate since August 2019. The name is written open-wa, and it’s also written OpenWA. Both names refer to the same project, and this page sets out its history.',
    checked: 'Dates come from the git history, the npm registry and the GitHub API, checked on 5 December 2026.',
    historyTitle: 'History',
    timeline: [
      ['15 August 2019', 'The GitHub repository open-wa/wa-automate-nodejs was created, and version 1.1.1 was published to npm the same day as sulla-hotfix. open-wa began as a fork of the sulla library, so the repository’s git history goes back to June 2019.'],
      ['24 August 2019', 'First commit from the open-wa maintainer.'],
      ['8 April 2020', 'The package moved to its current name, @open-wa/wa-automate, at version 1.8.42.'],
      ['August and October 2020', 'Version 2.0.0 on 22 August and version 3.0.0 on 18 October.'],
      ['26 May 2021', 'Version 4.0.0. The 4.x line ran until version 4.76.0 in February 2025.'],
      ['28 September 2026', 'Version 5.0.0, the current major version.'],
      ['2 December 2026', 'Version 5.15.1, the current release.'],
    ],
    stats:
      'As of 5 December 2026, GitHub lists 766 open-wa releases, and npm lists 668 versions of @open-wa/wa-automate plus 140 earlier versions published as sulla-hotfix. The repository has 3,686 stars and 723 forks.',
    todayTitle: 'What open-wa is today',
    today: [
      ['Easy API', 'An HTTP server that you create with one command, npm init @open-wa@latest my-bot. It links one account by QR code. Any language can then send messages over HTTP and receive events by webhook or Server-Sent Events.', 'Easy API quick start'],
      ['Node.js SDK', 'The @open-wa/wa-automate package, for Node.js apps that run the session themselves. Create a client, link the account and call methods such as client.sendText.', 'SDK quick start'],
      ['Documentation', 'openwa.dev documents both in English, Brazilian Portuguese, Indonesian and Spanish, with an API reference and llms.txt files for AI tools.', 'Read the docs'],
      ['openwa.cloud', 'The account site where you buy and manage licenses for the licensed features.', 'Open openwa.cloud'],
    ],
    differTitle: 'Not the same as OpenWA at open-wa.org',
    differIntro:
      'In February 2026, rmyndharis published a separate project named OpenWA at open-wa.org and github.com/rmyndharis/OpenWA. It’s a self-hosted REST gateway with its own code, maintainers and documentation. It isn’t a fork, a rename or a new version of open-wa, and open-wa isn’t affiliated with it.',
    table: {
      caption: 'open-wa and the OpenWA gateway compared',
      headers: ['open-wa (openwa.dev)', 'OpenWA gateway (open-wa.org)'],
      rows: [
        ['First published', '15 August 2019', '2 February 2026'],
        sourceRow('Source code'),
        ['Maintained by', 'The open-wa organization on GitHub', 'rmyndharis'],
        ['License', 'Hippocratic + Do Not Harm 1.1', 'MIT'],
      ],
    },
    differOutro:
      'If you’re looking for that gateway, go to open-wa.org. If you’re looking for @open-wa/wa-automate, the Easy API or these docs, you’re in the right place.',
    links: { ours: 'open-wa on GitHub', theirs: 'OpenWA gateway at open-wa.org' },
    faqTitle: 'Questions about the name',
    faqs: [
      {
        question: 'Is OpenWA the same as open-wa?',
        answer:
          'Yes, when it means the project on this site. open-wa is how the project writes its name, OpenWA is a common spelling, and both refer to @open-wa/wa-automate, published since August 2019. A separate gateway at open-wa.org also uses the name OpenWA. It started in 2026 and is a different project.',
      },
      {
        question: 'When did open-wa start?',
        answer: 'On 15 August 2019, when the GitHub repository was created and the first version was published to npm.',
      },
      {
        question: 'Is open-wa related to OpenWA at open-wa.org?',
        answer: 'No. The gateway at open-wa.org, by rmyndharis, started in February 2026. The two projects share no code or maintainers.',
      },
      {
        question: 'Which npm package is open-wa?',
        answer: '@open-wa/wa-automate. To start the Easy API, run npm init @open-wa@latest my-bot.',
      },
    ],
    cta: { primary: 'Send your first message', secondary: 'Read the docs' },
  },
  'pt-br': {
    title: 'OpenWA (open-wa): o original, desde 2019 | open-wa',
    description:
      'O open-wa, também escrito OpenWA, é publicado no npm e no GitHub desde agosto de 2019. Veja o histórico de versões e a diferença para o gateway OpenWA do open-wa.org.',
    h1: 'OpenWA e open-wa: o mesmo projeto desde 2019',
    lead:
      'O open-wa é uma API de mensagens auto-hospedada e uma biblioteca para Node.js, publicada no npm como @open-wa/wa-automate desde agosto de 2019. O nome se escreve open-wa, e também aparece como OpenWA. Os dois nomes se referem ao mesmo projeto, e esta página conta a história dele.',
    checked: 'Datas tiradas do histórico do git, do registro do npm e da API do GitHub, conferidas em 5 de dezembro de 2026.',
    historyTitle: 'Histórico',
    timeline: [
      ['15 de agosto de 2019', 'O repositório open-wa/wa-automate-nodejs foi criado no GitHub, e a versão 1.1.1 saiu no npm no mesmo dia, com o nome sulla-hotfix. O open-wa começou como um fork da biblioteca sulla, por isso o histórico do git do repositório começa em junho de 2019.'],
      ['24 de agosto de 2019', 'Primeiro commit do mantenedor do open-wa.'],
      ['8 de abril de 2020', 'O pacote passou a se chamar @open-wa/wa-automate, o nome atual, na versão 1.8.42.'],
      ['Agosto e outubro de 2020', 'Versão 2.0.0 em 22 de agosto e versão 3.0.0 em 18 de outubro.'],
      ['26 de maio de 2021', 'Versão 4.0.0. A linha 4.x seguiu até a versão 4.76.0, em fevereiro de 2025.'],
      ['28 de setembro de 2026', 'Versão 5.0.0, a versão principal atual.'],
      ['2 de dezembro de 2026', 'Versão 5.15.1, a versão mais recente.'],
    ],
    stats:
      'Em 5 de dezembro de 2026, o GitHub lista 766 releases do open-wa, e o npm lista 668 versões do @open-wa/wa-automate, além de 140 versões anteriores publicadas como sulla-hotfix. O repositório tem 3.686 estrelas e 723 forks.',
    todayTitle: 'O que é o open-wa hoje',
    today: [
      ['Easy API', 'Um servidor HTTP que você cria com um comando, npm init @open-wa@latest my-bot. Ele vincula uma conta pelo QR code. Depois, qualquer linguagem pode enviar mensagens por HTTP e receber eventos por webhook ou Server-Sent Events.', 'Guia rápido da Easy API'],
      ['SDK para Node.js', 'O pacote @open-wa/wa-automate, para apps Node.js que rodam a sessão por conta própria. Crie um client, vincule a conta e chame métodos como client.sendText.', 'Guia rápido do SDK'],
      ['Documentação', 'O openwa.dev documenta os dois em inglês, português do Brasil, indonésio e espanhol, com referência da API e arquivos llms.txt para ferramentas de IA.', 'Ler a documentação'],
      ['openwa.cloud', 'O site da conta, onde você compra e gerencia as licenças dos recursos licenciados.', 'Abrir o openwa.cloud'],
    ],
    differTitle: 'Não é o mesmo que o OpenWA do open-wa.org',
    differIntro:
      'Em fevereiro de 2026, rmyndharis publicou um projeto separado chamado OpenWA, em open-wa.org e github.com/rmyndharis/OpenWA. É um gateway REST auto-hospedado, com código, mantenedores e documentação próprios. Não é um fork, uma mudança de nome nem uma nova versão do open-wa, e o open-wa não tem vínculo com ele.',
    table: {
      caption: 'Comparação entre o open-wa e o gateway OpenWA',
      headers: ['open-wa (openwa.dev)', 'Gateway OpenWA (open-wa.org)'],
      rows: [
        ['Primeira publicação', '15 de agosto de 2019', '2 de fevereiro de 2026'],
        sourceRow('Código-fonte'),
        ['Mantido por', 'A organização open-wa no GitHub', 'rmyndharis'],
        ['Licença', 'Hippocratic + Do Not Harm 1.1', 'MIT'],
      ],
    },
    differOutro:
      'Se você procura esse gateway, acesse open-wa.org. Se procura o @open-wa/wa-automate, a Easy API ou esta documentação, você está no lugar certo.',
    links: { ours: 'O open-wa no GitHub', theirs: 'Gateway OpenWA em open-wa.org' },
    faqTitle: 'Perguntas sobre o nome',
    faqs: [
      {
        question: 'OpenWA é o mesmo que open-wa?',
        answer:
          'Sim, quando se refere ao projeto deste site. open-wa é a forma como o projeto escreve o nome, OpenWA é uma grafia comum, e as duas se referem ao @open-wa/wa-automate, publicado desde agosto de 2019. Um gateway separado em open-wa.org também usa o nome OpenWA. Ele começou em 2026 e é outro projeto.',
      },
      {
        question: 'Quando o open-wa começou?',
        answer: 'Em 15 de agosto de 2019, quando o repositório foi criado no GitHub e a primeira versão foi publicada no npm.',
      },
      {
        question: 'O open-wa tem relação com o OpenWA do open-wa.org?',
        answer: 'Não. O gateway em open-wa.org, de rmyndharis, começou em fevereiro de 2026. Os dois projetos não compartilham código nem mantenedores.',
      },
      {
        question: 'Qual é o pacote do open-wa no npm?',
        answer: '@open-wa/wa-automate. Para iniciar a Easy API, rode npm init @open-wa@latest my-bot.',
      },
    ],
    cta: { primary: 'Envie sua primeira mensagem', secondary: 'Ler a documentação' },
  },
  id: {
    title: 'OpenWA (open-wa): yang asli, sejak 2019 | open-wa',
    description:
      'open-wa, yang juga ditulis OpenWA, sudah dipublikasikan di npm dan GitHub sejak Agustus 2019. Lihat riwayat rilisnya dan bedanya dengan gateway OpenWA di open-wa.org.',
    h1: 'OpenWA dan open-wa: satu proyek sejak 2019',
    lead:
      'open-wa adalah API pesan self-hosted dan library Node.js, yang dipublikasikan di npm sebagai @open-wa/wa-automate sejak Agustus 2019. Namanya ditulis open-wa, dan juga sering ditulis OpenWA. Kedua nama itu merujuk ke proyek yang sama. Halaman ini menjelaskan riwayatnya.',
    checked: 'Tanggal diambil dari riwayat git, registry npm, dan API GitHub, dicek pada 5 Desember 2026.',
    historyTitle: 'Riwayat',
    timeline: [
      ['15 Agustus 2019', 'Repositori open-wa/wa-automate-nodejs dibuat di GitHub, dan versi 1.1.1 dipublikasikan ke npm pada hari yang sama dengan nama sulla-hotfix. open-wa dimulai sebagai fork dari library sulla, jadi riwayat git repositorinya dimulai sejak Juni 2019.'],
      ['24 Agustus 2019', 'Commit pertama dari maintainer open-wa.'],
      ['8 April 2020', 'Paketnya pindah ke nama yang dipakai sekarang, @open-wa/wa-automate, di versi 1.8.42.'],
      ['Agustus dan Oktober 2020', 'Versi 2.0.0 pada 22 Agustus dan versi 3.0.0 pada 18 Oktober.'],
      ['26 Mei 2021', 'Versi 4.0.0. Seri 4.x berjalan sampai versi 4.76.0 pada Februari 2025.'],
      ['28 September 2026', 'Versi 5.0.0, versi mayor saat ini.'],
      ['2 Desember 2026', 'Versi 5.15.1, rilis terbaru.'],
    ],
    stats:
      'Per 5 Desember 2026, GitHub mencatat 766 rilis open-wa, dan npm mencatat 668 versi @open-wa/wa-automate ditambah 140 versi sebelumnya dengan nama sulla-hotfix. Repositorinya punya 3.686 bintang dan 723 fork.',
    todayTitle: 'open-wa saat ini',
    today: [
      ['Easy API', 'Server HTTP yang Anda buat dengan satu perintah, npm init @open-wa@latest my-bot. Server ini menautkan satu akun lewat QR code. Setelah itu, bahasa apa pun bisa mengirim pesan lewat HTTP dan menerima event lewat webhook atau Server-Sent Events.', 'Panduan cepat Easy API'],
      ['SDK Node.js', 'Paket @open-wa/wa-automate, untuk aplikasi Node.js yang menjalankan sesinya sendiri. Buat client, tautkan akun, lalu panggil method seperti client.sendText.', 'Panduan cepat SDK'],
      ['Dokumentasi', 'openwa.dev mendokumentasikan keduanya dalam bahasa Inggris, Portugis Brasil, Indonesia, dan Spanyol, lengkap dengan referensi API dan file llms.txt untuk tools AI.', 'Baca dokumentasi'],
      ['openwa.cloud', 'Situs akun tempat Anda membeli dan mengelola lisensi untuk fitur berlisensi.', 'Buka openwa.cloud'],
    ],
    differTitle: 'Berbeda dengan OpenWA di open-wa.org',
    differIntro:
      'Pada Februari 2026, rmyndharis memublikasikan proyek terpisah bernama OpenWA di open-wa.org dan github.com/rmyndharis/OpenWA. Proyek itu adalah gateway REST self-hosted dengan kode, maintainer, dan dokumentasinya sendiri. Proyek itu bukan fork, bukan ganti nama, dan bukan versi baru dari open-wa, dan open-wa tidak berafiliasi dengannya.',
    table: {
      caption: 'Perbandingan open-wa dan gateway OpenWA',
      headers: ['open-wa (openwa.dev)', 'Gateway OpenWA (open-wa.org)'],
      rows: [
        ['Pertama dipublikasikan', '15 Agustus 2019', '2 Februari 2026'],
        sourceRow('Kode sumber'),
        ['Dikelola oleh', 'Organisasi open-wa di GitHub', 'rmyndharis'],
        ['Lisensi', 'Hippocratic + Do Not Harm 1.1', 'MIT'],
      ],
    },
    differOutro:
      'Jika Anda mencari gateway tersebut, buka open-wa.org. Jika Anda mencari @open-wa/wa-automate, Easy API, atau dokumentasi ini, Anda sudah berada di tempat yang tepat.',
    links: { ours: 'open-wa di GitHub', theirs: 'Gateway OpenWA di open-wa.org' },
    faqTitle: 'Pertanyaan tentang nama',
    faqs: [
      {
        question: 'Apakah OpenWA sama dengan open-wa?',
        answer:
          'Ya, jika yang dimaksud adalah proyek di situs ini. open-wa adalah cara proyek ini menulis namanya, OpenWA adalah penulisan yang umum, dan keduanya merujuk ke @open-wa/wa-automate yang dipublikasikan sejak Agustus 2019. Gateway terpisah di open-wa.org juga memakai nama OpenWA. Gateway itu dimulai pada 2026 dan merupakan proyek lain.',
      },
      {
        question: 'Kapan open-wa dimulai?',
        answer: 'Pada 15 Agustus 2019, saat repositorinya dibuat di GitHub dan versi pertamanya dipublikasikan ke npm.',
      },
      {
        question: 'Apakah open-wa berhubungan dengan OpenWA di open-wa.org?',
        answer: 'Tidak. Gateway di open-wa.org, buatan rmyndharis, dimulai pada Februari 2026. Kedua proyek tidak berbagi kode maupun maintainer.',
      },
      {
        question: 'Apa nama paket open-wa di npm?',
        answer: '@open-wa/wa-automate. Untuk memulai Easy API, jalankan npm init @open-wa@latest my-bot.',
      },
    ],
    cta: { primary: 'Kirim pesan pertama Anda', secondary: 'Baca dokumentasi' },
  },
  es: {
    title: 'OpenWA (open-wa): el original, desde 2019 | open-wa',
    description:
      'open-wa, también escrito OpenWA, se publica en npm y GitHub desde agosto de 2019. Consulta su historial de versiones y en qué se diferencia del gateway OpenWA de open-wa.org.',
    h1: 'OpenWA y open-wa: un mismo proyecto desde 2019',
    lead:
      'open-wa es una API de mensajería autoalojada y una biblioteca para Node.js, publicada en npm como @open-wa/wa-automate desde agosto de 2019. El nombre se escribe open-wa, y también se escribe OpenWA. Los dos nombres se refieren al mismo proyecto, y esta página resume su historia.',
    checked: 'Fechas tomadas del historial de git, el registro de npm y la API de GitHub, revisadas el 5 de diciembre de 2026.',
    historyTitle: 'Historia',
    timeline: [
      ['15 de agosto de 2019', 'Se creó el repositorio open-wa/wa-automate-nodejs en GitHub, y la versión 1.1.1 se publicó en npm ese mismo día con el nombre sulla-hotfix. open-wa empezó como un fork de la biblioteca sulla, por eso el historial de git del repositorio empieza en junio de 2019.'],
      ['24 de agosto de 2019', 'Primer commit del mantenedor de open-wa.'],
      ['8 de abril de 2020', 'El paquete pasó a su nombre actual, @open-wa/wa-automate, en la versión 1.8.42.'],
      ['Agosto y octubre de 2020', 'Versión 2.0.0 el 22 de agosto y versión 3.0.0 el 18 de octubre.'],
      ['26 de mayo de 2021', 'Versión 4.0.0. La serie 4.x siguió hasta la versión 4.76.0, en febrero de 2025.'],
      ['28 de septiembre de 2026', 'Versión 5.0.0, la versión principal actual.'],
      ['2 de diciembre de 2026', 'Versión 5.15.1, la versión más reciente.'],
    ],
    stats:
      'Al 5 de diciembre de 2026, GitHub registra 766 releases de open-wa, y npm registra 668 versiones de @open-wa/wa-automate, más 140 versiones anteriores publicadas como sulla-hotfix. El repositorio tiene 3686 estrellas y 723 forks.',
    todayTitle: 'Qué es open-wa hoy',
    today: [
      ['Easy API', 'Un servidor HTTP que creas con un comando, npm init @open-wa@latest my-bot. Vincula una cuenta con un código QR. Después, cualquier lenguaje puede enviar mensajes por HTTP y recibir eventos por webhook o Server-Sent Events.', 'Inicio rápido de la Easy API'],
      ['SDK para Node.js', 'El paquete @open-wa/wa-automate, para apps de Node.js que ejecutan la sesión por su cuenta. Crea un client, vincula la cuenta y llama a métodos como client.sendText.', 'Inicio rápido del SDK'],
      ['Documentación', 'openwa.dev documenta ambos en inglés, portugués de Brasil, indonesio y español, con referencia de la API y archivos llms.txt para herramientas de IA.', 'Leer la documentación'],
      ['openwa.cloud', 'El sitio de cuenta donde compras y gestionas las licencias de las funciones con licencia.', 'Abrir openwa.cloud'],
    ],
    differTitle: 'No es lo mismo que OpenWA de open-wa.org',
    differIntro:
      'En febrero de 2026, rmyndharis publicó un proyecto distinto llamado OpenWA, en open-wa.org y github.com/rmyndharis/OpenWA. Es un gateway REST autoalojado con su propio código, mantenedores y documentación. No es un fork, un cambio de nombre ni una nueva versión de open-wa, y open-wa no tiene relación con él.',
    table: {
      caption: 'Comparación entre open-wa y el gateway OpenWA',
      headers: ['open-wa (openwa.dev)', 'Gateway OpenWA (open-wa.org)'],
      rows: [
        ['Primera publicación', '15 de agosto de 2019', '2 de febrero de 2026'],
        sourceRow('Código fuente'),
        ['Mantenido por', 'La organización open-wa en GitHub', 'rmyndharis'],
        ['Licencia', 'Hippocratic + Do Not Harm 1.1', 'MIT'],
      ],
    },
    differOutro:
      'Si buscas ese gateway, visita open-wa.org. Si buscas @open-wa/wa-automate, la Easy API o esta documentación, estás en el lugar correcto.',
    links: { ours: 'open-wa en GitHub', theirs: 'Gateway OpenWA en open-wa.org' },
    faqTitle: 'Preguntas sobre el nombre',
    faqs: [
      {
        question: '¿OpenWA es lo mismo que open-wa?',
        answer:
          'Sí, cuando se refiere al proyecto de este sitio. open-wa es la forma en que el proyecto escribe su nombre, OpenWA es una grafía común, y las dos se refieren a @open-wa/wa-automate, publicado desde agosto de 2019. Un gateway distinto en open-wa.org también usa el nombre OpenWA. Empezó en 2026 y es otro proyecto.',
      },
      {
        question: '¿Cuándo empezó open-wa?',
        answer: 'El 15 de agosto de 2019, cuando se creó el repositorio en GitHub y se publicó la primera versión en npm.',
      },
      {
        question: '¿open-wa tiene relación con OpenWA de open-wa.org?',
        answer: 'No. El gateway de open-wa.org, de rmyndharis, empezó en febrero de 2026. Los dos proyectos no comparten código ni mantenedores.',
      },
      {
        question: '¿Cuál es el paquete de open-wa en npm?',
        answer: '@open-wa/wa-automate. Para iniciar la Easy API, ejecuta npm init @open-wa@latest my-bot.',
      },
    ],
    cta: { primary: 'Envía tu primer mensaje', secondary: 'Leer la documentación' },
  },
};

/** hreflang alternates shared by /openwa and its translations. */
export function openWaAlternates(): Array<{ hreflang: string; path: string }> {
  return [
    ...i18n.languages.filter((locale) => locale !== 'ar').map((locale) => ({ hreflang: LOCALE_TAGS[locale], path: localizePath(OPENWA_PATH, locale) })),
    { hreflang: 'x-default', path: OPENWA_PATH },
  ];
}

export function openWaAlternateLinks() {
  return openWaAlternates().map(({ hreflang, path }) => ({ rel: 'alternate', hrefLang: hreflang, href: `${SITE_ORIGIN}${path}` }));
}

/** AboutPage and FAQPage JSON-LD, with the shared project entities. */
export function openWaSchema(locale: HistoryLocale) {
  const copy = OPENWA_HISTORY[locale];
  const url = `${SITE_ORIGIN}${localizePath(OPENWA_PATH, locale)}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ORGANIZATION_ENTITY,
      SOFTWARE_ENTITY,
      {
        '@type': 'AboutPage',
        '@id': `${url}#webpage`,
        url,
        name: copy.title,
        headline: copy.h1,
        description: copy.description,
        inLanguage: LOCALE_TAGS[locale],
        dateModified: CHECKED_DATE,
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        about: { '@id': `${SITE_ORIGIN}/#software` },
        mainEntity: { '@id': `${SITE_ORIGIN}/#organization` },
        significantLink: [REPO_URL, NAMESAKE_URL],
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
