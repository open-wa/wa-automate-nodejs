export const publicTools = [
  { id: 'sound-sticker-studio', title: 'Sound Sticker Studio', category: 'Media', description: 'Turn an image or animation and an audio clip into a WhatsApp sound sticker.', icon: 'sticker' },
  { id: 'message-studio', title: 'Message Studio', category: 'Messaging', description: 'Build reply buttons, lists, forms, and cards. Try them in a chat preview.', icon: 'message' },
  { id: 'webp-inspector', title: 'Animated WebP inspector', category: 'Media', description: 'Read every frame’s duration, check file size, and spot sticker limits.', icon: 'film' },
  { id: 'voice-note-converter', title: 'Voice note converter', category: 'Media', description: 'Convert an audio file to mono Ogg Opus for WhatsApp voice notes.', icon: 'audio' },
  { id: 'whatsapp-link-builder', title: 'WhatsApp link and QR builder', category: 'Messaging', description: 'Create a click-to-chat link with a prefilled message and a downloadable QR code.', icon: 'qr' },
  { id: 'message-templates', title: 'Interactive message templates', category: 'Messaging', description: 'Start with ready-to-edit examples for bookings, orders, support, or lead capture.', icon: 'templates' },
  { id: 'webhook-inspector', title: 'Webhook payload inspector', category: 'Developer', description: 'Identify an open-wa event, inspect its payload, and copy a Bun handler.', icon: 'webhook' },
  { id: 'config-checker', title: 'Config checker', category: 'Developer', description: 'Validate JSON settings and check which WA_ variables your config references.', icon: 'settings' },
] as const;

export type PublicTool = (typeof publicTools)[number];
export type ToolId = PublicTool['id'];

export const toolUrl = (id: ToolId) => `/docs/tools/${id}`;
export const findPublicTool = (path: string) => publicTools.find(({ id }) => path === `tools/${id}`);

/** Card title and description per tool in the translated docs. English uses `publicTools`. */
export const publicToolText: Record<'id' | 'pt-br' | 'es' | 'ar', Record<ToolId, [title: string, description: string]>> = {
  ar: {
    'sound-sticker-studio': ['استوديو الملصقات الصوتية', 'حوّل صورة أو مقطع فيديو إلى ملصق واتساب بصوت.'],
    'message-studio': ['استوديو الرسائل', 'أنشئ أزرارًا وقوائم وبطاقات وعاين الرسالة.'],
    'webp-inspector': ['فحص ملفات WebP', 'راجع توقيت الإطارات وحجم الملف.'],
    'voice-note-converter': ['محوّل الرسائل الصوتية', 'حوّل تسجيلًا إلى Ogg Opus أحادي القناة.'],
    'whatsapp-link-builder': ['روابط واتساب', 'أنشئ رابط محادثة ورمز QR مع رسالة جاهزة.'],
    'message-templates': ['قوالب الرسائل', 'جرّب قوالب الحجوزات والطلبات والدعم.'],
    'webhook-inspector': ['فحص Webhook', 'حدّد نوع الحدث وافحص بياناته.'],
    'config-checker': ['فحص الإعدادات', 'راجع ملف JSON ومتغيرات البيئة.'],
  },
  'pt-br': {
    'sound-sticker-studio': ['Sound Sticker Studio', 'Transforme uma imagem ou animação e um áudio em uma figurinha com som para WhatsApp.'],
    'message-studio': ['Message Studio', 'Monte botões de resposta, listas, formulários e cards. Teste tudo em uma prévia de chat.'],
    'webp-inspector': ['Inspetor de WebP animado', 'Veja a duração de cada quadro, confira o tamanho do arquivo e os limites de figurinhas.'],
    'voice-note-converter': ['Conversor de mensagens de voz', 'Converta um arquivo de áudio para Ogg Opus mono, o formato das mensagens de voz do WhatsApp.'],
    'whatsapp-link-builder': ['Gerador de links e QR codes', 'Crie um link de clique para conversar com mensagem pronta e um QR code para baixar.'],
    'message-templates': ['Modelos de mensagens interativas', 'Comece com exemplos prontos para editar: agendamentos, pedidos, atendimento ou captação de leads.'],
    'webhook-inspector': ['Inspetor de payloads de webhook', 'Identifique um evento do open-wa, inspecione o payload e copie um handler para Bun.'],
    'config-checker': ['Validador de configuração', 'Valide configurações em JSON e veja quais variáveis WA_ a sua configuração usa.'],
  },
  id: {
    'sound-sticker-studio': ['Sound Sticker Studio', 'Gabungkan gambar atau animasi dengan klip audio menjadi stiker bersuara untuk WhatsApp.'],
    'message-studio': ['Message Studio', 'Buat tombol balasan, list, formulir, dan kartu. Coba langsung di pratinjau chat.'],
    'webp-inspector': ['Pemeriksa WebP animasi', 'Lihat durasi setiap frame, cek ukuran file, dan temukan batas stiker.'],
    'voice-note-converter': ['Konverter pesan suara', 'Ubah file audio menjadi Ogg Opus mono untuk pesan suara WhatsApp.'],
    'whatsapp-link-builder': ['Pembuat tautan chat dan QR code', 'Buat tautan click-to-chat dengan pesan siap kirim dan QR code yang bisa diunduh.'],
    'message-templates': ['Templat pesan interaktif', 'Mulai dari contoh siap edit untuk booking, pesanan, layanan pelanggan, atau penjaringan prospek.'],
    'webhook-inspector': ['Pemeriksa payload webhook', 'Kenali event open-wa, periksa payload-nya, dan salin handler untuk Bun.'],
    'config-checker': ['Pemeriksa konfigurasi', 'Validasi pengaturan JSON dan cek variabel WA_ mana yang dipakai konfigurasi Anda.'],
  },
  es: {
    'sound-sticker-studio': ['Estudio de stickers con sonido', 'Convierte una imagen o animación y un clip de audio en un sticker con sonido para WhatsApp.'],
    'message-studio': ['Estudio de mensajes', 'Crea botones de respuesta, listas, formularios y tarjetas. Pruébalos en una vista previa del chat.'],
    'webp-inspector': ['Inspector de WebP animado', 'Lee la duración de cada fotograma, revisa el tamaño del archivo y los límites de los stickers.'],
    'voice-note-converter': ['Convertidor de notas de voz', 'Convierte un archivo de audio a Ogg Opus mono para las notas de voz de WhatsApp.'],
    'whatsapp-link-builder': ['Generador de enlaces y QR code', 'Crea un enlace click-to-chat con un mensaje predefinido y un QR code descargable.'],
    'message-templates': ['Plantillas de mensajes interactivos', 'Empieza con ejemplos listos para editar: reservas, pedidos, soporte o captación de leads.'],
    'webhook-inspector': ['Inspector de payloads de webhooks', 'Identifica un evento de open-wa, inspecciona su payload y copia un handler para Bun.'],
    'config-checker': ['Validador de configuración', 'Valida la configuración en JSON y comprueba qué variables WA_ usa tu configuración.'],
  },
};
