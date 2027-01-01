import { createFileRoute } from '@tanstack/react-router';
import gitDates from 'virtual:docs-git-dates';
import { source } from '@/lib/source';
import { DOCS_PATHS, SITE_ORIGIN } from '@/lib/site';
import { TOOL_PAGES } from '@/lib/og';
import { getEditorialSource } from '@/lib/editorial.server';
import { DEFAULT_LOCALE, LOCALE_TAGS, i18n, isTranslatedPagePath } from '@/lib/i18n';
import { homepageAlternates } from '@/lib/homepage-i18n';
import { LEGAL_PAGES } from '@/lib/company';
import { CHECKED_DATE, openWaAlternates } from '@/lib/openwa-history';

type SitemapEntry = { path: string; lastmod?: string | null; alternates?: { hreflang: string; path: string }[] };

/**
 * Every English docs page, plus each real translation of it. Pages with more
 * than one version list them all as hreflang alternates. Untranslated pages
 * under /<lang>/docs are English copies with a canonical to English, so they
 * stay out.
 */
function docsEntries(): SitemapEntry[] {
  return source.getPages(DEFAULT_LOCALE).flatMap((page) => {
    const versions = i18n.languages.flatMap((lang) => {
      const version = lang === DEFAULT_LOCALE ? page : source.getPage(page.slugs, lang);
      if (!version || (lang !== DEFAULT_LOCALE && !isTranslatedPagePath(version.path, lang))) return [];
      return [{ lang, path: version.url, lastmod: gitDates[version.path]?.modified }];
    });
    const alternates =
      versions.length > 1
        ? [
            ...versions.map((version) => ({ hreflang: LOCALE_TAGS[version.lang], path: version.path })),
            { hreflang: 'x-default', path: page.url },
          ]
        : undefined;
    return versions.map((version) => ({ path: version.path, lastmod: version.lastmod, alternates }));
  });
}

const escapeXml = (value: string) =>
  value.replace(/[<>&"']/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char]!);

/** Published, indexable articles whose canonical is their own URL. */
async function blogEntries(): Promise<SitemapEntry[]> {
  try {
    const blog = await getEditorialSource('posts');
    return blog
      .getPages()
      .filter(({ url, data }) => {
        if (data.seo.robots?.includes('noindex')) return false;
        const canonical = data.seo.canonical ? new URL(data.seo.canonical, SITE_ORIGIN) : undefined;
        return !canonical || canonical.href === new URL(url, SITE_ORIGIN).href;
      })
      .map(({ url, data }) => ({ path: url, lastmod: data.updatedAt ?? data.publishedAt }));
  } catch (error) {
    // The docs entries stay useful while the editorial service is unavailable.
    console.error('Sitemap could not read the blog:', error);
    return [];
  }
}

// Only preferred URLs that answer 200: the tools use their slashless paths
// (Static Assets drops the trailing slash), and every docs page is its own canonical. Dates come from git history
// at build time or the CMS, and are left out when neither has one.
export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      async GET() {
        const entries: SitemapEntry[] = [
          // The homepage and its translations, each listing all of them as alternates.
          ...homepageAlternates()
            .filter(({ hreflang }) => hreflang !== 'x-default')
            .map(({ path }) => ({ path, alternates: homepageAlternates() })),
          // /openwa and its translations, each listing all of them as alternates.
          ...openWaAlternates()
            .filter(({ hreflang }) => hreflang !== 'x-default')
            .map(({ path }) => ({ path, lastmod: CHECKED_DATE, alternates: openWaAlternates() })),
          { path: DOCS_PATHS.whatsappWebApi },
          ...Object.values(TOOL_PAGES).map((tool) => ({ path: tool.path })),
          { path: '/blog' },
          ...(await blogEntries()),
          ...docsEntries(),
          ...LEGAL_PAGES.map(({ path }) => ({ path })),
        ];
        const seen = new Set<string>();
        const urls = entries
          .filter((entry) => !seen.has(entry.path) && seen.add(entry.path))
          .map(({ path, lastmod, alternates = [] }) => {
            const loc = `<loc>${escapeXml(SITE_ORIGIN + path)}</loc>`;
            const links = alternates
              .map((alt) => `<xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${escapeXml(SITE_ORIGIN + alt.path)}"/>`)
              .join('');
            return `<url>${loc}${lastmod ? `<lastmod>${escapeXml(lastmod)}</lastmod>` : ''}${links}</url>`;
          });
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`,
          { headers: { 'Content-Type': 'application/xml' } },
        );
      },
    },
  },
});
