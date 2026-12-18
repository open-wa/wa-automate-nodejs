import { createFileRoute } from '@tanstack/react-router';
import { source } from '@/lib/source';
import { createFromSource } from 'fumadocs-core/search/server';
import methodsRecords from '../../generated/client-methods.json';
import { CURRENT_VERSION } from '@/lib/site';
import { createCanonicalMethods, searchCanonical, type SearchPageInfo } from '@/lib/search';
import { folderCrumbs } from '@/lib/page-tree';
import { DEFAULT_LOCALE, isLocale, isTranslatedPagePath } from '@/lib/i18n';

// Each language indexes only its own pages: English, plus the pages actually
// translated into that language. Untranslated pages answer under every locale
// URL with the English text, so indexing those copies would only repeat English.
const indexedPages = () =>
  source.getPages().filter((page) => page.locale === DEFAULT_LOCALE || isTranslatedPagePath(page.path, page.locale ?? ''));
const searchSource = Object.assign(Object.create(source) as typeof source, { getPages: indexedPages });

const server = createFromSource(searchSource, {
  localeMap: {
    en: 'english',
    id: 'indonesian',
    'pt-br': 'portuguese',
    es: 'spanish',
    ar: 'arabic',
  },
});

const canonicalMethods = createCanonicalMethods(methodsRecords, CURRENT_VERSION);

// Results are titled by each page's frontmatter title and grouped by its sidebar section.
const searchPages = new Map<string, SearchPageInfo>(
  indexedPages().map((page) => {
    const crumbs = folderCrumbs(source.getPageTree(page.locale), page.url).map((crumb) => crumb.name);
    return [
      page.url,
      {
        title: page.data.title,
        category: crumbs[0],
        section: crumbs.length > 0 ? crumbs.join(' / ') : undefined,
      },
    ];
  }),
);
const SEARCH_TIMEOUT_MS = 8_000;

async function withSearchTimeout<T>(promise: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Search timed out')), SEARCH_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** A translated locale searches its own pages first, then the English ones it hasn't translated. */
async function searchLocale(query: string, locale: string) {
  if (locale === DEFAULT_LOCALE) return server.search(query, { locale, limit: 60 });
  const [own, english] = await Promise.all([
    server.search(query, { locale, limit: 60 }),
    server.search(query, { locale: DEFAULT_LOCALE, limit: 60 }),
  ]);
  const translated = new Set(own.map((result) => result.url.split('#')[0].replace(`/${locale}`, '')));
  return [...own, ...english.filter((result) => !translated.has(result.url.split('#')[0]))].slice(0, 60);
}

export const Route = createFileRoute('/api/search')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const query = url.searchParams.get('query')?.trim() ?? '';
        const requested = url.searchParams.get('locale') ?? undefined;
        const locale = isLocale(requested) ? requested : DEFAULT_LOCALE;

        if (!query) return Response.json([]);

        try {
          const [results, methods] = await Promise.all([
            /\balias(?:es)?\b/i.test(query)
              ? Promise.resolve([])
              : withSearchTimeout(searchLocale(query, locale)),
            canonicalMethods,
          ]);

          return Response.json(searchCanonical(query, methods, results, searchPages), {
            headers: {
              'Cache-Control': 'public, max-age=60, s-maxage=300',
            },
          });
        } catch (error) {
          console.error('SEARCH_ERROR', error);
          return Response.json(
            { error: 'Search is temporarily unavailable. Try again or browse the docs navigation.' },
            { status: 503 },
          );
        }
      },
    },
  },
});
