import { createFileRoute } from '@tanstack/react-router';
import { getSlugsFromImagePath } from '@/lib/og';

export const Route = createFileRoute('/og/docs/$')({
  server: {
    handlers: {
      async GET({
        params,
      }: {
        params: { _splat?: string };
        request: Request;
      }) {
        // Static Assets serves the built cards before the Worker. Only Vite dev
        // needs to render on demand, so production can drop Takumi entirely.
        if (import.meta.env.PROD) return new Response(null, { status: 404 });
        const { renderOgCard } = await import('@/lib/og-card');
        const { source } = await import('@/lib/source');
        const slugs = getSlugsFromImagePath(params._splat ?? '');
        const page = source.getPage(slugs);

        if (!page) return new Response(undefined, { status: 404 });

        return renderOgCard(page.data, page.url);
      },
    },
  },
});
