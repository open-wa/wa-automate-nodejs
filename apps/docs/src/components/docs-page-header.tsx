import { DocsDescription, DocsTitle } from 'fumadocs-ui/layouts/notebook/page';
import {
  MarkdownCopyButton,
  ViewOptionsPopover,
} from '@/components/ai/page-actions';
import type { Crumb } from '@/lib/page-tree';
import { useUiStrings } from '@/lib/ui-strings';

type DocsPageHeaderProps = Readonly<{
  title: string;
  description?: string;
  /** The English page path, such as `guides/groups.mdx`. */
  pagePath: string;
  /** The file actually shown, such as `guides/groups.id.mdx`, for the edit link. */
  sourcePath?: string;
  /** Where the first breadcrumb points: `/docs`, or `/id/docs` in Indonesian. */
  docsHome?: string;
  docsLabel?: string;
  crumbs?: ReadonlyArray<Crumb>;
  showActions?: boolean;
}>;

export function DocsPageHeader({
  title,
  description,
  pagePath,
  sourcePath = pagePath,
  docsHome = '/docs',
  docsLabel = 'Docs',
  crumbs = [],
  showActions = true,
}: DocsPageHeaderProps) {
  const t = useUiStrings().page;

  return (
    <header className="docs-page-header">
      <nav className="docs-page-meta" aria-label={t.breadcrumb}>
        <ol className="docs-breadcrumb">
          <li><a href={docsHome}>{docsLabel}</a></li>
          {crumbs.map((crumb) => (
            <li key={`${crumb.name}-${crumb.url ?? ''}`}>
              {crumb.url ? <a href={crumb.url}>{crumb.name}</a> : <span>{crumb.name}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <div className="docs-page-heading">
        <DocsTitle>{title}</DocsTitle>
        {description ? <DocsDescription>{description}</DocsDescription> : null}
      </div>
      {showActions && <PageActions pagePath={pagePath} sourcePath={sourcePath} />}
    </header>
  );
}

function PageActions({ pagePath, sourcePath }: Readonly<{ pagePath: string; sourcePath: string }>) {
  const docsUrlPath = getDocsUrlPath(pagePath);
  const t = useUiStrings().page;
  const markdownUrl =
    docsUrlPath === '/docs' ? '/llms.mdx/docs/' : `/llms.mdx${docsUrlPath}`;

  return (
    <div className="docs-page-header-actions not-prose flex flex-wrap items-center gap-2">
      <MarkdownCopyButton
        markdownUrl={markdownUrl}
        className="min-h-9 w-auto px-2.5 text-xs sm:min-h-10 sm:px-3 sm:text-sm"
      >
        {t.copyMarkdown}
      </MarkdownCopyButton>
      <ViewOptionsPopover
        markdownUrl={markdownUrl}
        githubUrl={`https://github.com/open-wa/wa-automate-nodejs/edit/master/${getSourcePath(sourcePath)}`}
        className="min-h-9 w-auto px-2.5 text-xs sm:min-h-10 sm:px-3 sm:text-sm"
      >
        {t.options}
      </ViewOptionsPopover>
    </div>
  );
}

function getSourcePath(pagePath: string) {
  const normalized = pagePath.replace(/^\/+/, '').replace(/\.mdx$/, '');
  const workspacePage = normalized.match(
    /^reference\/workspaces\/(apps|packages|integrations)\/([^/]+)$/,
  );

  if (workspacePage && workspacePage[2] !== 'index') {
    return `${workspacePage[1]}/${workspacePage[2]}/README.md`;
  }

  if (
    normalized === 'reference/workspaces' ||
    normalized.startsWith('reference/workspaces/apps') ||
    normalized.startsWith('reference/workspaces/packages') ||
    normalized.startsWith('reference/workspaces/integrations')
  ) {
    return 'apps/docs/scripts/gen-workspace-readme-docs.js';
  }

  if (normalized.startsWith('reference/client')) {
    return 'packages/schema/scripts/gen-client-reference-docs.ts';
  }

  return `apps/docs/content/docs/${normalized || 'index'}.mdx`;
}

function getDocsUrlPath(pagePath: string) {
  const routePath = pagePath
    .replace(/\/$/, '')
    .replace(/\.mdx$/, '')
    .replace(/\/index$/, '');

  return routePath === 'index' || routePath.length === 0
    ? '/docs'
    : `/docs/${routePath}`;
}
