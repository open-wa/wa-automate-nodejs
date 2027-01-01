import { z } from 'zod';
import { delocalizePath, localeFromPath, type Locale } from '@/lib/i18n';

const locale = z.enum(['en', 'es', 'pt-br', 'id', 'ar']);
const recipeAndComparisonPages = {
  'build/index.mdx': 'recipes',
  'build/order-notifications.mdx': 'order_notifications',
  'build/group-moderation.mdx': 'group_moderation',
  'build/team-alerts.mdx': 'team_alerts',
  'build/lead-capture.mdx': 'lead_capture',
  'build/send-otp.mdx': 'send_otp',
  'build/booking-confirmation.mdx': 'booking_confirmation',
  'build/support-bot.mdx': 'support_bot',
  'build/whatsapp-bot-python.mdx': 'python_bot',
  'build/send-whatsapp-message-php.mdx': 'php_message',
  'plugins/media.mdx': 'media_plugin',
  'build/sticker-maker-bot.mdx': 'sticker_maker_bot',
  'build/video-to-sound-sticker.mdx': 'video_to_sound_sticker',
  'build/sticker-bot-no-code.mdx': 'sticker_bot_no_code',
  'build/sticker-pack-creator.mdx': 'sticker_pack_creator',
  'build/voice-note-auto-reply.mdx': 'voice_note_auto_reply',
  'build/audio-autoresponder.mdx': 'audio_autoresponder',
  'build/sound-sticker-reply.mdx': 'sticker_reply',
  'build/send-voice-note.mdx': 'voice_note',
  'build/community-admins.mdx': 'community_admins',
  'build/group-mentions.mdx': 'group_mentions',
  'compare/index.mdx': 'compare',
  'compare/baileys.mdx': 'compare_baileys',
  'compare/cloud-api.mdx': 'compare_cloud_api',
  'compare/evolution-api.mdx': 'compare_evolution_api',
  'compare/hosted-gateways.mdx': 'compare_hosted_gateways',
  'compare/waha.mdx': 'compare_waha',
  'compare/wppconnect.mdx': 'compare_wppconnect',
  'compare/wwebjs.mdx': 'compare_wwebjs',
} as const;
const recipeAndComparisonIds = Object.values(recipeAndComparisonPages);

const guide = z.enum([
  'mcp', 'webhooks', 'n8n', 'api_comparison', 'sound_studio', 'voice_converter',
  'media', 'communities', 'messages', 'socket_client', 'session_login',
  'pricing', ...recipeAndComparisonIds,
]);

export const growthEventSchema = z.discriminatedUnion('event', [
  z.strictObject({ event: z.literal('checkout_continue'), source: z.union([guide, z.literal('other')]), locale }),
  z.strictObject({ event: z.literal('guide_open'), source: guide, locale }),
  z.strictObject({ event: z.literal('studio_result'), source: z.literal('sound_studio'), locale }),
  z.strictObject({ event: z.literal('studio_example_click'), source: z.literal('sound_studio'), locale }),
  // Counts local handoff actions only. The downloaded scripts never report execution.
  z.strictObject({
    event: z.enum(['studio_zip_click', 'studio_command_copy']),
    source: z.literal('sound_studio'),
    setup: z.enum(['reply', 'send']),
    locale,
  }),
  // Counts only the browser handoff. Confirmation and saving happen privately in Neo.
  z.strictObject({ event: z.enum(['media_pack_download', 'media_pack_sent']), source: z.enum(['sound_studio', 'voice_converter']), locale }),
  z.strictObject({ event: z.literal('media_project_download'), source: z.literal('project_builder'), setup: z.enum(['easy-api', 'sdk']) }),
  z.strictObject({ event: z.literal('quick_start_open'), source: z.literal('quickstart') }),
  z.strictObject({
    event: z.literal('setup_command_copy'),
    source: z.enum(['homepage', 'quickstart', 'project_builder']),
    setup: z.enum(['undecided', 'easy-api', 'sdk']),
  }),
  z.strictObject({
    event: z.literal('guide_next_step_click'),
    source: guide,
    locale: locale.optional(),
    target: z.enum(['project_builder', 'quickstart', 'easy_api', 'sdk', 'docker', 'workflow', 'pricing', 'media', 'socket_client', 'voice_converter', 'sound_studio', ...recipeAndComparisonIds]),
  }),
]);

export type GrowthEvent = z.infer<typeof growthEventSchema>;

export const GROWTH_METRICS_PREFERENCE = 'openwa.growth-metrics.v2';

export function growthMetricsEnabled(): boolean {
  try {
    return window.localStorage.getItem(GROWTH_METRICS_PREFERENCE) === 'on';
  } catch {
    return false;
  }
}

export function recordGrowthEvent(event: GrowthEvent): void {
  if (!growthMetricsEnabled()) return;
  void fetch('/api/growth-metrics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(event),
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    keepalive: true,
  }).catch(() => {});
}

const guideDestinations = new Map<string, Extract<GrowthEvent, { event: 'guide_next_step_click' }>['target']>([
  ...Object.entries(recipeAndComparisonPages).map(([file, id]) =>
    [`/docs/${file.replace(/(\/index)?\.mdx$/, '')}`, id] as const,
  ),
  ['/new', 'project_builder'],
  ['/docs/licensing/pricing', 'pricing'],
  ['/docs/tools/voice-note-converter', 'voice_converter'],
  ['/docs/tools/sound-sticker-studio', 'sound_studio'],
  ['/docs/guides/media', 'media'],
  ['/docs/guides/socket-client', 'socket_client'],
  ['/docs/getting-started/quickstart', 'quickstart'],
  ['/docs/getting-started/easy-api', 'easy_api'],
  ['/docs/getting-started/custom-code', 'sdk'],
  ['/docs/getting-started/docker', 'docker'],
  ['/downloads/openwa-n8n-whatsapp.json', 'workflow'],
]);

export type GrowthGuide = Extract<GrowthEvent, { event: 'guide_next_step_click' }>['source'];

export const trackedGuides = new Map<string, GrowthGuide>([
  ['tools/sound-sticker-studio.mdx', 'sound_studio'],
  ['tools/voice-note-converter.mdx', 'voice_converter'],
  ['guides/media.mdx', 'media'],
  ['guides/communities.mdx', 'communities'],
  ['guides/messages.mdx', 'messages'],
  ['guides/socket-client.mdx', 'socket_client'],
  ['sessions/authentication.mdx', 'session_login'],
  ['licensing/pricing.mdx', 'pricing'],
  ...Object.entries(recipeAndComparisonPages),
  ['guides/mcp.mdx', 'mcp'],
  ['guides/receive-webhooks.mdx', 'webhooks'],
  ['guides/n8n-whatsapp.mdx', 'n8n'],
]);

function guideKey(path: string) {
  const slug = delocalizePath(path).replace(/^\/docs\//, '').replace(/\/$/, '');
  return (slug === 'build' || slug === 'compare' ? slug + '/index' : slug) + '.mdx';
}

// Send only a known page category. Checkout URLs and form values are private.
export function recordCheckoutContinue(): void {
  const path = window.location.pathname;
  const key = guideKey(path);
  recordGrowthEvent({
    event: 'checkout_continue',
    source: trackedGuides.get(key) ?? 'other',
    locale: localeFromPath(path),
  });
}

export function recordGuideLink(source: GrowthGuide, locale: Locale, clicked: EventTarget): void {
  if (!(clicked instanceof Element)) return;
  const link = clicked.closest('a[href]');
  if (!(link instanceof HTMLAnchorElement) || link.origin !== window.location.origin) return;
  const path = delocalizePath(link.pathname).replace(/\/$/, '');
  const target = guideDestinations.get(path);
  if (!target) return;
  recordGrowthEvent({
    event: 'guide_next_step_click',
    source,
    locale,
    target,
  });
}
