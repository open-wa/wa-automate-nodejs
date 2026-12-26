import { useEffect, useRef, useState } from 'react';

const origin = 'https://piko.tools';

// Only public, fictional inputs belong in an embed. Never read a session or page URL.
const examples = {
  webhook: {
    path: 'dev/json-path-tester',
    input: {
      query: '$.payload.message.body',
      source: JSON.stringify({
        event: 'message.received',
        payload: {
          message: {
            from: '447700900123@c.us',
            body: 'Hello, I need help with my order',
            type: 'chat',
          },
        },
      }, null, 2),
    },
  },
  timestamp: {
    path: 'time/unix-timestamp-converter',
    input: { value: '1763560000', unit: 'auto' },
  },
  image: {
    path: 'encode/image-to-base64',
    input: { dataUrl: true },
  },
  voice: {
    path: 'audio/opus-to-mp3',
    input: {},
  },
};

type Example = keyof typeof examples;

function ExampleFrame({ example, label }: { example: Example; label: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const { path, input } = examples[example];
  // Keep the initial theme while editing. Navigating the frame would clear its inputs.
  const [theme] = useState(() => document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  const sample = encodeURIComponent(JSON.stringify(input));

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    const measure = () => frame.contentWindow?.postMessage('piko:measure', origin);
    const resize = (event: MessageEvent) => {
      if (event.origin !== origin || event.source !== frame.contentWindow) return;
      if (event.data === 'piko:ready') return measure();
      if (event.data?.type !== 'piko:height' || !Number.isFinite(event.data.height)) return;
      frame.height = String(Math.max(240, Math.min(1000, Math.ceil(event.data.height))));
    };
    window.addEventListener('message', resize);
    frame.addEventListener('load', measure);
    measure();
    return () => {
      window.removeEventListener('message', resize);
      frame.removeEventListener('load', measure);
    };
  }, []);

  return (
    <iframe
      ref={ref}
      src={`${origin}/embed/${path}?fit=1&theme=${theme}#in=${sample}`}
      title={label}
      lang="en"
      dir="ltr"
      width="100%"
      height={540}
      loading="lazy"
      referrerPolicy="no-referrer"
      allow="clipboard-write"
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      className="m-0 block w-full border-0 border-t border-border"
    />
  );
}

export function PikoExample({ example, label }: { example: Example; label: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <details
      className="not-prose my-5 overflow-hidden rounded-xl border border-border bg-card"
      onToggle={event => { if (event.currentTarget.open) setLoaded(true); }}
    >
      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-foreground hover:bg-muted/50 focus-visible:outline-offset-[-3px]">
        {label}
      </summary>
      {loaded && <ExampleFrame key={example} example={example} label={label} />}
    </details>
  );
}
