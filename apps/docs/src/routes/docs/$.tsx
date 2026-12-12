import { createFileRoute, redirect } from '@tanstack/react-router';
import { DocsPageView, docsHead, loadDocsPage, preloadDocsPage, type DocsLoaderData } from './-page';

export const Route = createFileRoute('/docs/$')({
  loader: async ({ params }) => {
    const slugs = params._splat ? params._splat.split('/').filter(Boolean) : [];
    const data = await loadDocsPage({ data: { slugs } });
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
