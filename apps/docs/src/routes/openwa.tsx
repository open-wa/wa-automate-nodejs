import { createFileRoute } from '@tanstack/react-router';
import { OpenWaHistory } from '@/components/openwa-history';
import { getAbsoluteDocsUrl, getDocsSocialMeta, getPageImage } from '@/lib/og';
import { OPENWA_HISTORY, OPENWA_PATH, openWaAlternateLinks, openWaSchema } from '@/lib/openwa-history';

export const Route = createFileRoute('/openwa')({
  head: () => ({
    links: [{ rel: 'canonical', href: getAbsoluteDocsUrl(OPENWA_PATH) }, ...openWaAlternateLinks()],
    meta: [
      ...getDocsSocialMeta({
        title: OPENWA_HISTORY.en.title,
        description: OPENWA_HISTORY.en.description,
        url: getAbsoluteDocsUrl(OPENWA_PATH),
        imageUrl: getAbsoluteDocsUrl(getPageImage([]).url),
      }),
      { 'script:ld+json': openWaSchema('en') },
    ],
  }),
  component: OpenWa,
});

function OpenWa() {
  return <OpenWaHistory locale="en" />;
}
