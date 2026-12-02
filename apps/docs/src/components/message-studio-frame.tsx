import { useEffect, useRef } from 'react';

export function MessageStudioFrame() {
  const frameRef = useRef<HTMLIFrameElement>(null);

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
        frame.style.height = `${Math.ceil(app.getBoundingClientRect().height)}px`;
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
      src="/tools/message-studio-editor/"
      height={740}
      className="block min-h-[36rem] w-full rounded-xl border border-border bg-background"
    />
  );
}
