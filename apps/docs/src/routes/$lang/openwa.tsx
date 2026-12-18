import { createFileRoute, notFound } from '@tanstack/react-router';
import { OpenWaHistory } from '@/components/openwa-history';
import { DEFAULT_LOCALE, OG_LOCALES, isLocale, localizePath } from '@/lib/i18n';
import { getAbsoluteDocsUrl, getDocsSocialMeta, getPageImage } from '@/lib/og';
import { OPENWA_HISTORY, OPENWA_PATH, openWaAlternateLinks, openWaSchema } from '@/lib/openwa-history';

/** /pt-br/openwa, /id/openwa and /es/openwa. English lives at /openwa. */
export const Route = createFileRoute('/$lang/openwa')({
  beforeLoad: ({ params }) => {
    if (!isLocale(params.lang) || params.lang === DEFAULT_LOCALE || params.lang === 'ar') throw notFound();
  },
  head: ({ params }) => {
    if (!isLocale(params.lang) || params.lang === DEFAULT_LOCALE || params.lang === 'ar') return {};
    const copy = OPENWA_HISTORY[params.lang];
    const url = getAbsoluteDocsUrl(localizePath(OPENWA_PATH, params.lang));
    return {
      links: [{ rel: 'canonical', href: url }, ...openWaAlternateLinks()],
      meta: [
        ...getDocsSocialMeta({
          title: copy.title,
          description: copy.description,
          url,
          imageUrl: getAbsoluteDocsUrl(getPageImage([]).url),
          ogLocale: OG_LOCALES[params.lang],
        }),
        { 'script:ld+json': openWaSchema(params.lang) },
      ],
    };
  },
  component: LocalOpenWa,
});

function LocalOpenWa() {
  const { lang } = Route.useParams();
  return isLocale(lang) && lang !== 'ar' ? <OpenWaHistory locale={lang} /> : null;
}
