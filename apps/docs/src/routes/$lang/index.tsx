import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n';

/** /id, /pt-br and /es open that language's docs. */
export const Route = createFileRoute('/$lang/')({
  beforeLoad: ({ params }) => {
    if (!isLocale(params.lang) || params.lang === DEFAULT_LOCALE) throw notFound();
    throw redirect({ href: `/${params.lang}/docs`, statusCode: 302 });
  },
});
