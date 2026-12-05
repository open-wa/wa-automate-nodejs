import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { DEFAULT_LOCALE, OG_LOCALES, isLocale, localizePath } from '@/lib/i18n';
import { getAbsoluteDocsUrl, getDocsSocialMeta, getPageImage } from '@/lib/og';
import { LOCAL_HOMEPAGES, hasLocalHomepage, homepageAlternateLinks, localHomepageSchema } from '@/lib/homepage-i18n';
import { LocalizedHomepage } from '@/components/localized-homepage';

/** /pt-br (and every language with a translated homepage) shows it; the others open that language's docs. */
export const Route = createFileRoute('/$lang/')({
  beforeLoad: ({ params }) => {
    if (!isLocale(params.lang) || params.lang === DEFAULT_LOCALE) throw notFound();
    if (!hasLocalHomepage(params.lang)) throw redirect({ href: `/${params.lang}/docs`, statusCode: 302 });
  },
  head: ({ params }) => {
    if (!hasLocalHomepage(params.lang)) return {};
    const copy = LOCAL_HOMEPAGES[params.lang]!;
    const url = getAbsoluteDocsUrl(localizePath('/', params.lang));
    return {
      links: [{ rel: 'canonical', href: url }, ...homepageAlternateLinks()],
      meta: [
        ...getDocsSocialMeta({
          title: copy.title,
          description: copy.description,
          url,
          imageUrl: getAbsoluteDocsUrl(getPageImage([]).url),
          ogLocale: OG_LOCALES[params.lang],
        }),
        { 'script:ld+json': localHomepageSchema(params.lang) },
      ],
    };
  },
  component: LocalHome,
});

function LocalHome() {
  const { lang } = Route.useParams();
  return hasLocalHomepage(lang) ? <LocalizedHomepage locale={lang} /> : null;
}
