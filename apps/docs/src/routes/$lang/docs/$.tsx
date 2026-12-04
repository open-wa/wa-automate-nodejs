import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n';
import { DocsPageView, docsHead, loadDocsPage, preloadDocsPage, type DocsLoaderData } from '../../docs/-page';

/** Translated docs: /id/docs/..., /pt-br/docs/..., /es/docs/... (English stays at /docs). */
export const Route = createFileRoute('/$lang/docs/$')({
  loader: async ({ params }) => {
    const { lang } = params;
    if (!isLocale(lang) || lang === DEFAULT_LOCALE) throw notFound();
    const slugs = params._splat ? params._splat.split('/').filter(Boolean) : [];
    const data = await loadDocsPage({ data: { slugs, lang } });
    if ('redirectTo' in data) throw redirect({ href: data.redirectTo, statusCode: 302 });
    await preloadDocsPage(data);
    return data;
  },
  head: ({ loaderData }) => docsHead(loaderData),
  component: Page,
});

function Page() {
  return <DocsPageView data={Route.useLoaderData() as DocsLoaderData} />;
}
