import { createFileRoute } from '@tanstack/react-router';
import { source } from '@/lib/source';
import { SITE_ORIGIN } from '@/lib/site';
import { LLMS_PREAMBLE } from '@/lib/homepage';
import { DEFAULT_LOCALE, isLocale, isTranslatedPagePath, localizePath, type Locale } from '@/lib/i18n';
import { hasLocalHomepage } from '@/lib/homepage-i18n';

/** One line in each language saying what this index holds. */
const INTRO: Record<Exclude<Locale, 'en'>, string> = {
  id: 'Indeks ini berisi dokumentasi open-wa dalam bahasa Indonesia.',
  'pt-br': 'Este índice lista a documentação do open-wa em português do Brasil.',
  es: 'Este índice lista la documentación de open-wa en español.',
  ar: 'يضم هذا الفهرس توثيق open-wa باللغة العربية.',
};

/**
 * /<lang>/llms.txt: the llms.txt preamble, then every page that has a real
 * translation in that language. English copies served under /<lang>/docs are
 * left out, as they are in the sitemap; /llms.txt covers them.
 */
function translatedIndex(lang: Exclude<Locale, 'en'>): string {
  const lines = source.getPages(DEFAULT_LOCALE).flatMap((page) => {
    const translated = source.getPage(page.slugs, lang);
    if (!translated || !isTranslatedPagePath(translated.path, lang)) return [];
    const description = translated.data.description?.trim();
    const link = `[${translated.data.title}](${SITE_ORIGIN}${translated.url})`;
    return [description ? `- ${link}: ${description}` : `- ${link}`];
  });
  const home = hasLocalHomepage(lang) ? [`- Homepage: ${SITE_ORIGIN}${localizePath('/', lang)}`] : [];
  return [
    LLMS_PREAMBLE,
    INTRO[lang],
    `English index: ${SITE_ORIGIN}/llms.txt`,
    '',
    '## Docs',
    '',
    ...home,
    ...lines,
    '',
  ].join('\n');
}

export const Route = createFileRoute('/$lang/llms.txt')({
  server: {
    handlers: {
      async GET({ params }) {
        if (!isLocale(params.lang) || params.lang === DEFAULT_LOCALE) return new Response('Not found', { status: 404 });
        return new Response(translatedIndex(params.lang), {
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      },
    },
  },
});
