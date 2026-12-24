/** Cached results never share buffers with a caller, so changing a returned result cannot change a later one. */
function copyResult(value) {
  return Object.freeze({
    ...value,
    bytes: new Uint8Array(value.bytes),
    ...(value.steps ? { steps: structuredClone(value.steps) } : {}),
    ...(value.audio ? { audio: Object.freeze({ ...value.audio, bytes: new Uint8Array(value.audio.bytes) }) } : {}),
  });
}

async function digest(bytes) {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), value => value.toString(16).padStart(2, '0')).join('');
}

/** Identify a sticker by its media and everything that shapes its pixels and sound. Labels, replies and callbacks do not. */
export async function stickerKey(source, sound, job) {
  const { author, pack, audio, quotedMsgId, signal, onProgress, ...rendering } = job;
  return JSON.stringify(['sticker', await digest(source), sound ? await digest(sound) : audio === true, rendering]);
}

export async function audioKey(source, { maxSeconds, maxBytes, bitrate }) {
  return JSON.stringify(['audio', await digest(source), { maxSeconds, maxBytes, bitrate }]);
}

/** Keep the most recently used finished results within a byte budget. Source media is never kept. */
export function createResultCache(maxBytes) {
  const entries = new Map();
  let total = 0;
  function remove(key) {
    const entry = entries.get(key);
    if (entry && entries.delete(key)) total -= entry.size;
  }
  return {
    get(key) {
      const entry = entries.get(key);
      if (!entry) return undefined;
      entries.delete(key);
      entries.set(key, entry);
      return copyResult(entry.value);
    },
    set(key, value) {
      const size = value.bytes.length + (value.audio?.bytes.length ?? 0);
      if (size > maxBytes) return;
      remove(key);
      while (entries.size >= 128 || total + size > maxBytes) remove(entries.keys().next().value);
      entries.set(key, { value: copyResult(value), size });
      total += size;
    },
    clear() { entries.clear(); total = 0; },
  };
}
