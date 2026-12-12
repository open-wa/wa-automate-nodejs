import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { frontmatter } from 'fumadocs-core/content/md/frontmatter';
import { loader, type StaticSource } from 'fumadocs-core/source';
import { pageSchema } from 'fumadocs-core/source/schema';
import { DEFAULT_LOCALE, i18n } from '../src/lib/i18n';
import {
  getPageImage,
  getToolPageImageUrl,
  TOOL_PAGES,
  type DocsOgInput,
  type ToolPageKey,
} from '../src/lib/og';
import { renderOgCard } from '../src/lib/og-card';

console.time('OG cards');
const docsDir = 'content/docs';
// Use the same frontmatter and slug resolution as the app, without compiling
// MDX a second time. Translated pages share their English page's image URL.
const content: StaticSource<{ pageData: DocsOgInput; metaData: never }> = { files: [] };
for (const path of await readdir(docsDir, { recursive: true })) {
  if (!/\.mdx?$/.test(path)) continue;
  const input = await readFile(join(docsDir, path), 'utf8');
  const data = pageSchema.parse(frontmatter(input).data);
  content.files.push({ type: 'page', path, data });
}
const source = loader({ source: content, baseUrl: '/docs', i18n });
const pages = source.getPages(DEFAULT_LOCALE);
const tools = Object.keys(TOOL_PAGES) as ToolPageKey[];

async function writeCard(url: string, data: DocsOgInput, pageUrl?: string) {
  const response = await renderOgCard(data, pageUrl);
  const file = join('dist/client', decodeURIComponent(url));
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, new Uint8Array(await response.arrayBuffer()));
}

for (const page of pages) await writeCard(getPageImage(page.slugs).url, page.data, page.url);
for (const key of tools) await writeCard(getToolPageImageUrl(key), TOOL_PAGES[key]);
console.log(`Generated ${pages.length} docs and ${tools.length} tool cards`);
console.timeEnd('OG cards');
