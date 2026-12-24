import type * as React from 'react';
import { notFound } from '@tanstack/react-router';
import browserCollections from 'fumadocs-mdx:collections/browser';
import { DocsBody, DocsPage } from 'fumadocs-ui/layouts/notebook/page';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import { createServerFn } from '@tanstack/react-start';
import type { SerializedPageTree } from 'fumadocs-core/source/client';
import { ArabicRelatedGuides } from '@/components/arabic-related-guides';
import { docsMdxComponents } from '@/components/docs-mdx';
import { DocsHomepage } from '@/components/docs-homepage';
import { FeedbackCard } from '@/components/feedback-card';
import { QuickstartPre } from '@/components/quickstart-command';
import { GrowthMetricsPreference } from '@/components/growth-metrics-preference';
import { recordGuideLink, trackedGuides } from '@/lib/growth-metrics';
import { DocsPageHeader } from '@/components/docs-page-header';
import { MessageStudioFrame } from '@/components/message-studio-frame';
import { ToolsCatalog } from '@/components/tools/catalog';
import { ToolWorkbench } from '@/components/tools/workbench';
import { TranslatedPre } from '@/components/translated-pre';
import { findPublicTool } from '@/lib/public-tools';
import {
  getAbsoluteDocsUrl,
  getDocsDocumentTitle,
  getDocsPageSchema,
  getDocsSocialMeta,
  getOgDescription,
  getPageImage,
} from '@/lib/og';
import { firstPageUnder, folderCrumbs, type Crumb } from '@/lib/page-tree';
import {
  DEFAULT_LOCALE,
  LOCALE_TAGS,
  OG_LOCALES,
  SITE_STRINGS,
  i18n,
  isLocale,
  isTranslatedPagePath,
  localizePath,
  type Locale,
} from '@/lib/i18n';
import { NOT_FOUND_TITLE } from '@/lib/site';
import { DocsShell } from './-shell';

/** Guides that live in a folder's index file but aren't lists of pages. */
const QUICKSTART_PAGE = 'getting-started/quickstart/index.mdx';
const GUIDE_INDEX_PAGES = new Set([QUICKSTART_PAGE]);
/** The docs home and section index pages list other pages. */
function isCollectionPage(path: string): boolean {
  return (path === 'index.mdx' || path.endsWith('/index.mdx')) && !GUIDE_INDEX_PAGES.has(path);
}

/** `guides/groups.id.mdx` -> `guides/groups.mdx`, the key the rest of the app knows a page by. */
function englishPath(path: string, locale: Locale): string {
  return locale === DEFAULT_LOCALE ? path : path.replace(new RegExp(`\\.${locale}\\.mdx$`), '.mdx');
}

/** The quickstart's "Create your project" command keeps its copy button; other blocks highlight in the browser. */
function TranslatedQuickstartPre(props: React.ComponentProps<typeof QuickstartPre>) {
  return props.title === 'Create your project' ? <QuickstartPre {...props} /> : <TranslatedPre {...props} />;
}

export type DocsLoaderData = {
  /** The file to render, such as `guides/groups.id.mdx`. */
  path: string;
  /** The English page path, such as `guides/groups.mdx`. */
  pageKey: string;
  locale: Locale;
  /** False when a non-English URL shows the English page because it has no translation. */
  translated: boolean;
  canonical: string;
  alternates: { hreflang: string; href: string }[];
  crumbs: Crumb[];
  meta: ReturnType<typeof getDocsSocialMeta>;
  schema: string;
  pageTree: SerializedPageTree;
};

export const loadDocsPage = createServerFn({ method: 'GET' })
  .validator((input: { slugs: string[]; lang?: string }) => input)
  .handler(async ({ data: { slugs, lang } }): Promise<DocsLoaderData | { redirectTo: string }> => {
    const { source, getSerializedDocsTree } = await import('@/lib/source');
    const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
    const tree = source.getPageTree(locale);

    try {
      const page = source.getPage(slugs, locale);
      if (!page) {
        // A section URL such as /docs/guides with no index page opens its first page.
        const sectionUrl = localizePath(`/docs/${slugs.join('/')}`, locale);
        const sectionStart = slugs.length > 0 ? firstPageUnder(tree, sectionUrl) : undefined;
        if (sectionStart) return { redirectTo: sectionStart };
        throw notFound();
      }

      const translated = locale === DEFAULT_LOCALE || isTranslatedPagePath(page.path, locale);
      const pageKey = englishPath(page.path, locale);
      const englishPage = locale === DEFAULT_LOCALE ? page : source.getPage(slugs, DEFAULT_LOCALE);

      // Every language with its own version of this page, English first.
      const versions = i18n.languages.flatMap((lang) => {
        const version = source.getPage(slugs, lang);
        if (!version || (lang !== DEFAULT_LOCALE && !isTranslatedPagePath(version.path, lang))) return [];
        return [{ lang, url: getAbsoluteDocsUrl(version.url) }];
      });
      const alternates =
        translated && versions.length > 1
          ? [
              ...versions.map(({ lang, url }) => ({ hreflang: LOCALE_TAGS[lang], href: url })),
              { hreflang: 'x-default', href: versions[0].url },
            ]
          : [];

      const { default: gitDates } = await import('virtual:docs-git-dates');
      const isMediaApp = pageKey === 'tools/voice-note-converter.mdx' || pageKey === 'tools/sound-sticker-studio.mdx';
      const image = getPageImage(slugs);
      const imageUrl = getAbsoluteDocsUrl(image.url);
      const description = getOgDescription(page.data);
      // An untranslated page points search engines at the English original.
      const canonical = getAbsoluteDocsUrl(translated ? page.url : (englishPage ?? page).url);
      // A folder with no index page links to its first page, which can be this
      // page, so the visible crumb drops its link rather than point here.
      const crumbs: Crumb[] = folderCrumbs(tree, page.url).map((crumb) =>
        crumb.url === page.url ? { name: crumb.name } : crumb,
      );
      const docsHome = localizePath('/docs', locale);
      // Structured data names only real places: a folder appears when it has
      // its own index page, such as /docs/sessions, and is skipped otherwise.
      const breadcrumbs = [
        { name: SITE_STRINGS[locale].docs, url: getAbsoluteDocsUrl(docsHome) },
        ...crumbs.flatMap((crumb) => {
          const index = crumb.folder ? source.getPage(crumb.folder.split('/'), locale) : undefined;
          return index ? [{ name: crumb.name, url: getAbsoluteDocsUrl(index.url) }] : [];
        }),
        { name: page.data.title, url: canonical },
      ];
      // A translation keeps the English `seoTitle` until someone localises it, so
      // only use one that differs from the English page's.
      const seoTitle =
        locale !== DEFAULT_LOCALE && page.data.seoTitle === englishPage?.data.seoTitle ? undefined : page.data.seoTitle;
      const meta = getDocsSocialMeta({
        title: getDocsDocumentTitle({ title: page.data.title, seoTitle }),
        description,
        url: canonical,
        imageUrl,
        ogLocale: translated && locale !== DEFAULT_LOCALE ? OG_LOCALES[locale] : undefined,
      });

      return {
        path: page.path,
        pageKey,
        locale,
        translated,
        canonical,
        alternates,
        crumbs,
        meta: translated ? meta : [...meta, { name: 'robots', content: 'noindex, follow' }],
        schema: JSON.stringify(
          getDocsPageSchema({
            title: page.data.title,
            description,
            url: canonical,
            imageUrl,
            breadcrumbs,
            kind: isMediaApp ? 'media-app' : isCollectionPage(pageKey) ? 'collection' : 'article',
            dates: gitDates[page.path],
            inLanguage: LOCALE_TAGS[translated ? locale : DEFAULT_LOCALE],
          }),
        ),
        pageTree: await getSerializedDocsTree(tree),
      };
    } catch (err: unknown) {
      console.error('Docs serverFn Error for slugs', slugs, locale, ':', err);
      throw err;
    }
  });

export function docsHead(loaderData: DocsLoaderData | { redirectTo: string } | undefined) {
  const data = loaderData && 'meta' in loaderData ? loaderData : undefined;
  return {
    meta: data?.meta ?? [{ title: NOT_FOUND_TITLE }],
    links: data
      ? [
          { rel: 'canonical', href: data.canonical },
          ...data.alternates.map(({ hreflang, href }) => ({ rel: 'alternate', hrefLang: hreflang, href })),
        ]
      : [],
    scripts: data?.schema ? [{ type: 'application/ld+json', children: data.schema }] : [],
  };
}

export async function preloadDocsPage(data: DocsLoaderData) {
  await clientLoader.preload(data.path);
}

const clientLoader = browserCollections.docs.createClientLoader<{
  pagePath: string;
  pageKey: string;
  locale: Locale;
  translated: boolean;
  crumbs: Crumb[];
}>({
  component({ toc, frontmatter, default: MDX }, { pagePath, pageKey, locale, translated, crumbs }) {
    const normalizedPagePath = pageKey.replace(/^\/+/, '').replace(/\.mdx$/, '');
    const isCompactClientReference = normalizedPagePath === 'reference/client/client';
    const tool = findPublicTool(normalizedPagePath);
    const isToolsIndex = normalizedPagePath === 'tools/index';
    const isToolsPage = !!tool || isToolsIndex;
    const fullWidth = isCompactClientReference || isToolsPage;
    const pageClass = isToolsPage ? 'docs-tools-page' : isCompactClientReference ? 'docs-reference-page' : 'docs-guide-page';
    const growthGuide = translated ? trackedGuides.get(pageKey) : undefined;
    const isQuickstart = pageKey === QUICKSTART_PAGE;

    return (
      <DocsPage
        full={fullWidth}
        className={frontmatter.numberedSections ? `${pageClass} docs-numbered-sections` : pageClass}
        toc={fullWidth ? [] : toc.filter((item) => item.depth > 1)}
        tableOfContent={{ enabled: !fullWidth }}
        breadcrumb={{ enabled: false }}
      >
        <DocsPageHeader
          title={frontmatter.title}
          description={frontmatter.description}
          pagePath={pageKey}
          sourcePath={pagePath}
          docsHome={localizePath('/docs', locale)}
          docsLabel={SITE_STRINGS[locale].docs}
          crumbs={crumbs}
          showActions={!isToolsPage}
        />
        {!translated && <p className="docs-untranslated-note">{SITE_STRINGS[locale].untranslated}</p>}
        {isToolsIndex && <ToolsCatalog />}
        {tool && growthGuide && <GrowthMetricsPreference key={pagePath} guide={growthGuide} />}
        {tool?.id === 'message-studio' && <MessageStudioFrame />}
        {tool && tool.id !== 'message-studio' && <ToolWorkbench id={tool.id} />}
        <DocsBody
          lang={translated ? locale : 'en'}
          dir={translated && locale === 'ar' ? 'rtl' : 'ltr'}
          className="pb-20 sm:pb-0"
          onClickCapture={growthGuide ? (event) => recordGuideLink(growthGuide, locale, event.target) : undefined}
        >
          <MDX
            components={{
              ...defaultMdxComponents,
              ...docsMdxComponents,
              ...(locale !== DEFAULT_LOCALE && translated ? { pre: TranslatedPre } : {}),
              ...(isQuickstart ? { pre: locale !== DEFAULT_LOCALE && translated ? TranslatedQuickstartPre : QuickstartPre } : {}),
            }}
          />
          {translated && locale === 'ar' && <ArabicRelatedGuides pageKey={pageKey} />}
          {(isQuickstart || (growthGuide && !tool)) && (
            <GrowthMetricsPreference key={pagePath} quickstart={isQuickstart} guide={growthGuide} />
          )}
          <FeedbackCard />
        </DocsBody>
      </DocsPage>
    );
  },
});

export function DocsPageView({ data }: { data: DocsLoaderData }) {
  const Content = clientLoader.getComponent(data.path);

  return (
    <DocsShell loaderData={data}>
      {data.pageKey.replace(/\.mdx$/, '') === 'index' ? (
        <DocsPage
          full
          tableOfContent={{ enabled: false }}
          breadcrumb={{ enabled: false }}
          footer={{ enabled: false }}
          className="docs-hub-page"
        >
          <DocsHomepage />
        </DocsPage>
      ) : (
        <Content
          pagePath={data.path}
          pageKey={data.pageKey}
          locale={data.locale}
          translated={data.translated}
          crumbs={data.crumbs}
        />
      )}
    </DocsShell>
  );
}
