export const publicTools = [
  { id: 'sound-sticker-studio', title: 'Sound Sticker Studio', category: 'Media', description: 'Turn an image or animation and an audio clip into a WhatsApp sound sticker.', icon: 'sticker' },
  { id: 'message-studio', title: 'Message Studio', category: 'Messaging', description: 'Build reply buttons, lists, forms, and cards. Try them in a chat preview.', icon: 'message' },
  { id: 'webp-inspector', title: 'Animated WebP inspector', category: 'Media', description: 'Read every frame’s duration, check file size, and spot sticker limits.', icon: 'film' },
  { id: 'voice-note-converter', title: 'Voice note converter', category: 'Media', description: 'Convert an audio file to mono Ogg Opus for WhatsApp voice notes.', icon: 'audio' },
  { id: 'whatsapp-link-builder', title: 'WhatsApp link and QR builder', category: 'Messaging', description: 'Create a click-to-chat link with a prefilled message and a downloadable QR code.', icon: 'qr' },
  { id: 'message-templates', title: 'Interactive message templates', category: 'Messaging', description: 'Start with ready-to-edit examples for bookings, orders, support, or lead capture.', icon: 'templates' },
  { id: 'webhook-inspector', title: 'Webhook payload inspector', category: 'Developer', description: 'Identify an OpenWA event, inspect its payload, and copy a Bun handler.', icon: 'webhook' },
  { id: 'config-checker', title: 'Config checker', category: 'Developer', description: 'Validate JSON settings and check which WA_ variables your config references.', icon: 'settings' },
] as const;

export type PublicTool = (typeof publicTools)[number];
export type ToolId = PublicTool['id'];

export const toolUrl = (id: ToolId) => `/docs/tools/${id}`;
export const findPublicTool = (path: string) => publicTools.find(({ id }) => path === `tools/${id}`);
