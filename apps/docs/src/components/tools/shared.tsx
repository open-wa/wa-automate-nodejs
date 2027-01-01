import { mediaCopy } from './media-copy';
import { useLocale } from '@/lib/ui-strings';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ClipboardCopy, Download, LoaderCircle, Upload } from 'lucide-react';

export function Workspace({ children }: { children: ReactNode }) {
  return <div className="tool-workspace">{children}</div>;
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="tool-panel"><h2>{title}</h2>{children}</section>;
}

export function FileField({ label, accept, value, onChange }: {
  label: string;
  accept: string;
  value: File | null;
  onChange: (file: File | null) => void;
}) {
  const copy = mediaCopy[useLocale()];
  return (
    <label className="tool-file">
      <span className="tool-file-icon"><Upload aria-hidden size={20} /></span>
      <span><strong>{label}</strong><small>{value?.name ?? copy.chooseFile}</small></span>
      <input type="file" accept={accept} onChange={(event) => {
        if (event.target.files?.[0]) onChange(event.target.files[0]);
        event.target.value = '';
      }} />
    </label>
  );
}

export function RunButton({ label, running, disabled }: { label: string; running?: boolean; disabled?: boolean }) {
  const copy = mediaCopy[useLocale()];
  return <button type="submit" className="tool-button tool-primary" disabled={disabled || running}>
    {running && <LoaderCircle className="animate-spin" aria-hidden size={17} />}
    {running ? copy.working : label}
  </button>;
}

export function ToolError({ error }: { error?: string }) {
  return error ? <p className="tool-error" role="alert">{error}</p> : null;
}

export function CopyButton({ value, label = 'Copy', onCopied }: { value: string; label?: string; onCopied?: () => void }) {
  const copy = mediaCopy[useLocale()];
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  useEffect(() => setStatus('idle'), [value]);
  return (
    <div>
      <button className="tool-button" type="button" onClick={async () => {
        try { await navigator.clipboard.writeText(value); setStatus('copied'); }
        catch { setStatus('error'); return; }
        onCopied?.();
      }}>
        {status === 'copied' ? <Check aria-hidden size={16} /> : <ClipboardCopy aria-hidden size={16} />}
        {status === 'copied' ? copy.copied : label}
      </button>
      {status === 'error' && <p role="status">{copy.copyFailed}</p>}
    </div>
  );
}

export function DownloadButton({ label, href, filename, onClick }: { label: string; href: string; filename: string; onClick?: () => void }) {
  return <a className="tool-button tool-primary" href={href} download={filename} onClick={onClick}><Download aria-hidden size={16} />{label}</a>;
}

export function useBlobUrl(blob?: Blob) {
  const [current, setCurrent] = useState<{ blob: Blob; url: string }>();
  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    setCurrent({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return current?.blob === blob ? current?.url ?? '' : '';
}

export function useToolJob<T>() {
  const active = useRef<AbortController | null>(null);
  const [state, setState] = useState<{ result?: T; error?: string; running?: boolean }>({});
  useEffect(() => () => active.current?.abort(), []);
  const reset = () => {
    active.current?.abort();
    setState({});
  };
  const run = async (work: (signal: AbortSignal) => Promise<T>) => {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setState({ running: true });
    try {
      const result = await work(controller.signal);
      if (!controller.signal.aborted) setState({ result });
    } catch (error) {
      if (!controller.signal.aborted) setState({ error: error instanceof Error ? error.message : 'Try again with a different input.' });
    }
  };
  return { ...state, reset, run };
}
