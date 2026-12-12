import { createFileRoute } from '@tanstack/react-router';
import { getSlugsFromImagePath, TOOL_PAGES, type ToolPageKey } from '@/lib/og';

/** Social cards for the tools outside the docs tree, such as /new/ and /api-explorer/. */
export const Route = createFileRoute('/og/tools/$')({
  server: {
    handlers: {
      async GET({ params }: { params: { _splat?: string }; request: Request }) {
        // Static Assets serves the built cards before the Worker. Only Vite dev
        // needs to render on demand, so production can drop Takumi entirely.
        if (import.meta.env.PROD) return new Response(null, { status: 404 });
        const { renderOgCard } = await import('@/lib/og-card');
        const [key, ...rest] = getSlugsFromImagePath(params._splat ?? '');
        if (!key || rest.length > 0 || !Object.hasOwn(TOOL_PAGES, key)) {
          return new Response(undefined, { status: 404 });
        }
        return renderOgCard(TOOL_PAGES[key as ToolPageKey]);
      },
    },
  },
});
