import { createRoot } from 'react-dom/client';
import { Toaster } from 'sonner';
import { MessageStudio } from '@/components/studio/message-studio';
import './styles.css';

const root = document.getElementById('app');
if (!root) throw new Error('Message Studio mount point is missing.');

createRoot(root).render(
  <>
    {import.meta.env.DEV && <header className="border-b bg-background">
      <nav aria-label="Main" className="mx-auto flex max-w-[100rem] items-center justify-between px-4 py-3 sm:px-6">
        <a href="https://openwa.dev" className="font-semibold">open-wa</a>
        <a href="https://openwa.dev/docs/guides/interactive-messages" className="text-sm text-primary">Interactive messages guide</a>
      </nav>
    </header>}
    <main className="mx-auto max-w-[100rem] px-3 pb-3 sm:px-4">
      <MessageStudio embedded={!import.meta.env.DEV} presetId={new URLSearchParams(window.location.search).get('preset')} />
    </main>
    <Toaster />
  </>,
);
