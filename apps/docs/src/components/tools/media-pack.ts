/** One saved reply, as the openwa-media plugin reads it from a file or from this page. */
export type MediaPack = {
  version: 1;
  name: string;
  kind: 'sticker' | 'voice';
  file: string;
  audio?: string;
};

export type MediaPackSource = {
  kind: MediaPack['kind'];
  file: Uint8Array;
  audio?: { bytes: Uint8Array; mime: string };
};

export type ImportOutcome = 'sent' | 'closed' | 'timeout' | 'cancelled';

export const MAX_PACK_NAME = 48;
const reservedNames = new Set(['sticker', 'sound', 'voice', 'constructor', 'prototype']);
const maxStickerBytes = 512_000;
const maxStickerAudioBytes = 1_000_000;
const maxVoiceBytes = 4_000_000;
const importTimeoutMs = 10 * 60 * 1000;

export function packNameProblem(name: string): 'format' | 'reserved' | undefined {
  if (name.length > MAX_PACK_NAME || !/^[a-z0-9][a-z0-9_-]*$/.test(name)) return 'format';
  return reservedNames.has(name) ? 'reserved' : undefined;
}

export function packFits({ kind, file, audio }: MediaPackSource): boolean {
  return kind === 'voice'
    ? file.length <= maxVoiceBytes
    : file.length <= maxStickerBytes && (!audio || audio.bytes.length <= maxStickerAudioBytes);
}

/** FileReader encodes off the main thread, so a long voice note does not freeze the page. */
function dataUrl(bytes: Uint8Array, mime: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(new Blob([new Uint8Array(bytes)], { type: mime }));
  });
}

export async function createMediaPack(name: string, source: MediaPackSource): Promise<MediaPack> {
  const [file, audio] = await Promise.all([
    dataUrl(source.file, source.kind === 'voice' ? 'audio/ogg' : 'image/webp'),
    // The converter reports `audio/ogg; codecs=opus`. Packs carry the type without parameters.
    source.audio && dataUrl(source.audio.bytes, source.audio.mime.split(';')[0]),
  ]);
  return { version: 1, name, kind: source.kind, file, ...(audio ? { audio } : {}) };
}

/** Accept HTTPS anywhere and plain HTTP only on this computer. A pasted dashboard link is cut to its origin. */
export function dashboardOrigin(value: string): string | undefined {
  const address = value.trim();
  if (!address) return;
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(address);
  const local = /^(localhost|127(\.\d+){3}|\[::1\])(?=[:/]|$)/i.test(address);
  let url: URL;
  try { url = new URL(hasScheme ? address : `${local ? 'http' : 'https'}://${address}`); }
  catch { return; }
  if (url.username || url.password) return;
  if (url.protocol === 'https:') return url.origin;
  const loopback = url.hostname === 'localhost' || url.hostname === '[::1]' || /^127(\.\d+){3}$/.test(url.hostname);
  return url.protocol === 'http:' && loopback ? url.origin : undefined;
}

/** Call from a click, before any await, or the browser blocks the window. The address carries the nonce and nothing else. */
export function openDashboard(origin: string): { target: Window; nonce: string } | undefined {
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
  const target = window.open(`${origin}/dashboard/plugins/media#openwa-import=${nonce}`, '_blank');
  return target ? { target, nonce } : undefined;
}

/** Wait for the plugin page in the opened window to ask for the pack, then send it once to that exact origin. */
export function sendPack({ target, nonce, origin, pack, signal }: {
  target: Window;
  nonce: string;
  origin: string;
  pack: Promise<MediaPack>;
  signal: AbortSignal;
}): Promise<ImportOutcome> {
  return new Promise((resolve, reject) => {
    const controller = new AbortController();
    const stop = () => {
      controller.abort();
      clearInterval(watch);
      clearTimeout(limit);
    };
    const finish = (outcome: ImportOutcome) => { stop(); resolve(outcome); };
    const watch = setInterval(() => { if (target.closed) finish('closed'); }, 1000);
    const limit = setTimeout(() => finish('timeout'), importTimeoutMs);
    pack.catch((error) => { stop(); reject(error); });
    if (signal.aborted) return finish('cancelled');
    signal.addEventListener('abort', () => finish('cancelled'), { signal: controller.signal });

    let asked = false;
    window.addEventListener('message', (event) => {
      if (asked || event.source !== target || event.origin !== origin) return;
      const message: unknown = event.data;
      if (!message || typeof message !== 'object') return;
      const { type, nonce: received } = message as { type?: unknown; nonce?: unknown };
      if (type !== 'openwa-media:ready' || received !== nonce) return;
      asked = true;
      void pack.then((value) => {
        if (controller.signal.aborted) return;
        target.postMessage({ type: 'openwa-media:pack', nonce, pack: value }, origin);
        finish('sent');
      }, () => {});
    }, { signal: controller.signal });
  });
}
