import { renderSticker, convertSound } from './render.mjs';
import { isMonoOggOpus, resolveInput, resolveAudio } from './input.mjs';
import { normalizeJob } from './planner.mjs';
import { createResultCache, stickerKey, audioKey } from './result-cache.mjs';
import { STICKER_PROFILE } from './profile.mjs';
import { StickerError, abortIfRequested } from './errors.mjs';
import { createBrowserBackend } from './browser.mjs';
import { manageStickerRuntime } from './lifecycle.mjs';
export { StickerError, STICKER_PROFILE, isMonoOggOpus };
export { listEffects, effectCatalogue } from './catalogue.mjs';
export { resourceManifest } from './resources.mjs';
export { validateStickerJob } from './planner.mjs';

const localRequirements = ['canvas2d','encode:image/webp',...['image/png','image/jpeg','image/gif','image/webp'].map(mime=>`decode:${mime}`),...['image/png','image/gif','image/webp'].map(mime=>`animation:${mime}`),...['invert','grayscale','stereo','dilate','erode','bayer'].map(name=>`kernel:${name}`),'font:sans','font:serif','font:mono'];

export function createStickerRuntime(options = {}) {
  const node = typeof process !== 'undefined' && !!process.versions?.node;
  const { resultCacheBytes } = options;
  if (resultCacheBytes !== undefined && !(Number.isSafeInteger(resultCacheBytes) && resultCacheBytes >= 0)) throw new StickerError('INVALID_OPTIONS', 'resultCacheBytes must be a whole number of bytes.');
  // The cache outlives the idle host, so a repeated job stays ready after the renderers are released.
  const cache = resultCacheBytes && globalThis.crypto?.subtle ? createResultCache(resultCacheBytes) : undefined;
  return manageStickerRuntime(() => {
    const browser = options.browser || (!node ? createBrowserBackend() : undefined);
    let standalone;
    async function create(input, job) {
      const render = source => renderSticker(source, job, {
        browser, standalone: { available: node, requirements: localRequirements },
        getStandalone() {
          standalone ??= import('./library.mjs').then(({ createLibraryBackend }) =>
            createLibraryBackend({ cacheDirectory: options.cacheDirectory, offline: options.offline }))
            .catch(error => { standalone = undefined; throw error; });
          return standalone;
        },
      });
      try { return await render(input); }
      catch (error) {
        // A video the browser cannot decode, such as HEVC, is converted once with the system's ffmpeg.
        if (!node || error?.code !== 'VIDEO_UNDECODABLE') throw error;
        const { convertVideo } = await import('./ffmpeg.mjs');
        const { bytes } = await resolveInput(input, job ?? {});
        return render(await convertVideo(bytes, { signal: job?.signal }));
      }
    }
    return {
      async createSticker(input, job = {}) {
        // A caller that follows progress needs a real render.
        if (!cache || job.onProgress) return create(input, job);
        const started = performance.now();
        normalizeJob(job);
        // The key and the render have to agree, so neither sees a later change to the caller's options or file.
        const { signal, audio, ...rest } = job;
        const fixed = { ...structuredClone(rest), signal, audio };
        const plan = normalizeJob(fixed);
        const { bytes } = await resolveInput(input, plan);
        if (audio !== undefined && typeof audio !== 'boolean') fixed.audio = (await resolveAudio(audio, plan)).bytes;
        const key = await stickerKey(bytes, fixed.audio instanceof Uint8Array ? fixed.audio : undefined, plan);
        abortIfRequested(signal);
        const cached = cache.get(key);
        if (cached) return Object.freeze({ ...cached, author: plan.author, pack: plan.pack, elapsedMs: performance.now() - started });
        const result = await create(bytes, fixed);
        cache.set(key, result);
        return result;
      },
      async convertAudio(input, options = {}) {
        if (!cache) return convertSound(input, options, browser);
        const { bytes } = await resolveAudio(input, options);
        if (isMonoOggOpus(bytes)) return convertSound(bytes, options, browser);
        const key = await audioKey(bytes, options);
        abortIfRequested(options.signal);
        const cached = cache.get(key);
        if (cached) return cached;
        const result = await convertSound(bytes, options, browser);
        cache.set(key, result);
        return result;
      },
      async dispose() {
        await Promise.all([browser !== options.browser ? browser?.dispose() : undefined, standalone?.then(backend => backend.dispose())]);
      },
    };
  }, node && !options.browser ? 2 : 1, () => { cache?.clear(); return options.browser?.dispose(); });
}
let defaultRuntime;
export async function createSticker(input, job) { defaultRuntime ??= createStickerRuntime(); return defaultRuntime.createSticker(input, job); }
export async function disposeStickerRuntime() { const runtime = defaultRuntime; defaultRuntime = undefined; await runtime?.dispose(); }
