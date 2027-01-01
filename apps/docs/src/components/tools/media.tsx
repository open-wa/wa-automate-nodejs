import { mediaCopy } from './media-copy';
import { studioCopy } from './studio-copy';
import { voiceNoteCopy } from './voice-note-copy';
import { MediaPackExport } from './media-pack-export';
import { useEffect, useMemo, useRef, useState } from 'react';
import { zipSync, strToU8 } from 'fflate';
import type { StickerAudio, StickerResult } from '@open-wa/stickers';
import { parseWebp } from '@open-wa/stickers/webp';
import { useGrowthMetricsEnabled } from '@/components/growth-metrics-preference';
import { recordGrowthEvent } from '@/lib/growth-metrics';
import { localizePath, type Locale } from '@/lib/i18n';
import { useLocale, useUiStrings } from '@/lib/ui-strings';
import {
  CopyButton, DownloadButton, FileField, Panel, RunButton, ToolError, Workspace, useBlobUrl, useToolJob,
} from './shared';

const imageFormats = 'image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm';
const audioFormats = 'audio/*,.ogg,.opus,.m4a,.mp3,.wav,.flac,.aac';
const maxUploadBytes = 20 * 1024 * 1024;

function checkFile(file: File, message = mediaCopy.en.sizeError) {
  if (!file.size || file.size > maxUploadBytes) throw new Error(message);
}

function frameDurations(bytes: Uint8Array) {
  return parseWebp(bytes).chunks.filter((chunk) => chunk.id === 'ANMF')
    .map(({ data }) => data[12] | (data[13] << 8) | (data[14] << 16));
}

function Facts({ values }: { values: [string, string][] }) {
  return <dl className="tool-facts">{values.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>;
}

const sizeLabel = (size: number) => `${new Intl.NumberFormat('en', { maximumFractionDigits: 1 }).format(size / 1000)} kB`;

type PreviewDecoder = {
  tracks: { ready: Promise<unknown> };
  decode: (options: { frameIndex: number }) => Promise<{ image: VideoFrame }>;
  close: () => void;
};

function StickerPlayback({ result, audioUrl, imageUrl }: { result: StickerResult; audioUrl: string; imageUrl: string }) {
  const copy = mediaCopy[useLocale()];
  const canvas = useRef<HTMLCanvasElement>(null);
  const player = useRef<HTMLAudioElement>(null);
  const [showFrames, setShowFrames] = useState(false);

  useEffect(() => {
    const Decoder = (globalThis as typeof globalThis & {
      ImageDecoder?: new (options: { data: BufferSource; type: string; preferAnimation: boolean }) => PreviewDecoder;
    }).ImageDecoder;
    const audio = player.current;
    const context = canvas.current?.getContext('2d');
    if (!Decoder || !audio || !context || !result.animated || !audioUrl) return;

    const ends: number[] = [];
    let duration = 0;
    for (const delay of frameDurations(result.bytes)) { duration += delay; ends.push(duration); }
    if (!duration) return;

    const decoder = new Decoder({ data: new Uint8Array(result.bytes), type: 'image/webp', preferAnimation: true });
    let disposed = false;
    let pending = false;
    let ready = false;
    let previous = -1;
    let frame = 0;

    const draw = async () => {
      if (!ready || pending || disposed) return;
      const time = audio.ended ? Math.min(audio.currentTime * 1000, duration - 1) : (audio.currentTime * 1000) % duration;
      const index = ends.findIndex((end) => end > time);
      if (index < 0 || index === previous) return;
      pending = true;
      try {
        const { image } = await decoder.decode({ frameIndex: index });
        if (!disposed) {
          context.clearRect(0, 0, result.width, result.height);
          context.drawImage(image, 0, 0, result.width, result.height);
          previous = index;
          setShowFrames(true);
        }
        image.close();
      } catch {
        if (!disposed) setShowFrames(false);
      } finally {
        pending = false;
      }
    };

    const update = () => {
      void draw();
      if (!disposed && !audio.paused && !audio.ended) frame = requestAnimationFrame(update);
    };
    const refresh = () => { cancelAnimationFrame(frame); update(); };

    void decoder.tracks.ready.then(() => { ready = true; refresh(); }).catch(() => {});
    for (const event of ['play', 'pause', 'seeked', 'ended']) audio.addEventListener(event, refresh);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      for (const event of ['play', 'pause', 'seeked', 'ended']) audio.removeEventListener(event, refresh);
      decoder.close();
    };
  }, [result, audioUrl]);

  return <>
    <div className="tool-preview">
      <canvas ref={canvas} width={result.width} height={result.height} hidden={!showFrames} aria-label={copy.animationAlt} />
      {!showFrames && imageUrl && <img src={imageUrl} alt={copy.imageAlt} />}
    </div>
    {audioUrl && <audio ref={player} src={audioUrl} controls preload="metadata" aria-label={copy.previewAlt} />}
  </>;
}

function soundExample(audioName: string) {
  return `import { create } from '@open-wa/wa-automate';

const to = Bun.env.WA_CHAT_ID;
if (!to || to.includes('<')) throw new Error('Set WA_CHAT_ID to a chat you control.');

const client = await create({ licenseKey: Bun.env.WA_LICENSE_KEY });
try {
  const id = await client.sendSticker(to, './sticker.webp', { audio: './${audioName}' });
  console.log(id);
} finally {
  await client.stop();
}
`;
}

// Uses the same default session as send.ts, so the account is linked once for both.
function replyExample(audioName: string, ready: string) {
  return `import { create } from '@open-wa/wa-automate';

const client = await create();
await client.onMessage(async (message) => {
  if (message.fromMe || message.isGroupMsg || message.type !== 'chat') return;
  if (!/@(c\\.us|lid)$/.test(message.from)) return;
  if (message.body.trim().toUpperCase() !== 'STICKER') return;
  try {
    await client.sendSticker(message.from, './sticker.webp', {
      audio: './${audioName}',
      quotedMsgId: message.id,
    });
  } catch (error) {
    console.error('Check the chat before sending again.', error);
  }
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    void client.stop(signal).catch(console.error);
  });
}
console.log(${JSON.stringify(ready)});
`;
}

const install = 'bun add @open-wa/wa-automate';
const chatSetting = 'WA_CHAT_ID=<number>@c.us';
const bunDocs = 'https://bun.sh/docs/installation';
const replyGuide = '/docs/build/sound-sticker-reply';
const sendGuide = '/docs/guides/media#send-a-sound-sticker';
const pricing = '/docs/licensing/pricing#paid-license-options';

function studioReadme(locale: Locale, audioName: string) {
  const copy = studioCopy[locale];
  const guide = (path: string) => 'https://openwa.dev' + localizePath(path, locale);
  return [
    copy.title, 'sticker.webp + ' + audioName, copy.private,
    '', copy.install + ' ' + bunDocs, copy.extract, install, copy.link,
    '', copy.reply, copy.trigger, 'bun reply.ts', copy.tryIt, guide(replyGuide),
    '', copy.send, copy.recipient, copy.chat, chatSetting, 'bun send.ts', guide(sendGuide),
    '', copy.free, copy.paid, 'WA_LICENSE_KEY=<key>', guide(pricing),
    '', copy.note, '',
  ].join('\n');
}

// The ZIP always includes both scripts. Choosing a use case changes only the instructions.
function AutomationSteps({ zip, onExample }: { zip: string; onExample: () => void }) {
  const locale = useLocale();
  const copy = studioCopy[locale];
  const t = useUiStrings().tools;
  const [setup, setSetup] = useState<'reply' | 'send'>('reply');
  const reply = setup === 'reply';
  const commands = install + '\nbun ' + setup + '.ts';
  const track = (event: 'studio_zip_click' | 'studio_command_copy') =>
    recordGrowthEvent({ event, source: 'sound_studio', setup, locale });

  return (
    <section className="tool-next" aria-labelledby="studio-next-step">
      <h3 id="studio-next-step">{copy.title}</h3>
      <div className="tools-filter" role="group" aria-labelledby="studio-next-step">
        {(['reply', 'send'] as const).map((mode) => (
          <button key={mode} type="button" aria-pressed={setup === mode} onClick={() => setSetup(mode)}>
            {copy[mode]}
          </button>
        ))}
      </div>
      <p aria-live="polite">{reply ? copy.trigger : copy.recipient} {copy.free}</p>
      <ol>
        <li>
          {zip && <DownloadButton href={zip} filename="openwa-sound-sticker.zip" label={copy.download} onClick={() => track('studio_zip_click')} />}
          <p>{copy.extract}</p>
        </li>
        {!reply && <li>
          <p>{copy.chat}</p>
          <pre dir="ltr"><code>{chatSetting}</code></pre>
        </li>}
        <li>
          <p><a href={bunDocs} target="_blank" rel="noopener">{copy.install}</a>. {copy.run}</p>
          <pre dir="ltr"><code>{commands}</code></pre>
          <CopyButton value={commands} label={copy.copy} onCopied={() => track('studio_command_copy')} />
        </li>
        <li><p>{copy.link} {reply && copy.tryIt}</p></li>
      </ol>
      <p><a
        href={localizePath(reply ? replyGuide : sendGuide, locale)}
        target="_blank"
        rel="noopener"
        onClick={() => {
          onExample();
          recordGrowthEvent({ event: 'guide_next_step_click', source: 'sound_studio', target: reply ? 'sticker_reply' : 'media', locale });
        }}
      >{reply ? copy.guide : t.sendSticker} {copy.newTab}</a></p>
      {!reply && <p>{copy.paid} <a
        href={localizePath(pricing, locale)}
        target="_blank"
        rel="noopener"
        onClick={() => recordGrowthEvent({ event: 'guide_next_step_click', source: 'sound_studio', target: 'pricing', locale })}
      >{copy.pricing} {copy.newTab}</a></p>}
      <p>{copy.private}</p>
    </section>
  );
}

function SoundResult({ result }: { result: StickerResult }) {
  const locale = useLocale();
  const copy = mediaCopy[locale];
  const audio = result.audio;
  const audioName = audio?.mime === 'audio/mp4' ? 'sound.m4a' : 'sound.ogg';
  const image = useMemo(() => new Blob([new Uint8Array(result.bytes)], { type: result.mime }), [result]);
  const clip = useMemo(() => audio && new Blob([new Uint8Array(audio.bytes)], { type: audio.mime }), [audio]);
  const imageUrl = useBlobUrl(image);
  const audioUrl = useBlobUrl(clip);
  const archive = useMemo(() => {
    if (!audio) return;
    const bytes = zipSync({
      'sticker.webp': result.bytes,
      [audioName]: audio.bytes,
      'send.ts': strToU8(soundExample(audioName)),
      'reply.ts': strToU8(replyExample(audioName, studioCopy[locale].ready)),
      'README.txt': strToU8(studioReadme(locale, audioName)),
    });
    return new Blob([new Uint8Array(bytes)], { type: 'application/zip' });
  }, [audio, audioName, locale, result.bytes]);
  const zip = useBlobUrl(archive);
  const enabled = useGrowthMetricsEnabled();
  const shown = useRef(false);
  const opened = useRef(false);

  useEffect(() => {
    if (!enabled || !zip || shown.current) return;
    shown.current = true;
    recordGrowthEvent({ event: 'studio_result', source: 'sound_studio', locale });
  }, [enabled, zip, locale]);

  function recordExample() {
    if (!enabled || !shown.current || opened.current) return;
    opened.current = true;
    recordGrowthEvent({ event: 'studio_example_click', source: 'sound_studio', locale });
  }

  return <>
    <StickerPlayback result={result} audioUrl={audioUrl} imageUrl={imageUrl} />
    <Facts values={[
      [copy.size, `${result.width} × ${result.height}`],
      [copy.fileSize, sizeLabel(result.bytes.length)],
      [copy.frames, String(result.frames)],
      [copy.animation, result.animated ? `${result.durationMs / 1000} s` : copy.still],
    ]} />
    <div className="tool-actions">
      {imageUrl && <DownloadButton href={imageUrl} filename="sticker.webp" label={copy.sticker} />}
      {audioUrl && <DownloadButton href={audioUrl} filename={audioName} label={copy.audio} />}
      <CopyButton value={soundExample(audioName)} label={copy.copyExample} />
    </div>
    <AutomationSteps zip={zip} onExample={recordExample} />
    <MediaPackExport source={{ kind: 'sticker', file: result.bytes, audio }} defaultName="welcome" />
  </>;
}

export function SoundStickerStudio() {
  const copy = mediaCopy[useLocale()];
  const [image, setImage] = useState<File | null>(null);
  const [audio, setAudio] = useState<File | null>(null);
  const [fps, setFps] = useState('');
  const job = useToolJob<StickerResult>();

  return (
    <Workspace>
      <Panel title={copy.addMedia}>
        <form className="tool-form" onSubmit={(event) => {
          event.preventDefault();
          if (!image || !audio) return;
          void job.run(async (signal) => {
            checkFile(image, copy.sizeError);
            checkFile(audio, copy.sizeError);
            const { createBrowserStickerRuntime } = await import('@open-wa/stickers/browser');
            const runtime = createBrowserStickerRuntime();
            try {
              return await runtime.createSticker(image, { audio, ...(fps ? { fps: Number(fps) } : {}), signal });
            } finally { await runtime.dispose(); }
          });
        }}>
          <FileField label={copy.image} accept={imageFormats} value={image} onChange={(value) => { setImage(value); job.reset(); }} />
          <FileField label={copy.sound} accept={audioFormats} value={audio} onChange={(value) => { setAudio(value); job.reset(); }} />
          <label className="tool-field">{copy.frameRate}
            <input type="number" min="1" max="30" placeholder={copy.keepTiming} value={fps} onChange={(event) => { setFps(event.target.value); job.reset(); }} />
          </label>
          <RunButton label={copy.makeSticker} running={job.running} disabled={!image || !audio} />
          <ToolError error={job.error} />
        </form>
      </Panel>
      <Panel title={copy.exportMedia}>
        {job.result ? <SoundResult key={job.result.elapsedMs} result={job.result} /> :
          <p className="tools-empty" role="status">{job.running ? copy.rendering : copy.emptySticker}</p>}
      </Panel>
    </Workspace>
  );
}

export function WebpInspector() {
  const [file, setFile] = useState<File | null>(null);
  const job = useToolJob<ReturnType<typeof parseWebp> & { bytes: number; delays: number[]; limits: string[] }>();
  const url = useBlobUrl(file && file.size <= maxUploadBytes ? file : undefined);
  const result = job.result;
  return (
    <Workspace>
      <Panel title="Choose an animated WebP">
        <form className="tool-form" onSubmit={(event) => {
          event.preventDefault();
          if (!file) return;
          void job.run(async () => {
            checkFile(file);
            const data = new Uint8Array(await file.arrayBuffer());
            const info = parseWebp(data);
            const { STICKER_PROFILE: profile } = await import('@open-wa/stickers/browser');
            const sizeLimit = info.animated ? profile.maxAnimatedBytes : profile.maxStaticBytes;
            const limits = [
              info.width !== profile.width || info.height !== profile.height ? 'Sticker output must be 512 × 512 pixels.' : '',
              info.frames > profile.maxFrames ? `The animation exceeds ${profile.maxFrames} frames.` : '',
              info.durationMs > profile.maxDurationMs ? `The animation exceeds ${profile.maxDurationMs / 1000} seconds.` : '',
              file.size + profile.metadataReserveBytes > sizeLimit ? `The sticker exceeds the ${sizeLabel(sizeLimit)} budget with metadata reserved.` : '',
            ].filter(Boolean);
            return { ...info, bytes: file.size, delays: frameDurations(data), limits };
          });
        }}>
          <FileField label="WebP file" accept="image/webp,.webp" value={file} onChange={(value) => { setFile(value); job.reset(); }} />
          <RunButton label="Inspect WebP" running={job.running} disabled={!file} />
          <ToolError error={job.error} />
        </form>
        {result && url && <div className="tool-preview"><img src={url} alt="Selected WebP" /></div>}
      </Panel>
      <Panel title="File details">
        {result ? <>
          <Facts values={[
            ['Dimensions', `${result.width} × ${result.height}`],
            ['File size', sizeLabel(result.bytes)],
            ['Frames', String(result.frames)],
            ['Duration', result.animated ? `${result.durationMs} ms` : 'Still image'],
          ]} />
          <h3>WhatsApp sticker limits</h3>
          {result.limits.length ? <ul>{result.limits.map((issue) => <li key={issue}>{issue}</li>)}</ul> : <p>Dimensions, frame count, duration, and size fit the open-wa sticker limits.</p>}
          {result.delays.length > 0 && <div className="tool-frame-table"><table>
            <thead><tr><th scope="col">Frame</th><th scope="col">Duration (ms)</th></tr></thead>
            <tbody>{result.delays.map((delay, index) => <tr key={index}><td>{index + 1}</td><td>{delay}</td></tr>)}</tbody>
          </table></div>}
        </> : <p className="tools-empty" role="status">Inspect a WebP to see dimensions, file size, and each frame duration.</p>}
      </Panel>
    </Workspace>
  );
}

/** Name the download after the source file, without replacing it. The name also goes in the example's quoted path. */
function voiceNoteFilename(name: string) {
  const base = name.replace(/\.[^.]*$/, '').replace(/[^\p{L}\p{M}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '');
  return base ? `${Array.from(base).slice(0, 55).join('')}-voice-note.ogg` : 'voice-note.ogg';
}

function voiceNoteExample(filename: string) {
  return `import { create } from '@open-wa/wa-automate';

const to = Bun.env.WA_CHAT_ID;
if (!to || !/@(c\\.us|lid|g\\.us)$/.test(to)) throw new Error('Set WA_CHAT_ID');

const client = await create({ sessionId: 'voice' });
try {
  await client.sendPtt(to, './${filename}');
  console.log('Voice note submitted');
} finally {
  await client.stop();
}
`;
}

function voiceNoteError(cause: unknown, copy: (typeof voiceNoteCopy)['en']) {
  const { code, detail } = (cause ?? {}) as { code?: string; detail?: { reason?: string } };
  if (detail?.reason === 'AUDIO_TOO_LONG') return copy.tooLong;
  if (detail?.reason === 'AUDIO_UNREADABLE') return copy.unreadable;
  if (code === 'AUDIO_UNAVAILABLE' || detail?.reason === 'AUDIO_UNSUPPORTED') return copy.unsupported;
  return copy.failed;
}

function lengthLabel(durationMs: number) {
  const seconds = Math.max(1, Math.round(durationMs / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function VoiceNoteConverter() {
  const locale = useLocale();
  const copy = mediaCopy[locale];
  const voice = voiceNoteCopy[locale];
  const [file, setFile] = useState<File | null>(null);
  const job = useToolJob<StickerAudio>();
  const blob = useMemo(() => job.result && new Blob([new Uint8Array(job.result.bytes)], { type: job.result.mime }), [job.result]);
  const url = useBlobUrl(blob);
  const originalUrl = useBlobUrl(file && file.size <= maxUploadBytes ? file : undefined);
  const filename = voiceNoteFilename(file?.name ?? '');
  return (
    <Workspace>
      <Panel title={copy.chooseAudio}>
        <form className="tool-form" onSubmit={(event) => {
          event.preventDefault();
          if (!file) return;
          void job.run(async (signal) => {
            checkFile(file, copy.sizeError);
            try {
              const { createBrowserStickerRuntime } = await import('@open-wa/stickers/browser');
              const runtime = createBrowserStickerRuntime();
              try { return await runtime.convertAudio(file, { maxSeconds: 600, maxBytes: 4_000_000, bitrate: 48_000, signal }); }
              finally { await runtime.dispose(); }
            } catch (cause) { throw new Error(voiceNoteError(cause, voice), { cause }); }
          });
        }}>
          <FileField label={copy.audioFile} accept={audioFormats} value={file} onChange={(value) => { setFile(value); job.reset(); }} />
          <p>{voice.limits}</p>
          {file && originalUrl && <div>
            <p>{voice.original}</p>
            <audio controls src={originalUrl} preload="metadata" aria-label={voice.original} />
          </div>}
          <RunButton label={copy.convert} disabled={!file} running={job.running} />
          <ToolError error={job.error} />
        </form>
      </Panel>
      <Panel title={copy.voiceNote}>
        {job.result && file && url ? <>
          <audio controls src={url} preload="metadata" aria-label={copy.converted} />
          <Facts values={[
            [copy.format, 'Mono Ogg Opus · 48 kHz'],
            ...(job.result.durationMs !== undefined ? [[voice.length, lengthLabel(job.result.durationMs)] as [string, string]] : []),
            [voice.originalSize, sizeLabel(file.size)],
            [copy.fileSize, sizeLabel(job.result.bytes.length)],
          ]} />
          {/* The converter reports a length only for audio it converted. Mono Ogg Opus comes back as it is. */}
          {job.result.durationMs === undefined && <p>{voice.unchanged}</p>}
          <div className="tool-actions">
            <DownloadButton href={url} filename={filename} label={copy.downloadVoice} />
            <CopyButton value={voiceNoteExample(filename)} label={copy.copyExample} />
          </div>
          <p>{voice.sendNote}</p>
          <p><a
            href={localizePath('/docs/build/send-voice-note', locale)}
            onClick={() => recordGrowthEvent({ event: 'guide_next_step_click', source: 'voice_converter', target: 'voice_note', locale })}
          >{copy.sendVoice}</a></p>
          <MediaPackExport source={{ kind: 'voice', file: job.result.bytes }} defaultName="voice-note" />
        </> : <p className="tools-empty" role="status">{job.running ? copy.converting : copy.emptyVoice}</p>}
      </Panel>
    </Workspace>
  );
}
