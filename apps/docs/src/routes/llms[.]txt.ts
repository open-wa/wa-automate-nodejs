import { createFileRoute } from '@tanstack/react-router';
import { source } from '@/lib/source';
import { llms } from 'fumadocs-core/source';
import { withLlmsPreamble } from '@/lib/homepage';

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      async GET() {
        return new Response(withLlmsPreamble(await llms(source).index('en')), {
          headers: {
            'Content-Type': 'text/plain',
          },
        });
      },
    },
  },
});
