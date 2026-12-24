import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { DOCS_PATHS, REPO_URL } from '@/lib/site';
import { GetLicenseButton } from '@/components/licensing';
import { DEFAULT_LOCALE, apiReferencePath, localizePath, type Locale } from '@/lib/i18n';
import { UI_STRINGS } from '@/lib/ui-strings';

export function baseOptions(locale: Locale = DEFAULT_LOCALE): BaseLayoutProps {
  const t = UI_STRINGS[locale].nav;
  const link = (path: string) => localizePath(path, locale);

  return {
    nav: {
      transparentMode: 'top',
      title: (
        <span className="site-wordmark flex items-center gap-2 font-semibold tracking-tight">
          <span className="site-brand-mark flex size-7 items-center justify-center rounded-md bg-[#214be6] text-white">
            <img src="/logo.png" alt="open-wa logo" className="size-4 object-contain" />
          </span>
          <span>open-wa</span>
        </span>
      ),
      url: link('/'),
    },
    links: [
      { text: t.createProject, url: DOCS_PATHS.projectBuilder },
      { type: 'custom', secondary: true, children: <GetLicenseButton className="license-header-button" label={t.getLicense} manageLabel={t.manageLicenses} /> },
      { text: t.docs, url: link(DOCS_PATHS.overview) },
      { text: t.apiReference, url: link(apiReferencePath(locale)) },
      { text: t.tools, url: link(DOCS_PATHS.tools), active: 'nested-url' },
      { text: t.integrations, url: link(DOCS_PATHS.integrations) },
      { text: t.blog, url: DOCS_PATHS.blog, active: 'nested-url' },
      {
        text: t.resources, type: 'menu', items: [
          { text: t.apiExplorer, url: DOCS_PATHS.apiExplorer },
          { text: t.pricing, url: link(DOCS_PATHS.pricing) },
          { text: t.releases, url: DOCS_PATHS.releases, external: true },
          { text: 'GitHub', url: REPO_URL, external: true },
          { text: 'Discord', url: 'https://discord.gg/dpan7EYE3t', external: true },
        ],
      },
    ],
    githubUrl: REPO_URL,
  };
}
