import { createFileRoute, notFound } from '@tanstack/react-router';
import { source } from '@/lib/source';
import { getLLMText } from '@/lib/get-llm-text';

/** /pricing.md: the pricing page as Markdown, at the path agents try first. */
export const Route = createFileRoute('/pricing.md')({
  server: {
    handlers: {
      GET: async () => {
        const page = source.getPage(['licensing', 'pricing']);
        if (!page) throw notFound();
        return new Response(await getLLMText(page), {
          headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
        });
      },
    },
  },
});
