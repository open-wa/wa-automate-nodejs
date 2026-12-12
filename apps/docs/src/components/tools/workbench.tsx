import { lazy, Suspense } from 'react';
import type { ToolId } from '@/lib/public-tools';
import '@/styles/tools.css';

const workbenches = {
  'sound-sticker-studio': lazy(() => import('./media').then(({ SoundStickerStudio }) => ({ default: SoundStickerStudio }))),
  'webp-inspector': lazy(() => import('./media').then(({ WebpInspector }) => ({ default: WebpInspector }))),
  'voice-note-converter': lazy(() => import('./media').then(({ VoiceNoteConverter }) => ({ default: VoiceNoteConverter }))),
  'whatsapp-link-builder': lazy(() => import('./messaging').then(({ WhatsAppLinkBuilder }) => ({ default: WhatsAppLinkBuilder }))),
  'message-templates': lazy(() => import('./messaging').then(({ MessageTemplates }) => ({ default: MessageTemplates }))),
  'webhook-inspector': lazy(() => import('./developer').then(({ WebhookInspector }) => ({ default: WebhookInspector }))),
  'config-checker': lazy(() => import('./developer').then(({ ConfigChecker }) => ({ default: ConfigChecker }))),
};

export function ToolWorkbench({ id }: { id: Exclude<ToolId, 'message-studio'> }) {
  const Workbench = workbenches[id];
  return <Suspense fallback={<p className="tools-empty" role="status">Opening tool…</p>}><Workbench /></Suspense>;
}
