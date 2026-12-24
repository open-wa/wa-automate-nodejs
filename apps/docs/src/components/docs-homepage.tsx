import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  CalendarCheck,
  Check,
  Copy,
  Headset,
  Inbox,
  Rocket,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { CURRENT_VERSION, DOCS_PATHS, REPO_URL } from '@/lib/site';
import { apiReferencePath, localizePath, type Locale } from '@/lib/i18n';
import { UI_STRINGS, useLocale } from '@/lib/ui-strings';
import chatGlass from '@/assets/chat-glass.webp';

const CREATE_COMMAND = 'npm init @open-wa@latest my-bot';

const jobs = [
  { href: DOCS_PATHS.sendOtp, icon: BellRing },
  { href: DOCS_PATHS.bookingConfirmation, icon: CalendarCheck },
  { href: DOCS_PATHS.supportBot, icon: Headset },
  { href: DOCS_PATHS.receiveMessages, icon: Inbox },
  { href: DOCS_PATHS.whatsappBotPython, icon: Terminal },
  { href: DOCS_PATHS.goToProduction, icon: Rocket },
] as const;

const arabicJobs = [
  { href: DOCS_PATHS.supportBot, icon: Headset },
  { href: DOCS_PATHS.bookingConfirmation, icon: CalendarCheck },
  { href: DOCS_PATHS.goToProduction, icon: Rocket },
  { href: '/docs/tools/sound-sticker-studio', icon: BellRing },
  { href: '/docs/build/sound-sticker-reply', icon: Inbox },
  { href: '/docs/build/send-voice-note', icon: Headset },
  { href: '/docs/build/community-admins', icon: ShieldCheck },
  { href: '/docs/build/group-mentions', icon: Terminal },
  { href: '/docs/tools/voice-note-converter', icon: Rocket },
];

/** Arabic pages with no other link in the served HTML of this hub: collapsed sidebar sections are not rendered. */
const arabicGuides: ReadonlyArray<[href: string, label: string]> = [
  [DOCS_PATHS.whatsappBot, 'إنشاء بوت واتساب للرد التلقائي'],
  [DOCS_PATHS.whatsappBotPython, 'بوت واتساب بلغة Python'],
  ['/docs/build/group-moderation', 'بوت لإدارة مجموعات واتساب'],
  [DOCS_PATHS.receiveMessages, 'استقبال رسائل واتساب'],
  ['/docs/build/send-whatsapp-message-php', 'إرسال رسالة واتساب من PHP'],
  [DOCS_PATHS.media, 'إرسال الصور والفيديو والملصقات'],
  [DOCS_PATHS.sendOtp, 'إرسال رمز تحقق OTP'],
  ['/docs/build/order-notifications', 'إشعارات الطلبات والشحن'],
  ['/docs/build/lead-capture', 'جمع بيانات العملاء المحتملين'],
  ['/docs/guides/n8n-whatsapp', 'ربط واتساب مع n8n'],
  ['/docs/guides/mcp', 'ربط واتساب مع Claude وChatGPT'],
  [DOCS_PATHS.chatwoot, 'ربط واتساب مع Chatwoot'],
  [DOCS_PATHS.groups, 'إدارة مجموعات واتساب برمجيًا'],
  ['/docs/guides/communities', 'إدارة مجتمعات واتساب'],
  ['/docs/guides/interactive-messages', 'إرسال الأزرار والقوائم'],
  ['/docs/tools/whatsapp-link-builder', 'إنشاء رابط واتساب مباشر'],
  ['/docs/tools/message-studio', 'تصميم رسائل واتساب التفاعلية'],
  ['/docs/getting-started/docker', 'تشغيل open-wa في Docker'],
];

const sharedLookups = [
  DOCS_PATHS.sendMessage,
  DOCS_PATHS.webhooks,
  DOCS_PATHS.sessions,
  DOCS_PATHS.integrations,
  DOCS_PATHS.configuration,
] as const;

type HubCopy = {
  title: string;
  intro: string;
  quickstart: string;
  source: string;
  jobsTitle: string;
  /** Title and description per entry in `jobs`, in order. */
  jobs: Array<[string, string]>;
  choice: (easyApi: string, sdk: string) => React.ReactNode;
  lookupsLabel: string;
  /** The reference label followed by one label per shared lookup. */
  lookups: string[];
  licenseTitle: string;
  licenseText: string;
  licenseLink: string;
};

const COPY: Record<Locale, HubCopy> = {
  en: {
    title: 'WhatsApp API documentation',
    intro:
      'Turn a linked WhatsApp account into an API you run yourself. Create a project, link your account and send your first message.',
    quickstart: 'Walk through the quick start',
    source: 'Source on GitHub',
    jobsTitle: 'What do you want to build?',
    jobs: [
      ['Send an OTP', 'Send one-time codes to a WhatsApp number and check they arrived.'],
      ['Confirm a booking', 'Send a booking confirmation with buttons customers tap to confirm or change.'],
      ['Run a support bot', 'Answer common questions automatically and hand the rest to a person.'],
      ['Receive messages', 'Handle incoming messages with onMessage, the event stream or a webhook.'],
      ['Build a bot in Python', 'Drive the Easy API from Python with ordinary HTTP requests.'],
      ['Go to production', 'Run it in Docker, lock down the API and keep sessions healthy.'],
    ],
    choice: (easyApi, sdk) => (
      <>
        Prefer HTTP or Node.js? Call the <a href={easyApi}>Easy API</a> from any language, or use the{' '}
        <a href={sdk}>SDK</a> inside your Node.js app.
      </>
    ),
    lookupsLabel: 'Look something up',
    lookups: ['API reference', 'Send messages', 'Receive webhooks', 'Sessions and login', 'Integrations', 'Configuration and CLI'],
    licenseTitle: 'Some features need a license',
    licenseText:
      'Interactive messages and some other methods need a Restricted or Insiders key. See which features require a key.',
    licenseLink: 'See license options',
  },
  ar: {
    title: 'دليل واجهة واتساب للمطورين',
    intro: 'أرسل رسائل واتساب برمجيًا وأنشئ بوتًا للرد التلقائي. شغّل open-wa على خادمك واربط حسابك واختر أحد الأمثلة لتبدأ.',
    quickstart: 'دليل البدء السريع',
    source: 'الكود على GitHub',
    jobsTitle: 'ماذا تريد أن تبني؟',
    jobs: [
      ['بوت واتساب لخدمة العملاء', 'أجب عن الأسئلة الشائعة وحوّل المحادثة إلى موظف عند الحاجة.'],
      ['تأكيد حجز', 'أرسل بطاقة تتيح للعميل تأكيد الموعد أو تغييره.'],
      ['تشغيل المشروع على خادمك', 'شغّل المشروع في Docker وأمّن واجهة API وراقب الجلسات.'],
      ['صانع ملصقات واتساب بصوت', 'اجمع صورة أو فيديو مع تسجيل قصير في المتصفح.'],
      ['الرد التلقائي بملصق صوتي', 'أرسل ملصقًا عندما يطلبه العميل في محادثة خاصة.'],
      ['إرسال رسالة صوتية', 'حوّل تسجيل MP3 إلى رسالة صوتية في واتساب.'],
      ['مراجعة مشرفي المجتمع', 'اعرف عدد المشرفين في كل مجموعة مرتبطة.'],
      ['الإشارة إلى عضو', 'اقتبس رسالة عضو وأشر إليه في الرد.'],
      ['تحويل MP3 إلى رسالة صوتية', 'جهّز ملف Ogg Opus في المتصفح.'],
    ],
    choice: (easyApi, sdk) => <>استخدم <a href={easyApi}>Easy API</a> عبر HTTP أو <a href={sdk}>مكتبة Node.js</a> داخل تطبيقك.</>,
    lookupsLabel: 'المراجع',
    lookups: ['مرجع API', 'إرسال الرسائل', 'استقبال Webhooks', 'الجلسات وتسجيل الدخول', 'التكاملات', 'الإعدادات وسطر الأوامر'],
    licenseTitle: 'متى تحتاج إلى ترخيص؟',
    licenseText: 'يمكنك الرد بنص في محادثة قائمة مجانًا. تحتاج إلى ترخيص لبدء محادثة جديدة أو إرسال أزرار تفاعلية.',
    licenseLink: 'الأسعار والتراخيص',
  },
  'pt-br': {
    title: 'Documentação da API de mensagens',
    intro:
      'O open-wa roda o WhatsApp no seu próprio servidor e oferece uma API HTTP e um SDK para Node.js. Um comando cria o projeto, inicia a API e mostra um QR code para vincular o seu celular.',
    quickstart: 'Siga o guia rápido',
    source: 'Código-fonte no GitHub',
    jobsTitle: 'O que você quer criar?',
    jobs: [
      ['Enviar um código OTP', 'Envie códigos de uso único para um número de WhatsApp e confirme que chegaram.'],
      ['Confirmar um agendamento', 'Envie uma confirmação com botões para o cliente confirmar ou remarcar.'],
      ['Criar um bot de atendimento', 'Responda às perguntas frequentes automaticamente e passe o resto para uma pessoa.'],
      ['Receber mensagens', 'Trate as mensagens recebidas com onMessage, o fluxo de eventos ou um webhook.'],
      ['Criar um bot em Python', 'Use a Easy API no Python com requisições HTTP comuns.'],
      ['Ir para produção', 'Rode no Docker, proteja a API e mantenha as sessões saudáveis.'],
    ],
    choice: (easyApi, sdk) => (
      <>
        Prefere HTTP ou Node.js? Chame a <a href={easyApi}>Easy API</a> de qualquer linguagem ou use o{' '}
        <a href={sdk}>SDK</a> dentro do seu app Node.js.
      </>
    ),
    lookupsLabel: 'Consultar',
    lookups: ['Referência da API', 'Enviar mensagens', 'Receber webhooks', 'Sessões e login', 'Integrações', 'Configuração e CLI'],
    licenseTitle: 'Alguns recursos exigem licença',
    licenseText:
      'Mensagens interativas e alguns outros métodos exigem uma chave Restricted ou Insiders. Veja quais recursos precisam de uma chave.',
    licenseLink: 'Ver opções de licença',
  },
  id: {
    title: 'Dokumentasi API pesan',
    intro:
      'open-wa menjalankan WhatsApp di server Anda sendiri dan menyediakan HTTP API serta SDK Node.js. Satu perintah membuat proyek, menjalankan API, dan menampilkan QR code untuk menautkan ponsel Anda.',
    quickstart: 'Ikuti panduan memulai cepat',
    source: 'Kode sumber di GitHub',
    jobsTitle: 'Apa yang ingin Anda buat?',
    jobs: [
      ['Kirim OTP', 'Kirim kode sekali pakai ke nomor WhatsApp dan pastikan kodenya sampai.'],
      ['Konfirmasi booking', 'Kirim konfirmasi booking dengan tombol untuk mengonfirmasi atau mengubah jadwal.'],
      ['Jalankan bot layanan pelanggan', 'Jawab pertanyaan umum secara otomatis dan serahkan sisanya ke petugas.'],
      ['Terima pesan', 'Tangani pesan masuk dengan onMessage, event stream, atau webhook.'],
      ['Buat bot dengan Python', 'Gunakan Easy API dari Python dengan request HTTP biasa.'],
      ['Masuk ke production', 'Jalankan di Docker, amankan API, dan jaga sesi tetap sehat.'],
    ],
    choice: (easyApi, sdk) => (
      <>
        Lebih suka HTTP atau Node.js? Panggil <a href={easyApi}>Easy API</a> dari bahasa apa pun, atau gunakan{' '}
        <a href={sdk}>SDK</a> di aplikasi Node.js Anda.
      </>
    ),
    lookupsLabel: 'Cari referensi',
    lookups: ['Referensi API', 'Kirim pesan', 'Terima webhook', 'Sesi dan login', 'Integrasi', 'Konfigurasi dan CLI'],
    licenseTitle: 'Beberapa fitur butuh lisensi',
    licenseText:
      'Pesan interaktif dan beberapa method lain membutuhkan kunci Restricted atau Insiders. Lihat fitur mana yang membutuhkan kunci.',
    licenseLink: 'Lihat pilihan lisensi',
  },
  es: {
    title: 'Documentación de la API de mensajes',
    intro:
      'open-wa ejecuta WhatsApp en tu propio servidor y te da una API HTTP y un SDK para Node.js. Un comando crea el proyecto, inicia la API y muestra un código QR para vincular tu teléfono.',
    quickstart: 'Sigue el inicio rápido',
    source: 'Código fuente en GitHub',
    jobsTitle: '¿Qué quieres crear?',
    jobs: [
      ['Enviar un OTP', 'Envía códigos de un solo uso a un número de WhatsApp y comprueba que llegaron.'],
      ['Confirmar una reserva', 'Envía una confirmación con botones para que el cliente confirme o cambie la cita.'],
      ['Crear un bot de soporte', 'Responde las preguntas frecuentes automáticamente y pasa el resto a una persona.'],
      ['Recibir mensajes', 'Maneja los mensajes entrantes con onMessage, el flujo de eventos o un webhook.'],
      ['Crear un bot en Python', 'Usa la Easy API desde Python con solicitudes HTTP normales.'],
      ['Pasar a producción', 'Ejecútalo en Docker, protege la API y mantén las sesiones en buen estado.'],
    ],
    choice: (easyApi, sdk) => (
      <>
        ¿Prefieres HTTP o Node.js? Llama a la <a href={easyApi}>Easy API</a> desde cualquier lenguaje o usa el{' '}
        <a href={sdk}>SDK</a> dentro de tu app de Node.js.
      </>
    ),
    lookupsLabel: 'Consultar',
    lookups: ['Referencia de la API', 'Enviar mensajes', 'Recibir webhooks', 'Sesiones e inicio de sesión', 'Integraciones', 'Configuración y CLI'],
    licenseTitle: 'Algunas funciones necesitan licencia',
    licenseText:
      'Los mensajes interactivos y algunos otros métodos necesitan una clave Restricted o Insiders. Consulta qué funciones requieren una clave.',
    licenseLink: 'Ver opciones de licencia',
  },
};

function CopyCommand({ command, locale }: { command: string; locale: Locale }) {
  const [copied, setCopied] = useState(false);
  const strings = UI_STRINGS[locale].copy;

  return (
    <div className="docs-hub-command">
      <code>
        <span aria-hidden="true">$ </span>
        {command}
      </code>
      <button
        type="button"
        aria-label={copied ? strings.copied : strings.copyCommand}
        onClick={() => {
          void navigator.clipboard?.writeText(command).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          });
        }}
      >
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        <span>{copied ? strings.copied : strings.copy}</span>
      </button>
    </div>
  );
}

export function DocsHomepage() {
  const locale = useLocale();
  const copy = COPY[locale];
  const NextArrow = locale === 'ar' ? ArrowLeft : ArrowRight;
  const link = (path: string) => localizePath(path, locale);
  const reference = apiReferencePath(locale);

  return (
    <div className="docs-hub">
      <header className="docs-hub-header">
        <div className="docs-hub-lead">
          <h1>{copy.title}</h1>
          <p className="docs-hub-intro">{copy.intro}</p>
          <CopyCommand command={CREATE_COMMAND} locale={locale} />
          <p className="docs-hub-next">
            <a href={link(DOCS_PATHS.quickstart)}>
              {copy.quickstart} <NextArrow size={15} aria-hidden="true" />
            </a>
            <a href={DOCS_PATHS.releases} className="docs-hub-version">
              v{CURRENT_VERSION}
            </a>
            <a href="https://www.npmjs.com/package/@open-wa/wa-automate">
              <code>@open-wa/wa-automate</code>
            </a>
            <a href={REPO_URL}>{copy.source}</a>
          </p>
        </div>
        <div className="docs-hub-art" aria-hidden="true">
          <img src={chatGlass} alt="" />
        </div>
      </header>

      <section className="docs-hub-jobs" aria-labelledby="docs-hub-jobs-title">
        <h2 id="docs-hub-jobs-title">{copy.jobsTitle}</h2>
        <div className="docs-hub-job-grid">
          {(locale === 'ar' ? arabicJobs : jobs).map((job, index) => {
            const [title, description] = copy.jobs[index];
            return (
              <a href={link(job.href)} key={job.href}>
                <job.icon size={20} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{description}</p>
              </a>
            );
          })}
        </div>
        <p className="docs-hub-choice">{copy.choice(link(DOCS_PATHS.easyApi), link(DOCS_PATHS.customCode))}</p>
      </section>

      <nav className="docs-hub-lookups" aria-label={copy.lookupsLabel}>
        {[reference, ...sharedLookups].map((href, index) => (
          <a key={href} href={link(href)}>
            {copy.lookups[index]}
            <NextArrow size={14} aria-hidden="true" />
          </a>
        ))}
        {locale === 'ar' && (
          <>
            <a href={link('/docs/compare')}>مقارنة المكتبات وواجهات API <NextArrow size={14} aria-hidden="true" /></a>
            <a href={link('/docs/plugins/getting-started')}>إنشاء إضافة <NextArrow size={14} aria-hidden="true" /></a>
            <a href={link('/docs/upgrading/migrating-to-v5')}>الترقية إلى الإصدار الخامس <NextArrow size={14} aria-hidden="true" /></a>
          </>
        )}
      </nav>

      {locale === 'ar' && (
        <section className="docs-hub-jobs" aria-labelledby="docs-hub-guides-title">
          <h2 id="docs-hub-guides-title">أدلة وأدوات أخرى</h2>
          <div className="docs-hub-lookups">
            {arabicGuides.map(([href, label]) => (
              <a key={href} href={link(href)}>
                {label} <NextArrow size={14} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      )}

      <aside className="docs-hub-license">
        <ShieldCheck size={22} aria-hidden="true" />
        <div>
          <h2>{copy.licenseTitle}</h2>
          <p>{copy.licenseText}</p>
        </div>
        <a href={link(DOCS_PATHS.pricing)}>
          {copy.licenseLink} <NextArrow size={16} aria-hidden="true" />
        </a>
      </aside>
    </div>
  );
}
