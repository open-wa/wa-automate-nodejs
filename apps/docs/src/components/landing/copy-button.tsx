import { useEffect, useRef, useState } from 'react';
import { Check, type LucideIcon } from 'lucide-react';

export function CopyButton({ value, label, className, icon: Icon, onCopied, text }: {
  value: string;
  label: string;
  className: string;
  icon?: LucideIcon;
  onCopied?: () => void;
  text?: { copy: string; copied: string; failed: string };
}) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timeout = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timeout.current), []);

  async function copy() {
    window.clearTimeout(timeout.current);
    try {
      await navigator.clipboard.writeText(value);
      setState('copied');
      onCopied?.();
    } catch {
      setState('failed');
    }
    timeout.current = window.setTimeout(() => setState('idle'), 1800);
  }

  const status = state === 'copied' ? (text?.copied ?? 'Copied') : state === 'failed' ? (text?.failed ?? 'Clipboard unavailable') : '';
  return (
    <>
      <button type="button" className={className} aria-label={label} onClick={copy}>
        {Icon && (state === 'copied' ? <Check size={15} aria-hidden="true" /> : <Icon size={15} aria-hidden="true" />)}
        {(!Icon || text) && <span>{status || text?.copy || label}</span>}
      </button>
      <span className="sr-only" role="status">{status}</span>
    </>
  );
}
