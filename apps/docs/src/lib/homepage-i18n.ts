import { DEFAULT_LOCALE, LOCALE_TAGS, localizePath, type Locale } from './i18n';
import { ORGANIZATION_ENTITY, SOFTWARE_ENTITY } from './homepage';
import { DOCS_PATHS, SITE_ORIGIN } from './site';

/**
 * Translated homepages at /<lang>. Each one follows the English homepage's
 * structure, but leads with the Easy API command and then real jobs. The H1
 * implies the account rather than naming it; the search title and body can
 * name it.
 */
export type HomepageLocale = Exclude<Locale, 'en'>;

type Link = [label: string, href: string];

export type LocalHomeCopy = {
  /** `<title>`: the target query, then ` | open-wa (OpenWA)`. */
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
  /** Jobs to show instead of `HOMEPAGE_JOBS`, for a language whose readers look for different ones. */
  jobHrefs?: readonly string[];
  /** Title, description, link label per job, in the order of `jobHrefs`, or else `HOMEPAGE_JOBS`. */
  jobs: Array<[string, string, string]>;
  guidesTitle: string;
  guidesLink: string;
  /** Title, description and links per group, in the order of `GUIDE_GROUPS`. */
  guides: Array<{ title: string; description: string; links: string[] }>;
  license: { title: string; text: string; link: string };
  faqTitle: string;
  faqLink: string;
  faqs: Array<{ question: string; answer: string; href: string; label: string }>;
  footer: { name: string; tagline: string; version: string; docs: string; community: string; licensing: string; history: string; label: string };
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

export const LOCAL_HOMEPAGES: Partial<Record<HomepageLocale, LocalHomeCopy>> = {
  'pt-br': {
    title: 'API WhatsApp grátis e não oficial, auto-hospedada | open-wa (OpenWA)',
    description:
      'open-wa é uma API WhatsApp grátis e não oficial que roda no seu próprio servidor desde 2019. Envie mensagens, receba webhooks e crie bots com HTTP ou Node.js. Comece com um comando.',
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
        question: 'O open-wa (OpenWA) é o mesmo projeto que o gateway OpenWA do open-wa.org?',
        answer:
          'Não. O open-wa, também escrito OpenWA, é publicado desde 2019: no npm como @open-wa/wa-automate e no GitHub em github.com/open-wa/wa-automate-nodejs. O gateway de nome parecido em open-wa.org, de rmyndharis, começou em 2026. Os dois projetos não compartilham código nem mantenedores.',
        href: '/openwa',
        label: 'A história do nome open-wa',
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
      history: 'OpenWA e open-wa',
      label: 'Rodapé',
    },
  },
  id: {
    title: 'WhatsApp Gateway & API WhatsApp gratis | open-wa (OpenWA)',
    description:
      'open-wa adalah WA gateway self-hosted dan API WhatsApp gratis untuk Node.js dan HTTP. Kirim pesan, terima webhook, dan hubungkan nomor Anda ke aplikasi di server sendiri.',
    h1: ['WA gateway self-hosted', 'untuk developer.', 'Di server sendiri.'],
    lead:
      'open-wa adalah WhatsApp gateway self-hosted dan library Node.js. Kirim notifikasi, kode OTP, dan pengingat, jalankan bot, dan terima pesan masuk lewat webhook, dari PHP, Laravel, Node.js, n8n, atau bahasa apa pun yang bisa mengirim request HTTP.',
    requirements: ['Anda membutuhkan ', 'Node.js 22.21.1 atau yang lebih baru', ' dan ponsel dengan WhatsApp.'],
    steps: ['Buat proyek', 'Tautkan WhatsApp', 'Kirim pesan'],
    stepsLabel: 'Cara memulai',
    commandLabel: ['Buat proyek Easy API di terminal, atau ', 'pilih setup secara visual'],
    copy: { copy: 'Salin', copied: 'Tersalin', failed: 'Pilih untuk menyalin', code: 'Salin kode', command: 'Salin perintah' },
    primary: 'Kirim pesan pertama Anda',
    secondary: 'Jelajahi API',
    setup: ['Lalu jalankan ', ' dan ', '. Untuk Easy API, ', 'buka dashboard lokal', '. ', 'Panduan memulai cepat', ' menunjukkan cara menautkan WhatsApp dan mengirim pesan.'],
    example: {
      language: 'Bahasa contoh',
      http: ['Setelah ', 'menautkan akun Anda', ' dan ', 'memastikan akun siap', ', panggil ', ' dari terminal kedua.'],
      node: ['Pertama ', 'buat Client yang terhubung', ' di aplikasi Node.js Anda, lalu panggil '],
      instructions: ['Ganti ', ' dengan ', 'nomor internasional diikuti @c.us', ' milik penerima yang Anda kenal, tanpa tanda + dan tanpa spasi. Ganti juga pesannya dengan teks Anda.'],
      recipient: '6281234567890@c.us',
      message: 'Pesanan Anda sudah siap diambil!',
      illustration: 'Contoh pesan',
      footer: 'Ikuti panduan setup sebelum mengirim pesan pertama.',
    },
    shortcuts: { label: 'Pintasan API', client: 'API Client', events: 'Event', troubleshooting: 'Pemecahan masalah' },
    jobsTitle: 'Yang bisa Anda buat dengan gateway ini',
    jobsLink: 'Semua resep',
    jobs: [
      ['Konfirmasi booking', 'Kirim konfirmasi dengan tombol, tangani balasan pelanggan, dan kirim pengingat sebelum jadwal.', 'Konfirmasi booking'],
      ['Kirim kode OTP', 'Kirim kode sekali pakai ke pelanggan yang memintanya dan pastikan kodenya sampai.', 'Kirim OTP'],
      ['Bot layanan pelanggan', 'Jawab pertanyaan umum secara otomatis dan serahkan percakapan ke petugas bila perlu.', 'Buat bot'],
      ['Stiker dan media', 'Kirim gambar, audio, dokumen, dan stiker bersuara dari kode Anda.', 'Kirim media'],
      ['Otomasi dengan n8n', 'Impor workflow n8n, terima pesan lewat webhook dari Easy API, dan balas dari workflow.', 'Hubungkan n8n'],
      ['ChatGPT di nomor Anda', 'Jalankan Easy API di komputer yang selalu menyala dan hubungkan ChatGPT ke nomor Anda.', 'Hubungkan ChatGPT'],
    ],
    guidesTitle: 'Lanjutkan dari pesan pertama',
    guidesLink: 'Semua dokumentasi',
    guides: [
      { title: 'Kirim pesan dan file', description: 'Kirim pembaruan, bagikan dokumen, atau balas saat pesan masuk.', links: ['Kirim pesan', 'Kirim gambar dan file', 'Method Client'] },
      { title: 'Hubungkan tools Anda', description: 'Teruskan pesan masuk ke aplikasi Anda, hubungkan helpdesk, atau beri akses ke klien AI lewat MCP.', links: ['Tangani event masuk', 'Terima webhook', 'Hubungkan Chatwoot', 'Siapkan MCP'] },
      { title: 'Kelola sesi Anda', description: 'Jalankan lebih dari satu akun, atur konfigurasi, dan atasi masalah koneksi.', links: ['Banyak akun', 'Konfigurasi runtime', 'Atasi masalah sesi'] },
    ],
    license: {
      title: 'Pilih lisensi untuk fitur yang Anda butuhkan',
      text: 'Lihat fitur mana yang membutuhkan akses Restricted atau Insiders, beserta syarat akun dan batasannya saat ini, sebelum membeli.',
      link: 'Bandingkan fitur berlisensi',
    },
    faqTitle: 'Pertanyaan tentang WhatsApp gateway',
    faqLink: 'Harga dan lisensi',
    faqs: [
      {
        question: 'Apa itu open-wa?',
        answer:
          'open-wa adalah WhatsApp gateway self-hosted dan library Node.js untuk developer. Kirim pesan, terima event, dan hubungkan WhatsApp ke aplikasi Anda di server sendiri.',
        href: DOCS_PATHS.runtimeModel,
        label: 'Cara kerja open-wa',
      },
      {
        question: 'Apakah open-wa (OpenWA) sama dengan gateway OpenWA di open-wa.org?',
        answer:
          'Tidak. open-wa, yang juga ditulis OpenWA, sudah dipublikasikan sejak 2019: di npm sebagai @open-wa/wa-automate dan di GitHub di github.com/open-wa/wa-automate-nodejs. Gateway dengan nama mirip di open-wa.org, buatan rmyndharis, dimulai pada 2026. Kedua proyek tidak berbagi kode maupun maintainer.',
        href: '/openwa',
        label: 'Riwayat nama open-wa',
      },
      {
        question: 'Apakah API WhatsApp open-wa gratis?',
        answer:
          'Method tanpa batasan tidak membutuhkan kunci lisensi berbayar. Beberapa fitur membutuhkan lisensi Restricted atau Insiders, dan mengirim ke nomor yang belum menjadi kontak memiliki syarat lisensi tambahan. Lihat fitur mana yang membutuhkan kunci.',
        href: '/docs/licensing/pricing',
        label: 'Lihat harga dan fitur berlisensi',
      },
      {
        question: 'Untuk siapa open-wa?',
        answer:
          'Untuk developer yang ingin menghubungkan akun WhatsApp yang sudah ada ke aplikasi, tools layanan pelanggan, atau otomasi mereka sendiri lewat HTTP atau Node.js.',
        href: DOCS_PATHS.integrations,
        label: 'Lihat integrasi',
      },
      {
        question: 'Bagaimana cara mengirim pesan WhatsApp dari Node.js?',
        answer:
          'Instal @open-wa/wa-automate, buat client yang terhubung, tautkan akun WhatsApp Anda, lalu panggil client.sendText dengan penerima dan pesannya. Panduan Node.js menjelaskan setiap langkahnya.',
        href: DOCS_PATHS.customCode,
        label: 'Kirim pesan dengan Node.js',
      },
      {
        question: 'Bisakah open-wa dipakai dari PHP, Python, atau bahasa lain?',
        answer:
          'Bisa. Jalankan Easy API di mesin yang memiliki Node.js, tautkan WhatsApp, lalu panggil endpoint HTTP-nya dari aplikasi Anda. Panduan PHP menunjukkan pengiriman pesan dengan cURL dan Guzzle, dan bahasa lain yang bisa mengirim request HTTP bekerja dengan cara yang sama.',
        href: '/docs/build/send-whatsapp-message-php',
        label: 'Kirim pesan dari PHP',
      },
      {
        question: 'Bagaimana cara mengirim OTP WhatsApp dari PHP atau Laravel?',
        answer:
          'Backend Anda membuat kode, menyimpan hash-nya dengan masa berlaku, lalu mengirimnya lewat endpoint sendText di Easy API. Resep OTP berisi contoh lengkap untuk PHP, Laravel, dan Node.js, termasuk batas percobaan dan kirim ulang.',
        href: DOCS_PATHS.sendOtp,
        label: 'Lihat resep OTP',
      },
      {
        question: 'Bisakah WA gateway ini dijalankan dengan Docker?',
        answer:
          'Bisa. Satu perintah docker run menjalankan Easy API di server Anda, dan volume menyimpan login sehingga Anda tidak perlu memindai QR code lagi setelah restart.',
        href: '/docs/getting-started/docker',
        label: 'Jalankan dengan Docker',
      },
      {
        question: 'Apakah open-wa adalah WhatsApp Business API resmi?',
        answer:
          'Bukan. open-wa adalah proyek tidak resmi yang tidak berafiliasi dengan WhatsApp atau Meta. open-wa terhubung lewat WhatsApp Web, dan otomasi akun bisa berujung pada pembatasan atau pemblokiran akun.',
        href: DOCS_PATHS.bestPractices,
        label: 'Baca panduan operasional',
      },
    ],
    footer: {
      name: 'open-wa di openwa.dev',
      tagline: 'Otomasi WhatsApp di infrastruktur Anda sendiri.',
      version: 'Versi',
      docs: 'Dokumentasi',
      community: 'Komunitas',
      licensing: 'Lisensi',
      history: 'OpenWA dan open-wa',
      label: 'Footer',
    },
  },
  es: {
    title: 'API de WhatsApp auto-alojada desde 2019 | open-wa (OpenWA)',
    description:
      'Usa la API de WhatsApp de open-wa en tu propio servidor. Envía mensajes, recibe webhooks y conecta tu cuenta a tu aplicación por HTTP o Node.js. Empieza con un comando.',
    h1: ['Conecta tu número', 'a tu código.', 'En tu servidor.'],
    lead:
      'open-wa es una API de WhatsApp auto-alojada y una biblioteca para Node.js. Envía mensajes, recibe eventos y conecta WhatsApp a tu aplicación en tu propio servidor.',
    requirements: ['Necesitas ', 'Node.js 22.21.1 o posterior', ' y un teléfono con WhatsApp.'],
    steps: ['Crea el proyecto', 'Vincula WhatsApp', 'Envía un mensaje'],
    stepsLabel: 'Cómo empezar',
    commandLabel: ['Crea el proyecto con la Easy API en la terminal, o ', 'elige la configuración visualmente'],
    copy: { copy: 'Copiar', copied: 'Copiado', failed: 'Selecciona para copiar', code: 'Copiar código', command: 'Copiar comando' },
    primary: 'Envía tu primer mensaje',
    secondary: 'Explora la API',
    setup: ['Después ejecuta ', ' y ', '. Con la Easy API, ', 'abre el panel local', '. El ', 'inicio rápido', ' explica cómo vincular WhatsApp y enviar un mensaje.'],
    example: {
      language: 'Lenguaje del ejemplo',
      http: ['Después de ', 'vincular tu cuenta', ' y ', 'comprobar que está lista', ', llama a ', ' desde otra terminal.'],
      node: ['Primero ', 'crea un Client conectado', ' en tu app de Node.js y después llama a '],
      instructions: ['Cambia ', ' por el ', 'número internacional seguido de @c.us', ' de un destinatario conocido, sin el signo + y sin espacios. Cambia también el mensaje por tu texto.'],
      recipient: '5215512345678@c.us',
      message: '¡Tu pedido está listo para recoger!',
      illustration: 'Ejemplo de mensaje',
      footer: 'Sigue la guía de configuración antes de enviar tu primer mensaje.',
    },
    shortcuts: { label: 'Atajos de la API', client: 'API del Client', events: 'Eventos', troubleshooting: 'Solución de problemas' },
    jobsTitle: 'Lo que puedes crear con la API',
    jobsLink: 'Todas las recetas',
    jobs: [
      ['Confirmar reservas', 'Envía la confirmación con botones, gestiona la respuesta del cliente y manda un recordatorio antes de la cita.', 'Confirmar una reserva'],
      ['Enviar códigos OTP', 'Envía códigos de un solo uso a los clientes que los pidieron y comprueba que llegaron.', 'Enviar un OTP'],
      ['Bot de soporte', 'Responde las preguntas frecuentes automáticamente y pasa la conversación a una persona cuando haga falta.', 'Crear el bot'],
      ['Stickers y multimedia', 'Envía imágenes, audios, documentos y stickers con sonido desde tu código.', 'Enviar multimedia'],
      ['Automatización con n8n', 'Importa un flujo de n8n, recibe mensajes por webhook desde la Easy API y responde desde el flujo.', 'Conectar n8n'],
      ['ChatGPT en tu número', 'Ejecuta la Easy API en un equipo siempre encendido y conecta ChatGPT a tu número.', 'Conectar ChatGPT'],
    ],
    guidesTitle: 'Sigue a partir del primer mensaje',
    guidesLink: 'Toda la documentación',
    guides: [
      { title: 'Envía mensajes y archivos', description: 'Envía una actualización, comparte un documento o responde cuando llegue un mensaje.', links: ['Enviar un mensaje', 'Enviar imágenes y archivos', 'Métodos del Client'] },
      { title: 'Conecta tus herramientas', description: 'Pasa los mensajes entrantes a tu aplicación, conecta un helpdesk o da acceso a un cliente de IA mediante MCP.', links: ['Gestionar eventos entrantes', 'Recibir webhooks', 'Conectar Chatwoot', 'Configurar MCP'] },
      { title: 'Gestiona tus sesiones', description: 'Usa más de una cuenta, ajusta la configuración y resuelve problemas de conexión.', links: ['Varias cuentas', 'Configurar el runtime', 'Resolver problemas de sesión'] },
    ],
    license: {
      title: 'Elige una licencia para las funciones que necesitas',
      text: 'Consulta qué funciones requieren acceso Restricted o Insiders, con los requisitos de cuenta y las limitaciones actuales, antes de comprar.',
      link: 'Comparar funciones con licencia',
    },
    faqTitle: 'Preguntas sobre la API de WhatsApp',
    faqLink: 'Precios y licencias',
    faqs: [
      {
        question: '¿Qué es open-wa?',
        answer:
          'open-wa es una API de WhatsApp auto-alojada y una biblioteca para Node.js pensada para desarrolladores. Envía mensajes, recibe eventos y conecta WhatsApp a tu aplicación en tu propio servidor.',
        href: DOCS_PATHS.runtimeModel,
        label: 'Cómo funciona open-wa',
      },
      {
        question: '¿open-wa (OpenWA) es lo mismo que el gateway OpenWA de open-wa.org?',
        answer:
          'No. open-wa, también escrito OpenWA, se publica desde 2019: en npm como @open-wa/wa-automate y en GitHub en github.com/open-wa/wa-automate-nodejs. El gateway de nombre parecido en open-wa.org, de rmyndharis, empezó en 2026. Los dos proyectos no comparten código ni mantenedores.',
        href: '/openwa',
        label: 'La historia del nombre open-wa',
      },
      {
        question: '¿Para quién es open-wa?',
        answer:
          'Para desarrolladores que quieren conectar una cuenta de WhatsApp existente a sus propias aplicaciones, herramientas de soporte o automatizaciones, por HTTP o Node.js.',
        href: DOCS_PATHS.integrations,
        label: 'Ver integraciones',
      },
      {
        question: '¿Cómo envío mensajes de WhatsApp desde Node.js?',
        answer:
          'Instala @open-wa/wa-automate, crea un client conectado, vincula tu cuenta de WhatsApp y llama a client.sendText con el destinatario y el mensaje. La guía de Node.js explica cada paso.',
        href: DOCS_PATHS.customCode,
        label: 'Enviar un mensaje con Node.js',
      },
      {
        question: '¿Puedo usar open-wa desde PHP, Python u otro lenguaje?',
        answer:
          'Sí. Inicia la Easy API en una máquina con Node.js, vincula WhatsApp y llama a sus endpoints HTTP desde tu aplicación. Sirve cualquier lenguaje que pueda hacer peticiones HTTP.',
        href: DOCS_PATHS.quickstart,
        label: 'Iniciar la API HTTP',
      },
      {
        question: '¿open-wa es gratis?',
        answer:
          'Los métodos sin restricción no necesitan una clave de licencia de pago. Algunas funciones requieren una licencia Restricted o Insiders, y enviar a un número que todavía no es contacto tiene un requisito de licencia adicional. Consulta qué funciones necesitan una clave.',
        href: '/docs/licensing/pricing',
        label: 'Ver precios y funciones con licencia',
      },
      {
        question: '¿open-wa es la API oficial de WhatsApp Business?',
        answer:
          'No. open-wa es un proyecto no oficial, sin relación con WhatsApp ni con Meta. Se conecta a través de WhatsApp Web, y automatizar una cuenta puede provocar restricciones o bloqueos.',
        href: DOCS_PATHS.bestPractices,
        label: 'Leer las recomendaciones de operación',
      },
    ],
    footer: {
      name: 'open-wa en openwa.dev',
      tagline: 'Automatización de WhatsApp en tu propia infraestructura.',
      version: 'Versión',
      docs: 'Documentación',
      community: 'Comunidad',
      licensing: 'Licencias',
      history: 'OpenWA y open-wa',
      label: 'Pie de página',
    },
  },
  ar: {
    title: 'واجهة واتساب API لإرسال الرسائل وإنشاء البوتات | open-wa (OpenWA)',
    description:
      'اربط رقم واتساب بتطبيقك عبر واجهة API تستضيفها على خادمك. أرسل الرسائل برمجيًا، وأنشئ بوتًا للرد التلقائي، واصنع ملصقات بصوت باستخدام HTTP أو Node.js.',
    h1: ['اربط رقمك', 'بتطبيقك.', 'على خادمك.'],
    lead:
      'يوفّر open-wa واجهة واتساب API تستضيفها بنفسك ومكتبة لتطبيقات Node.js. أرسل الرسائل واستقبلها، وأنشئ بوتًا للرد التلقائي، واربط واتساب بنظامك من PHP أو Python أو n8n أو أي لغة ترسل طلبات HTTP.',
    requirements: ['تحتاج إلى ', 'Node.js 22.21.1 أو أحدث', ' وهاتف عليه واتساب.'],
    steps: ['أنشئ المشروع', 'اربط واتساب', 'أرسل رسالة'],
    stepsLabel: 'خطوات البدء',
    commandLabel: ['أنشئ مشروع Easy API من الطرفية، أو ', 'اختر الإعدادات من المتصفح'],
    copy: { copy: 'نسخ', copied: 'تم النسخ', failed: 'حدّد النص لنسخه', code: 'نسخ الكود', command: 'نسخ الأمر' },
    primary: 'أرسل رسالتك الأولى',
    secondary: 'تصفّح مرجع API',
    setup: ['ثم نفّذ ', ' و', '. مع Easy API، ', 'افتح لوحة التحكم المحلية', '. يشرح ', 'دليل البدء السريع', ' كيفية ربط واتساب وإرسال رسالة.'],
    example: {
      language: 'لغة المثال',
      http: ['بعد ', 'ربط حسابك', ' و', 'التأكد من أنه جاهز', '، استدعِ ', ' من نافذة طرفية ثانية.'],
      node: ['ابدأ بخطوة ', 'إنشاء Client متصل', ' في تطبيق Node.js، ثم استدعِ '],
      instructions: ['استبدل ', ' بـ', 'الرقم الدولي متبوعًا بـ @c.us', ' لمحادثة قائمة لديك، من دون علامة + أو مسافات. واكتب نص رسالتك بدلًا من نص المثال.'],
      recipient: '9665XXXXXXXX@c.us',
      message: 'طلبك جاهز للاستلام!',
      illustration: 'مثال على الرسالة',
      footer: 'اتبع دليل الإعداد قبل إرسال رسالتك الأولى.',
    },
    shortcuts: { label: 'روابط سريعة', client: 'مرجع API', events: 'أحداث الجلسة', troubleshooting: 'حل المشكلات' },
    jobsTitle: 'ماذا يمكنك أن تبني؟',
    jobsLink: 'جميع الأمثلة',
    jobHrefs: [
      '/docs/tools/sound-sticker-studio',
      '/docs/build/sound-sticker-reply',
      '/docs/build/send-voice-note',
      DOCS_PATHS.supportBot,
      '/docs/build/group-moderation',
      '/docs/guides/n8n-whatsapp',
      DOCS_PATHS.bookingConfirmation,
      DOCS_PATHS.sendOtp,
      '/docs/guides/chatgpt-always-on',
    ],
    jobs: [
      ['ملصقات واتساب بصوت', 'اجمع صورة أو فيديو مع تسجيل قصير، وعاين الملصق في متصفحك ثم نزّل ملفاته.', 'افتح صانع الملصقات'],
      ['الرد التلقائي بملصق صوتي', 'شغّل بوتًا يرسل ملصقًا بصوت عندما يطلبه العميل في محادثة خاصة.', 'أنشئ بوت الملصقات'],
      ['إرسال رسالة صوتية', 'أرسل ملف MP3 ليظهر كرسالة صوتية في محادثة واتساب.', 'أرسل رسالة صوتية'],
      ['بوت لخدمة العملاء', 'أجب عن الأسئلة الشائعة تلقائيًا وحوّل المحادثة إلى موظف عند الحاجة.', 'أنشئ البوت'],
      ['بوت لإدارة المجموعات', 'رحّب بالأعضاء الجدد ونبّه من ينشر روابط دعوة أو كلمات محظورة.', 'أنشئ بوت المجموعة'],
      ['ربط واتساب مع n8n', 'استورد سير عمل جاهزًا يستقبل الرسائل عبر Webhook ويرد عليها من n8n.', 'اربط n8n'],
      ['تأكيد الحجوزات', 'أرسل بطاقة حجز بأزرار وتذكيرًا قبل الموعد. يتطلب إرسال الأزرار ترخيصًا.', 'أكّد حجزًا'],
      ['إرسال رمز تحقق OTP', 'أرسل رمزًا لمرة واحدة لعميل طلبه. يتطلب بدء محادثة جديدة ترخيصًا.', 'أرسل رمز تحقق'],
      ['ربط ChatGPT برقمك', 'شغّل Easy API على جهاز يظل قيد التشغيل واربطه بـ ChatGPT. يتطلب عنوان الموجّه ترخيصًا.', 'اربط ChatGPT'],
    ],
    guidesTitle: 'بعد رسالتك الأولى',
    guidesLink: 'التوثيق بالعربية',
    guides: [
      { title: 'إرسال الرسائل والملفات', description: 'أرسل تحديثًا أو مستندًا، أو ردّ عندما تصلك رسالة.', links: ['أنواع رسائل واتساب', 'إرسال الصور والفيديو والملصقات', 'مرجع API'] },
      { title: 'ربط واتساب بأدواتك', description: 'مرّر الرسائل الواردة إلى تطبيقك أو مكتب الدعم، أو اربط واتساب بمساعد ذكاء اصطناعي عبر MCP.', links: ['متابعة أحداث الجلسة', 'استقبال الرسائل عبر Webhook', 'ربط Chatwoot', 'إعداد خادم MCP'] },
      { title: 'إدارة الجلسات', description: 'شغّل أكثر من حساب، واضبط الإعدادات، وعالج مشكلات الاتصال.', links: ['تشغيل عدة حسابات واتساب', 'الإعدادات وسطر الأوامر', 'معالجة الأخطاء'] },
    ],
    license: {
      title: 'ما الميزات التي تتطلب ترخيصًا؟',
      text: 'الرد بنص عادي في محادثة قائمة مجاني. تحتاج إلى ترخيص لبدء محادثة مع رقم جديد أو لإرسال الأزرار والقوائم. راجع الميزات ومتطلباتها قبل الشراء.',
      link: 'قارن الميزات والتراخيص',
    },
    faqTitle: 'أسئلة شائعة عن واجهة واتساب API',
    faqLink: 'الأسعار والتراخيص',
    faqs: [
      {
        question: 'ما هو open-wa؟',
        answer:
          'open-wa هو واجهة واتساب API تستضيفها على خادمك ومكتبة Node.js للمطورين. يتيح لك إرسال الرسائل واستقبال الأحداث وربط واتساب بتطبيقك.',
        href: DOCS_PATHS.runtimeModel,
        label: 'كيف يعمل open-wa',
      },
      {
        question: 'كيف أنشئ بوت واتساب للرد التلقائي؟',
        answer:
          'أنشئ مشروع SDK واربط حساب واتساب، ثم استخدم client.onMessage لقراءة الرسائل الواردة وclient.reply للرد عليها. يجب أن يظل البرنامج قيد التشغيل حتى يستقبل البوت الرسائل.',
        href: DOCS_PATHS.whatsappBot,
        label: 'دليل إنشاء بوت واتساب',
      },
      {
        question: 'كيف أصنع ملصقات واتساب بصوت؟',
        answer:
          'اختر صورة أو فيديو ومقطعًا صوتيًا قصيرًا في صانع الملصقات، وعاين النتيجة في متصفحك ثم نزّل الملفات. لإرسال الملصق مع صوته، استخدم مثال Bun المرفق أو client.sendSticker من جلسة مرتبطة.',
        href: '/docs/tools/sound-sticker-studio',
        label: 'اصنع ملصقًا بصوت',
      },
      {
        question: 'كيف أرسل رسائل واتساب من Node.js؟',
        answer:
          'ثبّت @open-wa/wa-automate وأنشئ Client متصلًا واربط حساب واتساب، ثم استدعِ client.sendText مع معرّف المستلم ونص الرسالة. يشرح دليل Node.js كل خطوة.',
        href: DOCS_PATHS.customCode,
        label: 'أرسل رسالة من Node.js',
      },
      {
        question: 'هل يمكنني استخدام open-wa مع PHP أو Python أو لغة أخرى؟',
        answer:
          'نعم. شغّل Easy API على جهاز مثبّت عليه Node.js واربط واتساب، ثم أرسل طلبات HTTP من تطبيقك. تعمل أي لغة تستطيع إرسال طلبات HTTP.',
        href: '/docs/build/send-whatsapp-message-php',
        label: 'أرسل رسالة من PHP',
      },
      {
        question: 'هل واجهة واتساب API من open-wa مجانية؟',
        answer:
          'يمكنك تشغيل open-wa وقراءة المحادثات والرد بنص عادي في محادثة قائمة من دون ترخيص. لبدء محادثة مع رقم جديد تحتاج إلى Restricted أو Premium. يتيح Insiders إرسال الأزرار والقوائم في المحادثات القائمة، لكنه لا يتيح بدء محادثات جديدة.',
        href: DOCS_PATHS.pricing,
        label: 'الأسعار والميزات المدفوعة',
      },
      {
        question: 'هل open-wa هو واجهة WhatsApp Business API الرسمية؟',
        answer:
          'لا. open-wa مشروع غير رسمي ولا يتبع واتساب أو Meta. يتصل عبر WhatsApp Web، وقد تؤدي الأتمتة إلى تقييد الحساب أو حظره.',
        href: DOCS_PATHS.bestPractices,
        label: 'إرشادات التشغيل',
      },
      {
        question: 'هل open-wa (OpenWA) هو نفسه مشروع OpenWA على open-wa.org؟',
        answer:
          'لا. يُنشر open-wa، ويُكتب أيضًا OpenWA، منذ عام 2019 على npm باسم @open-wa/wa-automate وعلى GitHub في github.com/open-wa/wa-automate-nodejs. أما البوابة ذات الاسم المشابه على open-wa.org، من تطوير rmyndharis، فقد بدأت في 2026. لا يشترك المشروعان في الكود أو في فريق التطوير.',
        href: '/openwa',
        label: 'تاريخ اسم open-wa (بالإنجليزية)',
      },
    ],
    footer: {
      name: 'open-wa على openwa.dev',
      tagline: 'أتمتة واتساب على خادمك.',
      version: 'الإصدار',
      docs: 'التوثيق',
      community: 'المجتمع',
      licensing: 'التراخيص',
      history: 'OpenWA وopen-wa (بالإنجليزية)',
      label: 'تذييل الصفحة',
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
  ar: 'العربية',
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

/** JSON-LD for a translated homepage: the shared project entities, a WebPage in its language and its FAQ. */
export function localHomepageSchema(locale: HomepageLocale) {
  const copy = LOCAL_HOMEPAGES[locale]!;
  const url = `${SITE_ORIGIN}${localizePath('/', locale)}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ORGANIZATION_ENTITY,
      SOFTWARE_ENTITY,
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
