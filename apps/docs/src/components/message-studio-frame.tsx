import { useEffect, useRef } from 'react';
import { useRouterState } from '@tanstack/react-router';

export function MessageStudioFrame() {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const search = useRouterState({ select: (state) => state.location.searchStr });
  const preset = new URLSearchParams(search).get('preset');
  const source = `/tools/message-studio-editor/${preset ? `?preset=${encodeURIComponent(preset)}` : ''}`;

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    let resize: ResizeObserver | undefined;
    const root = document.documentElement;
    const syncTheme = () => {
      frame.contentDocument?.documentElement.classList.toggle('dark', root.classList.contains('dark'));
    };

    const connect = () => {
      resize?.disconnect();
      syncTheme();
      const app = frame.contentDocument?.getElementById('app');
      if (!app) return;

      resize = new ResizeObserver(() => {
        frame.style.height = `${Math.ceil(app.getBoundingClientRect().height) + 2}px`;
        app.ownerDocument.documentElement.style.overflowY = 'hidden';
      });
      resize.observe(app);
    };

    const theme = new MutationObserver(syncTheme);
    theme.observe(root, { attributes: true, attributeFilter: ['class'] });
    frame.addEventListener('load', connect);
    connect();

    return () => {
      frame.removeEventListener('load', connect);
      resize?.disconnect();
      theme.disconnect();
    };
  }, []);

  return (
    <iframe
      ref={frameRef}
      title="WhatsApp Message Studio editor"
      src={source}
      height={740}
      className="block min-h-[36rem] w-full rounded-xl border border-border bg-background"
    />
  );
}
