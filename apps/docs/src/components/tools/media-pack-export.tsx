import { useEffect, useId, useRef, useState } from 'react';
import { Download, LoaderCircle, Send } from 'lucide-react';
import { recordGrowthEvent } from '@/lib/growth-metrics';
import { localizePath } from '@/lib/i18n';
import { useLocale } from '@/lib/ui-strings';
import {
  MAX_PACK_NAME, createMediaPack, dashboardOrigin, openDashboard, packFits, packNameProblem, sendPack,
  type ImportOutcome, type MediaPackSource,
} from './media-pack';
import { mediaPackCopy } from './media-pack-copy';

type ImportStatus = 'waiting' | 'blocked' | 'failed' | Exclude<ImportOutcome, 'cancelled'>;

function saveFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** Save a finished file for the openwa-media plugin, or hand it to a dashboard the visitor names. Nothing is encoded until they ask. */
export function MediaPackExport({ source, defaultName }: { source: MediaPackSource; defaultName: string }) {
  const locale = useLocale();
  const copy = mediaPackCopy[locale];
  const id = useId();
  const [name, setName] = useState(defaultName);
  const [importing, setImporting] = useState(false);
  const [address, setAddress] = useState('http://127.0.0.1:8080');
  const [agreed, setAgreed] = useState(false);
  const [status, setStatus] = useState<ImportStatus>();
  const [downloadFailed, setDownloadFailed] = useState(false);
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);

  const problem = packNameProblem(name);
  const origin = dashboardOrigin(address);
  const addressInvalid = !!address.trim() && !origin;
  const waiting = status === 'waiting';
  const [consentBefore, consentAfter] = copy.consent.split('{origin}');

  if (!packFits(source)) {
    return <section className="tool-pack"><h3>{copy.title}</h3><p>{copy.tooLarge}</p></section>;
  }

  function countTransfer(event: 'media_pack_download' | 'media_pack_sent') {
    recordGrowthEvent({ event, source: source.kind === 'voice' ? 'voice_converter' : 'sound_studio', locale });
  }

  async function download() {
    setDownloadFailed(false);
    try {
      const pack = await createMediaPack(name, source);
      saveFile(new Blob([JSON.stringify(pack)], { type: 'application/json' }), `${name}.openwa.json`);
      countTransfer('media_pack_download');
    } catch { setDownloadFailed(true); }
  }

  async function startImport() {
    if (problem || !origin || !agreed || waiting) return;
    const opened = openDashboard(origin);
    if (!opened) return setStatus('blocked');
    const controller = new AbortController();
    active.current = controller;
    setStatus('waiting');
    try {
      const outcome = await sendPack({ ...opened, origin, pack: createMediaPack(name, source), signal: controller.signal });
      if (outcome === 'sent') countTransfer('media_pack_sent');
      if (!controller.signal.aborted) setStatus(outcome === 'cancelled' ? undefined : outcome);
    } catch {
      if (outcome === 'sent') countTransfer('media_pack_sent');
      if (!controller.signal.aborted) setStatus('failed');
    }
  }

  function cancelImport() {
    active.current?.abort();
    setStatus(undefined);
  }

  return (
    <section className="tool-pack" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>{copy.title}</h3>
      <p>{copy.intro}</p>
      <div className="tool-field">
        <label htmlFor={`${id}-name`}>{copy.command}</label>
        <div className="tool-command" dir="ltr">
          <span aria-hidden>!</span>
          <input
            id={`${id}-name`}
            value={name}
            maxLength={MAX_PACK_NAME}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            disabled={waiting}
            aria-invalid={!!problem}
            aria-describedby={problem ? `${id}-name-error` : undefined}
            onChange={(event) => { setName(event.target.value.toLowerCase().replace(/^!/, '')); setStatus(undefined); }}
          />
        </div>
      </div>
      {problem && <p id={`${id}-name-error`} className="tool-error" role="alert">{problem === 'reserved' ? copy.nameReserved : copy.nameFormat}</p>}
      <div className="tool-actions">
        <button
          type="button"
          className="tool-button"
          aria-expanded={importing}
          aria-controls={`${id}-import`}
          disabled={waiting}
          onClick={() => setImporting(!importing)}
        ><Send aria-hidden size={16} />{copy.importButton}</button>
        <button type="button" className="tool-button" disabled={!!problem} onClick={() => void download()}>
          <Download aria-hidden size={16} />{copy.downloadFile}
        </button>
      </div>
      {downloadFailed && <p className="tool-error" role="alert">{copy.failed}</p>}
      <form id={`${id}-import`} className="tool-form" hidden={!importing} onSubmit={(event) => {
        event.preventDefault();
        void startImport();
      }}>
        <label className="tool-field">{copy.address}
          <input
            type="text"
            inputMode="url"
            dir="ltr"
            value={address}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            disabled={waiting}
            aria-invalid={addressInvalid}
            aria-describedby={addressInvalid ? `${id}-address-error` : undefined}
            onChange={(event) => { setAddress(event.target.value); setAgreed(false); setStatus(undefined); }}
          />
        </label>
        {addressInvalid && <p id={`${id}-address-error`} className="tool-error" role="alert">{copy.addressError}</p>}
        <label className="tool-consent">
          <input type="checkbox" checked={agreed} disabled={!origin || waiting} onChange={(event) => setAgreed(event.target.checked)} />
          <span>{consentBefore}{origin ? <bdi dir="ltr">{origin}</bdi> : copy.thisAddress}{consentAfter}</span>
        </label>
        <div className="tool-actions">
          <button type="submit" className="tool-button tool-primary" disabled={!!problem || !origin || !agreed || waiting}>
            {waiting && <LoaderCircle className="animate-spin" aria-hidden size={17} />}{copy.open}
          </button>
          {waiting && <button type="button" className="tool-button" onClick={cancelImport}>{copy.cancel}</button>}
        </div>
        <p role="status">{status ? copy[status] : ''}</p>
        <p>{copy.privacy}</p>
      </form>
      {/* A new tab, because leaving the page discards the finished file. */}
      <p>{copy.installBefore}<a href={localizePath('/docs/plugins/media', locale)} target="_blank" rel="noopener">{copy.installLink}</a></p>
    </section>
  );
}
