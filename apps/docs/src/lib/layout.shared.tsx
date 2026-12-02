import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { DOCS_PATHS, REPO_URL } from '@/lib/site';
import { GetLicenseButton } from '@/components/licensing';

export function baseOptions(): BaseLayoutProps {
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
      url: '/',
    },
    links: [
      { text: 'Create a project', url: DOCS_PATHS.projectBuilder },
      { type: 'custom', secondary: true, children: <GetLicenseButton className="license-header-button" /> },
      { text: 'Docs', url: DOCS_PATHS.overview },
      { text: 'API reference', url: DOCS_PATHS.referenceClient },
      { text: 'Integrations', url: DOCS_PATHS.integrations },
      { text: 'Blog', url: DOCS_PATHS.blog, active: 'nested-url' },
      {
        text: 'Resources', type: 'menu', items: [
          { text: 'API Explorer', url: DOCS_PATHS.apiExplorer },
          { text: 'Message Studio', url: DOCS_PATHS.messageStudio, external: true },
          { text: 'Pricing', url: DOCS_PATHS.pricing },
          { text: 'Releases', url: DOCS_PATHS.releases, external: true },
          { text: 'GitHub', url: REPO_URL, external: true },
          { text: 'Discord', url: 'https://discord.gg/dpan7EYE3t', external: true },
        ],
      },
    ],
    githubUrl: REPO_URL,
  };
}
