import { useEffect, useMemo, useRef, useState } from 'react';
import { zipSync, strToU8 } from 'fflate';
import type { StickerAudio, StickerResult } from '@open-wa/stickers';
import { parseWebp } from '@open-wa/stickers/webp';
import { useGrowthMetricsEnabled } from '@/components/growth-metrics-preference';
import { recordGrowthEvent } from '@/lib/growth-metrics';
import { localizePath } from '@/lib/i18n';
import { useLocale, useUiStrings } from '@/lib/ui-strings';
import {
  CopyButton, DownloadButton, FileField, Panel, RunButton, ToolError, Workspace, useBlobUrl, useToolJob,
} from './shared';

const imageFormats = 'image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm';
const audioFormats = 'audio/*,.ogg,.opus,.m4a,.mp3,.wav,.flac,.aac';
const maxUploadBytes = 20 * 1024 * 1024;

function checkFile(file: File) {
  if (!file.size || file.size > maxUploadBytes) throw new Error('Choose a file between 1 byte and 20 MB.');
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
  const ar = useLocale() === 'ar';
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
      <canvas ref={canvas} width={result.width} height={result.height} hidden={!showFrames} aria-label={ar ? 'معاينة الملصق المتحرك' : 'Rendered sticker animation'} />
      {!showFrames && imageUrl && <img src={imageUrl} alt={ar ? 'معاينة ملصق واتساب' : 'Rendered WhatsApp sticker'} />}
    </div>
    {audioUrl && <audio ref={player} src={audioUrl} controls preload="metadata" aria-label={ar ? 'معاينة صوت الملصق' : 'Sticker sound preview'} />}
  </>;
}

function soundExample(audioName: string) {
  return `import { create } from '@open-wa/wa-automate';

const to = Bun.env.WA_CHAT_ID;
if (!to) throw new Error('Set WA_CHAT_ID to a chat you control.');

const client = await create({ licenseKey: Bun.env.WA_LICENSE_KEY });
try {
  const id = await client.sendSticker(to, './sticker.webp', { audio: './${audioName}' });
  console.log(id);
} finally {
  await client.stop();
}
`;
}

function SoundResult({ result }: { result: StickerResult }) {
  const locale = useLocale();
  const ar = locale === 'ar';
  const t = useUiStrings().tools;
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
      'README.txt': strToU8('Install Bun, unzip the files and run bun add @open-wa/wa-automate in the extracted folder. Set WA_CHAT_ID to the ID of an existing chat you control. To start a new chat, also set WA_LICENSE_KEY to a key that covers new chats for the sending number. Run bun send.ts to send the sticker. For Node.js, see https://openwa.dev/docs/guides/media#send-a-sound-sticker'),
    });
    return new Blob([new Uint8Array(bytes)], { type: 'application/zip' });
  }, [audio, audioName, result.bytes]);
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
      [ar ? 'الأبعاد' : 'Size', `${result.width} × ${result.height}`],
      [ar ? 'حجم الملف' : 'File size', sizeLabel(result.bytes.length)],
      [ar ? 'عدد الإطارات' : 'Frames', String(result.frames)],
      [ar ? 'مدة الحركة' : 'Animation', result.animated ? `${result.durationMs / 1000} s` : ar ? 'صورة ثابتة' : 'Still image'],
    ]} />
    <div className="tool-actions">
      {imageUrl && <DownloadButton href={imageUrl} filename="sticker.webp" label={ar ? 'الملصق' : 'Sticker'} />}
      {audioUrl && <DownloadButton href={audioUrl} filename={audioName} label={ar ? 'الصوت' : 'Audio'} />}
      <CopyButton value={soundExample(audioName)} label={ar ? 'نسخ مثال Bun' : 'Copy Bun example'} />
      {zip && <DownloadButton href={zip} filename="openwa-sound-sticker.zip" label={ar ? 'تنزيل ملف ZIP' : 'Download ZIP'} />}
      {zip && <a className="tool-button" onClick={recordExample} href={localizePath(ar ? '/docs/build/sound-sticker-reply' : '/docs/guides/media#send-a-sound-sticker', locale)}>{ar ? 'برمجة الرد التلقائي' : t.sendSticker}</a>}
    </div>
  </>;
}

export function SoundStickerStudio() {
  const ar = useLocale() === 'ar';
  const [image, setImage] = useState<File | null>(null);
  const [audio, setAudio] = useState<File | null>(null);
  const [fps, setFps] = useState('');
  const job = useToolJob<StickerResult>();

  return (
    <Workspace>
      <Panel title={ar ? 'أضف ملفاتك' : 'Add your media'}>
        <form className="tool-form" onSubmit={(event) => {
          event.preventDefault();
          if (!image || !audio) return;
          void job.run(async (signal) => {
            checkFile(image);
            checkFile(audio);
            const { createBrowserStickerRuntime } = await import('@open-wa/stickers/browser');
            const runtime = createBrowserStickerRuntime();
            try {
              return await runtime.createSticker(image, { audio, ...(fps ? { fps: Number(fps) } : {}), signal });
            } finally { await runtime.dispose(); }
          });
        }}>
          <FileField label={ar ? 'صورة أو ملف GIF أو WebP أو فيديو' : 'Image, GIF, WebP, or video'} accept={imageFormats} value={image} onChange={(value) => { setImage(value); job.reset(); }} />
          <FileField label={ar ? 'مقطع صوتي' : 'Sound clip'} accept={audioFormats} value={audio} onChange={(value) => { setAudio(value); job.reset(); }} />
          <label className="tool-field">{ar ? 'عدد الإطارات في الثانية (اختياري)' : 'Frame rate (optional)'}
            <input type="number" min="1" max="30" placeholder={ar ? 'الاحتفاظ بالتوقيت الأصلي' : 'Keep source timing'} value={fps} onChange={(event) => { setFps(event.target.value); job.reset(); }} />
          </label>
          <RunButton label={ar ? 'إنشاء ملصق بصوت' : 'Make sound sticker'} running={job.running} disabled={!image || !audio} />
          <ToolError error={job.error} />
        </form>
      </Panel>
      <Panel title={ar ? 'المعاينة والتنزيل' : 'Preview and export'}>
        {job.result ? <SoundResult key={job.result.elapsedMs} result={job.result} /> :
          <p className="tools-empty" role="status">{ar
            ? (job.running ? 'جارٍ تجهيز الملصق والصوت…' : 'اختر صورة ومقطعًا صوتيًا لمعاينة الملصق.')
            : job.running ? 'Rendering the sticker and preparing its audio…' : 'Choose an image and a sound clip to preview your sticker.'}</p>}
      </Panel>
    </Workspace>
  );
}

export function WebpInspector() {
  const [file, setFile] = useState<File | null>(null);
  const job = useToolJob<ReturnType<typeof parseWebp> & { bytes: number; delays: number[]; limits: string[] }>();
  const url = useBlobUrl(file ?? undefined);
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

export function VoiceNoteConverter() {
  const locale = useLocale();
  const ar = locale === 'ar';
  const [file, setFile] = useState<File | null>(null);
  const job = useToolJob<StickerAudio>();
  const blob = useMemo(() => job.result && new Blob([new Uint8Array(job.result.bytes)], { type: job.result.mime }), [job.result]);
  const url = useBlobUrl(blob);
  return (
    <Workspace>
      <Panel title={ar ? 'اختر ملفًا صوتيًا' : 'Choose an audio file'}>
        <form className="tool-form" onSubmit={(event) => {
          event.preventDefault();
          if (!file) return;
          void job.run(async (signal) => {
            checkFile(file);
            const { createBrowserStickerRuntime } = await import('@open-wa/stickers/browser');
            const runtime = createBrowserStickerRuntime();
            try { return await runtime.convertAudio(file, { maxSeconds: 600, maxBytes: 4_000_000, bitrate: 48_000, signal }); }
            finally { await runtime.dispose(); }
          });
        }}>
          <FileField label={ar ? 'ملف صوتي' : 'Audio file'} accept={audioFormats} value={file} onChange={(value) => { setFile(value); job.reset(); }} />
          <RunButton label={ar ? 'تحويل إلى Ogg Opus' : 'Convert to Ogg Opus'} disabled={!file} running={job.running} />
          <ToolError error={job.error} />
        </form>
      </Panel>
      <Panel title={ar ? 'رسالة صوتية' : 'Voice note'}>
        {job.result && url ? <>
          <audio controls src={url} preload="metadata" aria-label={ar ? 'الرسالة الصوتية بعد التحويل' : 'Converted voice note'} />
          <Facts values={ [[ar ? 'الصيغة' : 'Format', 'Mono Ogg Opus · 48 kHz'], [ar ? 'حجم الملف' : 'File size', sizeLabel(job.result.bytes.length)]] } />
          <div><DownloadButton href={url} filename="voice-note.ogg" label={ar ? 'تنزيل الرسالة الصوتية' : 'Download voice note'} /></div>
          <p><a
            href={localizePath('/docs/build/send-voice-note', locale)}
            onClick={() => recordGrowthEvent({ event: 'guide_next_step_click', source: 'voice_converter', target: 'voice_note', locale })}
          >{{
            en: 'Send a voice note with open-wa',
            ar: 'إرسال رسالة صوتية باستخدام open-wa',
            id: 'Kirim pesan suara dengan open-wa',
            es: 'Envía una nota de voz con open-wa',
            'pt-br': 'Envie uma mensagem de voz com open-wa',
          }[locale]}</a></p>
        </> : <p className="tools-empty" role="status">{ar
          ? (job.running ? 'جارٍ تحويل الصوت…' : 'سيظهر الملف هنا للاستماع إليه وتنزيله.')
          : job.running ? 'Converting your audio…' : 'Your converted audio and download will appear here.'}</p>}
      </Panel>
    </Workspace>
  );
}
