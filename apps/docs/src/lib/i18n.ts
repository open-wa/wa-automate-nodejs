import { defineI18n } from 'fumadocs-core/i18n';
import { defineI18nUI } from 'fumadocs-ui/i18n';

/**
 * Docs languages. English stays at /docs/...; the others live at /<code>/docs/...
 * Translations sit next to their English file as `page.<code>.mdx` and
 * `meta.<code>.json` (the fumadocs dot parser). See apps/docs/I18N.md.
 */
export const i18n = defineI18n({
  languages: ['en', 'id', 'pt-br', 'es', 'ar'],
  defaultLanguage: 'en',
  hideLocale: 'default-locale',
  parser: 'dot',
  fallbackLanguage: 'en',
});

export type Locale = (typeof i18n.languages)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const TRANSLATED_LOCALES = i18n.languages.filter((lang) => lang !== DEFAULT_LOCALE) as Exclude<Locale, 'en'>[];

/** BCP 47 tags for `<html lang>` and `hreflang`. */
export const LOCALE_TAGS: Record<Locale, string> = {
  en: 'en',
  ar: 'ar',
  id: 'id',
  'pt-br': 'pt-BR',
  es: 'es',
};

/** Open Graph locale codes. */
export const OG_LOCALES: Record<Locale, string> = {
  en: 'en_US',
  ar: 'ar_EG',
  id: 'id_ID',
  'pt-br': 'pt_BR',
  es: 'es_LA',
};

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (i18n.languages as readonly string[]).includes(value);
}

/** The locale a pathname belongs to: `/id/docs/x` is `id`, everything unprefixed is English. */
export function localeFromPath(pathname: string): Locale {
  const first = pathname.split('/')[1];
  return isLocale(first) && first !== DEFAULT_LOCALE ? first : DEFAULT_LOCALE;
}

/** `/docs/x` in another locale: `/id/docs/x`. English paths stay unprefixed. */
export function localizePath(path: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}

/** Strip a locale prefix: `/id/docs/x` becomes `/docs/x`. */
export function delocalizePath(path: string): string {
  const locale = localeFromPath(path);
  if (locale === DEFAULT_LOCALE) return path;
  return path.slice(locale.length + 1) || '/';
}

/**
 * Where "API reference" links go. The client reference is generated in English,
 * so its /ar URL is a noindex copy; Arabic links start at the translated overview.
 */
export function apiReferencePath(locale: Locale): string {
  return locale === 'ar' ? '/docs/reference' : '/docs/reference/client';
}

/** A translated page file is `name.<code>.mdx`; anything else in a locale is the English fallback. */
export function isTranslatedPagePath(path: string, locale: string): boolean {
  return locale !== DEFAULT_LOCALE && path.endsWith(`.${locale}.mdx`);
}

/** Labels for our own UI outside fumadocs (switcher notice, page header). */
export const SITE_STRINGS: Record<Locale, { untranslated: string; docs: string }> = {
  ar: { untranslated: 'هذه الصفحة متاحة بالإنجليزية فقط حتى الآن.', docs: 'التوثيق' },
  en: { untranslated: '', docs: 'Docs' },
  id: { untranslated: 'Halaman ini belum diterjemahkan, jadi ditampilkan dalam bahasa Inggris.', docs: 'Dokumentasi' },
  'pt-br': { untranslated: 'Esta página ainda não foi traduzida, então aparece em inglês.', docs: 'Documentação' },
  es: { untranslated: 'Esta página aún no está traducida, así que se muestra en inglés.', docs: 'Documentación' },
};

export const i18nUI = defineI18nUI(i18n, {
  en: { displayName: 'English' },
  ar: {
    displayName: 'العربية',
    'Ask AI(AI chat button)': 'اسأل الذكاء الاصطناعي',
    'Close Sidebar(aria-label)': 'إغلاق القائمة',
    'Collapse Sidebar(sidebar)(aria-label)': 'طي القائمة',
    'Copied Anchor Link(heading anchor)(aria-label)': 'تم نسخ الرابط',
    'Copied Markdown(page actions)': 'تم نسخ نص Markdown',
    'Copied Text(code block)(aria-label)': 'تم نسخ النص',
    'Copy Anchor Link(heading anchor)(aria-label)': 'نسخ رابط القسم',
    'Copy Markdown(page actions)': 'نسخ بصيغة Markdown',
    'Dark(theme switcher)(aria-label)': 'داكن',
    'Default(type table)': 'القيمة الافتراضية',
    'Edit on GitHub(edit page)': 'تعديل على GitHub',
    'Hide Sidebar(sidebar)': 'إخفاء القائمة',
    'Last updated on(page footer)': 'آخر تحديث',
    'Light(theme switcher)(aria-label)': 'فاتح',
    'No Headings(table of contents)': 'لا توجد عناوين',
    'Open(page actions)': 'فتح',
    'Page Not Found(404 not found page)': 'تعذّر العثور على الصفحة',
    'Parameters(type table)': 'المعاملات',
    'Returns(type table)': 'القيمة المُعادة',
    'Search failed(search dialog)': 'تعذّر البحث',
    'Show Sidebar(sidebar)': 'إظهار القائمة',
    'Skip to Content(skip link)': 'الانتقال إلى المحتوى',
    'System(theme switcher)(aria-label)': 'النظام',
    'Table of Contents(inline table of contents)': 'المحتويات',
    'Toggle Theme(theme switcher)(aria-label)': 'تغيير المظهر',
    'Type(type table)': 'النوع',
    'View as Markdown(page actions)': 'عرض بصيغة Markdown',
    'Choose a language(language switcher)': 'اختر اللغة',
    'On this page(table of contents)': 'في هذه الصفحة',
    'Search(search dialog)': 'بحث',
    'Search(search trigger)': 'بحث',
    'Open Search(search trigger)(aria-label)': 'فتح البحث',
    'Close Search(search dialog)(aria-label)': 'إغلاق البحث',
    'Open Sidebar(sidebar)(aria-label)': 'فتح القائمة',
    'Close Sidebar(sidebar)(aria-label)': 'إغلاق القائمة',
    'Previous Page(pagination)': 'الصفحة السابقة',
    'Next Page(pagination)': 'الصفحة التالية',
    'Copy Text(code block)(aria-label)': 'نسخ النص',
    'No results found(search dialog)': 'لا توجد نتائج',
    'Back to Home(404 not found page)': 'العودة إلى الرئيسية',
  },
  id: {
    displayName: 'Bahasa Indonesia',
    'Ask AI(AI chat button)': 'Tanya AI',
    'Back to Home(404 not found page)': 'Kembali ke beranda',
    'Choose a language(language switcher)': 'Pilih bahasa',
    'Close Search(search dialog)(aria-label)': 'Tutup pencarian',
    'Close Sidebar(aria-label)': 'Tutup sidebar',
    'Close Sidebar(sidebar)(aria-label)': 'Tutup sidebar',
    'Collapse Sidebar(sidebar)(aria-label)': 'Ciutkan sidebar',
    'Copied Anchor Link(heading anchor)(aria-label)': 'Tautan disalin',
    'Copied Markdown(page actions)': 'Markdown disalin',
    'Copied Text(code block)(aria-label)': 'Teks disalin',
    'Copy Anchor Link(heading anchor)(aria-label)': 'Salin tautan',
    'Copy Markdown(page actions)': 'Salin Markdown',
    'Copy Text(code block)(aria-label)': 'Salin teks',
    'Dark(theme switcher)(aria-label)': 'Gelap',
    'Default(type table)': 'Bawaan',
    'Edit on GitHub(edit page)': 'Edit di GitHub',
    'Hide Sidebar(sidebar)': 'Sembunyikan sidebar',
    'Last updated on(page footer)': 'Terakhir diperbarui',
    'Light(theme switcher)(aria-label)': 'Terang',
    'Next Page(pagination)': 'Berikutnya',
    'No Headings(table of contents)': 'Tidak ada judul',
    'No results found(search dialog)': 'Tidak ada hasil',
    'On this page(table of contents)': 'Di halaman ini',
    'Open Search(search trigger)(aria-label)': 'Buka pencarian',
    'Open Sidebar(sidebar)(aria-label)': 'Buka sidebar',
    'Open(page actions)': 'Buka',
    'Page Not Found(404 not found page)': 'Halaman tidak ditemukan',
    'Parameters(type table)': 'Parameter',
    'Previous Page(pagination)': 'Sebelumnya',
    'Returns(type table)': 'Nilai kembalian',
    'Search failed(search dialog)': 'Pencarian gagal',
    'Search(search dialog)': 'Cari',
    'Search(search trigger)': 'Cari',
    'Show Sidebar(sidebar)': 'Tampilkan sidebar',
    'Skip to Content(skip link)': 'Langsung ke konten',
    'System(theme switcher)(aria-label)': 'Sistem',
    'Table of Contents(inline table of contents)': 'Daftar isi',
    'Toggle Theme(theme switcher)(aria-label)': 'Ganti tema',
    'Type(type table)': 'Tipe',
    'View as Markdown(page actions)': 'Lihat sebagai Markdown',
  },
  'pt-br': {
    displayName: 'Português (Brasil)',
    'Ask AI(AI chat button)': 'Perguntar à IA',
    'Back to Home(404 not found page)': 'Voltar para o início',
    'Choose a language(language switcher)': 'Escolha um idioma',
    'Close Search(search dialog)(aria-label)': 'Fechar busca',
    'Close Sidebar(aria-label)': 'Fechar barra lateral',
    'Close Sidebar(sidebar)(aria-label)': 'Fechar barra lateral',
    'Collapse Sidebar(sidebar)(aria-label)': 'Recolher barra lateral',
    'Copied Anchor Link(heading anchor)(aria-label)': 'Link copiado',
    'Copied Markdown(page actions)': 'Markdown copiado',
    'Copied Text(code block)(aria-label)': 'Texto copiado',
    'Copy Anchor Link(heading anchor)(aria-label)': 'Copiar link',
    'Copy Markdown(page actions)': 'Copiar Markdown',
    'Copy Text(code block)(aria-label)': 'Copiar texto',
    'Dark(theme switcher)(aria-label)': 'Escuro',
    'Default(type table)': 'Padrão',
    'Edit on GitHub(edit page)': 'Editar no GitHub',
    'Hide Sidebar(sidebar)': 'Ocultar barra lateral',
    'Last updated on(page footer)': 'Última atualização em',
    'Light(theme switcher)(aria-label)': 'Claro',
    'Next Page(pagination)': 'Próxima',
    'No Headings(table of contents)': 'Sem títulos',
    'No results found(search dialog)': 'Nenhum resultado encontrado',
    'On this page(table of contents)': 'Nesta página',
    'Open Search(search trigger)(aria-label)': 'Abrir busca',
    'Open Sidebar(sidebar)(aria-label)': 'Abrir barra lateral',
    'Open(page actions)': 'Abrir',
    'Page Not Found(404 not found page)': 'Página não encontrada',
    'Parameters(type table)': 'Parâmetros',
    'Previous Page(pagination)': 'Anterior',
    'Returns(type table)': 'Retorno',
    'Search failed(search dialog)': 'A busca falhou',
    'Search(search dialog)': 'Buscar',
    'Search(search trigger)': 'Buscar',
    'Show Sidebar(sidebar)': 'Mostrar barra lateral',
    'Skip to Content(skip link)': 'Pular para o conteúdo',
    'System(theme switcher)(aria-label)': 'Sistema',
    'Table of Contents(inline table of contents)': 'Sumário',
    'Toggle Theme(theme switcher)(aria-label)': 'Alternar tema',
    'Type(type table)': 'Tipo',
    'View as Markdown(page actions)': 'Ver como Markdown',
  },
  es: {
    displayName: 'Español',
    'Ask AI(AI chat button)': 'Preguntar a la IA',
    'Back to Home(404 not found page)': 'Volver al inicio',
    'Choose a language(language switcher)': 'Elige un idioma',
    'Close Search(search dialog)(aria-label)': 'Cerrar búsqueda',
    'Close Sidebar(aria-label)': 'Cerrar barra lateral',
    'Close Sidebar(sidebar)(aria-label)': 'Cerrar barra lateral',
    'Collapse Sidebar(sidebar)(aria-label)': 'Contraer barra lateral',
    'Copied Anchor Link(heading anchor)(aria-label)': 'Enlace copiado',
    'Copied Markdown(page actions)': 'Markdown copiado',
    'Copied Text(code block)(aria-label)': 'Texto copiado',
    'Copy Anchor Link(heading anchor)(aria-label)': 'Copiar enlace',
    'Copy Markdown(page actions)': 'Copiar Markdown',
    'Copy Text(code block)(aria-label)': 'Copiar texto',
    'Dark(theme switcher)(aria-label)': 'Oscuro',
    'Default(type table)': 'Predeterminado',
    'Edit on GitHub(edit page)': 'Editar en GitHub',
    'Hide Sidebar(sidebar)': 'Ocultar barra lateral',
    'Last updated on(page footer)': 'Última actualización',
    'Light(theme switcher)(aria-label)': 'Claro',
    'Next Page(pagination)': 'Siguiente',
    'No Headings(table of contents)': 'Sin encabezados',
    'No results found(search dialog)': 'No se encontraron resultados',
    'On this page(table of contents)': 'En esta página',
    'Open Search(search trigger)(aria-label)': 'Abrir búsqueda',
    'Open Sidebar(sidebar)(aria-label)': 'Abrir barra lateral',
    'Open(page actions)': 'Abrir',
    'Page Not Found(404 not found page)': 'Página no encontrada',
    'Parameters(type table)': 'Parámetros',
    'Previous Page(pagination)': 'Anterior',
    'Returns(type table)': 'Devuelve',
    'Search failed(search dialog)': 'La búsqueda falló',
    'Search(search dialog)': 'Buscar',
    'Search(search trigger)': 'Buscar',
    'Show Sidebar(sidebar)': 'Mostrar barra lateral',
    'Skip to Content(skip link)': 'Saltar al contenido',
    'System(theme switcher)(aria-label)': 'Sistema',
    'Table of Contents(inline table of contents)': 'Tabla de contenido',
    'Toggle Theme(theme switcher)(aria-label)': 'Cambiar tema',
    'Type(type table)': 'Tipo',
    'View as Markdown(page actions)': 'Ver como Markdown',
  },
});
