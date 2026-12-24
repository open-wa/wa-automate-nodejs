import type { Client } from './Client';
import type { StickerInput, StickerJob, StickerResult, StickerRuntime } from '@open-wa/stickers';
import type { MessageId } from '@open-wa/schema';
import { SendTextResultSchema } from '@open-wa/schema';
import { SendStickerError } from './SendStickerError';

type StickerSendResult = { ok: true; messageId: string } | { ok: false; code: string; message: string; outcome: 'not_sent' | 'unknown' };
declare const WAPI: {
  stickerRuntimeVersion?: string;
  sendStickerJob?: (job: { to: string; bytes: number[]; author?: string; pack?: string; quotedMsgId?: string; audio?: { bytes: number[]; mime: string; durationMs?: number } }) => Promise<StickerSendResult>;
};
const runtimes = new WeakMap<Client, Promise<StickerRuntime>>();

/** Finished stickers and voice notes each client keeps in memory, so that a repeated file is not rendered again. */
const RESULT_CACHE_BYTES = 16 * 1024 * 1024;

declare const preparedSticker: unique symbol;
/** A rendered sticker that only the client which prepared it can send. It holds no readable data. */
export interface PreparedSticker { readonly [preparedSticker]: true }
/** Sticker options without `quotedMsgId`, which belongs to `sendPreparedSticker`. */
export type StickerPreparation = Omit<StickerJob, 'quotedMsgId'>;
export interface PreparedStickerSendOptions {
  /** Reply with the sticker to a loaded message in the destination chat. */
  quotedMsgId?: string;
  /** Cancels the send up to the moment it is submitted. */
  signal?: AbortSignal;
}
/** The bytes behind each handle. They are held per client, so no other client can send them and disposal releases them. */
const preparedStickers = new WeakMap<Client, WeakMap<PreparedSticker, StickerResult>>();

export async function disposeClientStickers(client: Client): Promise<void> {
  preparedStickers.delete(client);
  const pending = runtimes.get(client); runtimes.delete(client);
  if (pending) await (await pending).dispose();
}

/** One sticker runtime per client, bound to the session's page. Stickers and voice notes share it. */
export function clientStickerRuntime(client: Client): Promise<StickerRuntime> {
  let pending = runtimes.get(client);
  if (!pending) {
    pending = (async () => {
      const [{ createStickerRuntime }, { createBrowserBackend }] = await Promise.all([import('@open-wa/stickers'), import('@open-wa/stickers/browser')]);
      return createStickerRuntime({ browser: createBrowserBackend({ evaluate: (fn, arg) => client.evaluate(fn, arg) }), resultCacheBytes: RESULT_CACHE_BYTES });
    })();
    runtimes.set(client, pending);
    pending.catch(() => { if (runtimes.get(client) === pending) runtimes.delete(client); });
  }
  return pending;
}

function notSent(code: string, message: string, cause?: unknown): SendStickerError {
  return new SendStickerError(message, { code, outcome: 'not_sent', cause });
}

function requireDestination(to: unknown): void {
  if (typeof to !== 'string' || !/^[^\s_]+@(?:c\.us|lid|g\.us)$/.test(to)) throw notSent('INVALID_ARGUMENT', 'Supply a supported chat destination.');
}

function requireActive(signal: AbortSignal | undefined): void {
  if (signal?.aborted) throw notSent('CANCELLED', 'Sticker sending was cancelled before submission.');
}

async function requireStickerPatch(client: Client): Promise<void> {
  const available = await client.evaluate(() => typeof WAPI.sendStickerJob === 'function' && WAPI.stickerRuntimeVersion === '1', undefined);
  if (!available) throw notSent('RUNTIME_UNAVAILABLE', 'The private sticker runtime patch must be applied before sending stickers.');
}

/** Submit a rendered sticker once. Every sticker send ends here, and none is retried. */
async function submitSticker(client: Client, to: string, result: StickerResult, quotedMsgId: string | undefined): Promise<MessageId> {
  let sent: StickerSendResult;
  try {
    sent = await client.evaluate(async request => {
      if (typeof WAPI.sendStickerJob !== 'function' || WAPI.stickerRuntimeVersion !== '1') return { ok: false as const, code: 'RUNTIME_UNAVAILABLE', message: 'The sticker runtime is unavailable.', outcome: 'not_sent' as const };
      return WAPI.sendStickerJob(request);
    }, { to, bytes: Array.from(result.bytes), author: result.author, pack: result.pack, quotedMsgId, ...(result.audio ? { audio: { bytes: Array.from(result.audio.bytes), mime: result.audio.mime, durationMs: result.audio.durationMs } } : {}) });
  } catch (cause) {
    throw new SendStickerError('Sticker submission has an unknown outcome; inspect the chat before retrying.', { code: 'SEND_FAILED', outcome: 'unknown', cause });
  }
  if (!sent?.ok) throw new SendStickerError(sent?.message || 'Sticker submission was not confirmed.', { code: sent?.code || 'SEND_UNCONFIRMED', outcome: sent?.outcome === 'not_sent' ? 'not_sent' : 'unknown' });
  const parsed = SendTextResultSchema.safeParse(sent.messageId);
  if (!parsed.success) throw new SendStickerError('The runtime did not return a valid sticker message ID.', { code: 'INVALID_SEND_RESULT', outcome: 'unknown' });
  return parsed.data;
}

export async function sendClientSticker(client: Client, to: string, input: StickerInput, job: StickerJob = {}): Promise<MessageId> {
  requireDestination(to);
  await requireStickerPatch(client);
  const result = await (await clientStickerRuntime(client)).createSticker(input, job);
  requireActive(job.signal);
  return submitSticker(client, to, result, job.quotedMsgId);
}

export async function prepareClientSticker(client: Client, input: StickerInput, job: StickerPreparation = {}): Promise<PreparedSticker> {
  if ((job as StickerJob | null)?.quotedMsgId !== undefined) throw notSent('INVALID_ARGUMENT', 'Pass quotedMsgId to sendPreparedSticker, not to prepareSticker.');
  let stickers = preparedStickers.get(client);
  if (!stickers) preparedStickers.set(client, stickers = new WeakMap());
  const result = await (await clientStickerRuntime(client)).createSticker(input, job);
  const prepared = Object.freeze({}) as PreparedSticker;
  // If the client was disposed meanwhile, this map is no longer reachable and the handle is refused.
  stickers.set(prepared, result);
  return prepared;
}

export async function sendPreparedClientSticker(client: Client, to: string, prepared: PreparedSticker, options: PreparedStickerSendOptions = {}): Promise<MessageId> {
  requireDestination(to);
  if (!options || typeof options !== 'object' || Object.keys(options).some(key => key !== 'quotedMsgId' && key !== 'signal')) throw notSent('INVALID_ARGUMENT', 'sendPreparedSticker accepts quotedMsgId and signal only.');
  const { quotedMsgId, signal } = options;
  const { validateStickerJob } = await import('@open-wa/stickers');
  try { validateStickerJob({ quotedMsgId, signal }); }
  catch (cause) { throw notSent('INVALID_ARGUMENT', (cause as Error).message, cause); }
  requireActive(signal);
  await requireStickerPatch(client);
  requireActive(signal);
  // Looked up last, so a sticker is refused if the client stopped or logged out while this was waiting.
  const result = preparedStickers.get(client)?.get(prepared);
  if (!result) throw notSent('INVALID_ARGUMENT', 'Supply a sticker that this client prepared since it last stopped or logged out.');
  return submitSticker(client, to, result, quotedMsgId);
}
