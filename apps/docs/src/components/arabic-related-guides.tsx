import { localizePath } from '@/lib/i18n';

type RelatedGuide = readonly [href: string, title: string, description: string];

const soundSticker: RelatedGuide = ['/docs/tools/sound-sticker-studio', 'صانع ملصقات واتساب بصوت', 'اجمع صورة أو فيديو مع تسجيل قصير ونزّل الملصق من متصفحك.'];
const stickerReply: RelatedGuide = ['/docs/build/sound-sticker-reply', 'الرد التلقائي بملصق صوتي', 'شغّل بوتًا يرسل الملصق عندما يطلبه العميل في محادثة خاصة.'];
const voiceNote: RelatedGuide = ['/docs/build/send-voice-note', 'إرسال ملف MP3 كرسالة صوتية', 'أرسل تسجيلًا يظهر كرسالة صوتية في واتساب من برنامج صغير.'];
const voiceConverter: RelatedGuide = ['/docs/tools/voice-note-converter', 'تحويل MP3 إلى رسالة صوتية', 'حوّل التسجيل إلى Ogg Opus في متصفحك واستمع إليه قبل الإرسال.'];
const bot: RelatedGuide = ['/docs/guides/whatsapp-bot', 'إنشاء بوت واتساب', 'اقرأ الرسائل الواردة وردّ عليها تلقائيًا باستخدام Node.js.'];
const supportBot: RelatedGuide = ['/docs/build/support-bot', 'بوت لخدمة العملاء', 'أجب عن الأسئلة الشائعة وحوّل المحادثة إلى موظف عند الحاجة.'];
const pythonBot: RelatedGuide = ['/docs/build/whatsapp-bot-python', 'بوت واتساب بلغة Python', 'استقبل الرسائل في Flask وردّ عليها عبر HTTP.'];
const n8n: RelatedGuide = ['/docs/guides/n8n-whatsapp', 'ربط واتساب مع n8n', 'استورد سير عمل جاهزًا يستقبل رسالة ويرد عليها.'];
const groupBot: RelatedGuide = ['/docs/build/group-moderation', 'بوت لإدارة مجموعات واتساب', 'رحّب بالأعضاء الجدد ونبّه من ينشر روابط دعوة.'];
const media: RelatedGuide = ['/docs/guides/media', 'إرسال الصور والفيديو والملصقات', 'راجع الصيغ والحدود وأمثلة Node.js وHTTP.'];
const interactive: RelatedGuide = ['/docs/guides/interactive-messages', 'إرسال الأزرار والقوائم برمجيًا', 'تعرّف على أنواع الرسائل التفاعلية ومعالجة الردود. يتطلب الإرسال ترخيصًا.'];
const booking: RelatedGuide = ['/docs/build/booking-confirmation', 'تأكيد الحجوزات بالأزرار', 'أرسل بطاقة حجز وتذكيرًا قبل الموعد. يتطلب المثال ترخيصًا.'];
const webhooks: RelatedGuide = ['/docs/guides/receive-webhooks', 'استقبال رسائل واتساب عبر Webhook', 'مرّر الأحداث إلى تطبيقك وتحقّق من مصدرها.'];
const sendMessage: RelatedGuide = ['/docs/guides/send-message-api', 'إرسال رسالة واتساب برمجيًا', 'أرسل نصًا باستخدام JavaScript أو طلب HTTP.'];
const quickstart: RelatedGuide = ['/docs/getting-started/quickstart', 'ربط واتساب بتطبيقك', 'أنشئ مشروعًا واربط حسابك وأرسل أول رسالة.'];
const pricing: RelatedGuide = ['/docs/licensing/pricing', 'الأسعار والتراخيص', 'اعرف ما يمكنك تشغيله مجانًا وما يحتاج إلى مفتاح.'];

/**
 * Next steps for Arabic readers, by English page path. `i18n:check` keeps the
 * links in a translated MDX file identical to the English file, so links that
 * only the Arabic docs need live here. The sidebar leaves collapsed sections
 * out of the served HTML, which makes these the crawlable route from the pages
 * people find in search to the rest of the Arabic docs.
 *
 * Link only to pages that have an Arabic translation, and say when a job needs
 * a license.
 */
const relatedGuides: Readonly<Record<string, readonly RelatedGuide[]>> = {
  'tools/sound-sticker-studio.mdx': [stickerReply, voiceNote, voiceConverter, bot, supportBot, media],
  'tools/voice-note-converter.mdx': [voiceNote, soundSticker, supportBot],
  'build/send-voice-note.mdx': [voiceConverter, stickerReply, bot],
  'tools/index.mdx': [bot, stickerReply, voiceNote, sendMessage, webhooks, interactive],
  'tools/webp-inspector.mdx': [soundSticker, stickerReply, media],
  'tools/message-studio.mdx': [interactive, booking, supportBot, pricing],
  'tools/message-templates.mdx': [interactive, booking, supportBot, pricing],
  'tools/whatsapp-link-builder.mdx': [supportBot, bot, sendMessage, quickstart],
  'tools/webhook-inspector.mdx': [webhooks, n8n, pythonBot, bot],
  'build/index.mdx': [soundSticker, voiceConverter, bot, n8n],
  'build/sound-sticker-reply.mdx': [soundSticker, voiceNote, bot, supportBot],
  'build/support-bot.mdx': [bot, groupBot, voiceNote, stickerReply, n8n],
  'guides/whatsapp-bot.mdx': [stickerReply, voiceNote, groupBot, n8n],
  'guides/media.mdx': [voiceNote, voiceConverter, bot],
  'guides/send-message-api.mdx': [bot, media, webhooks, pricing],
  'getting-started/quickstart/index.mdx': [bot, supportBot, sendMessage, media, webhooks],
};

export function ArabicRelatedGuides({ pageKey }: { pageKey: string }) {
  const guides = relatedGuides[pageKey];
  if (!guides) return null;

  return (
    <nav aria-labelledby="arabic-related-guides">
      <h2 id="arabic-related-guides">أدلة وأدوات مرتبطة</h2>
      <ul>
        {guides.map(([href, title, description]) => (
          <li key={href}>
            <a href={localizePath(href, 'ar')}>{title}</a> — {description}
          </li>
        ))}
      </ul>
    </nav>
  );
}
