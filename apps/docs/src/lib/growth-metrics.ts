import { z } from 'zod';
import { delocalizePath, localeFromPath, type Locale } from '@/lib/i18n';

const locale = z.enum(['en', 'es', 'pt-br', 'id', 'ar']);
const guide = z.enum([
  'mcp', 'webhooks', 'n8n', 'api_comparison', 'sound_studio', 'voice_converter',
  'media', 'communities', 'messages', 'socket_client', 'session_login',
  'sticker_reply', 'voice_note', 'community_admins', 'group_mentions', 'pricing',
]);

export const growthEventSchema = z.discriminatedUnion('event', [
  z.strictObject({ event: z.literal('checkout_continue'), source: z.union([guide, z.literal('other')]), locale }),
  z.strictObject({ event: z.literal('guide_open'), source: guide, locale }),
  z.strictObject({ event: z.literal('studio_result'), source: z.literal('sound_studio'), locale }),
  z.strictObject({ event: z.literal('studio_example_click'), source: z.literal('sound_studio'), locale }),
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
    target: z.enum(['quickstart', 'easy_api', 'sdk', 'docker', 'workflow', 'pricing', 'sticker_reply', 'voice_note', 'community_admins', 'group_mentions', 'media', 'socket_client']),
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

const guideDestinations = {
  '/docs/licensing/pricing': 'pricing',
  '/docs/build/sound-sticker-reply': 'sticker_reply',
  '/docs/build/send-voice-note': 'voice_note',
  '/docs/build/community-admins': 'community_admins',
  '/docs/build/group-mentions': 'group_mentions',
  '/docs/guides/media': 'media',
  '/docs/guides/socket-client': 'socket_client',
  '/docs/getting-started/quickstart': 'quickstart',
  '/docs/getting-started/easy-api': 'easy_api',
  '/docs/getting-started/custom-code': 'sdk',
  '/docs/getting-started/docker': 'docker',
  '/downloads/openwa-n8n-whatsapp.json': 'workflow',
} as const;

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
  ['build/sound-sticker-reply.mdx', 'sticker_reply'],
  ['build/send-voice-note.mdx', 'voice_note'],
  ['build/community-admins.mdx', 'community_admins'],
  ['build/group-mentions.mdx', 'group_mentions'],
  ['guides/mcp.mdx', 'mcp'],
  ['guides/receive-webhooks.mdx', 'webhooks'],
  ['guides/n8n-whatsapp.mdx', 'n8n'],
]);

// Send only a known page category. Checkout URLs and form values are private.
export function recordCheckoutContinue(): void {
  const path = window.location.pathname;
  const key = delocalizePath(path).replace(/^\/docs\//, '').replace(/\/$/, '') + '.mdx';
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
  if (!Object.hasOwn(guideDestinations, path)) return;
  recordGrowthEvent({
    event: 'guide_next_step_click',
    source,
    locale,
    target: guideDestinations[path as keyof typeof guideDestinations],
  });
}
