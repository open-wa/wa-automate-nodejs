import type { Root } from 'fumadocs-core/page-tree';
import type { SerializedPageTree } from 'fumadocs-core/source/client';
import { loader, type LoaderPlugin } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { docs } from 'fumadocs-mdx:collections/server';
import { i18n } from '@/lib/i18n';

/**
 * Label a page in the sidebar (and every other page-tree view) with its
 * `sidebarTitle`, so a long task title can stay the H1, `<title>` and OG title.
 */
function sidebarTitlePlugin(): LoaderPlugin {
  return {
    name: 'openwa:sidebar-title',
    transformPageTree: {
      file(node, filePath) {
        if (!filePath) return node;
        const file = this.storage.read(filePath);
        if (file?.format === 'page' && 'sidebarTitle' in file.data && typeof file.data.sidebarTitle === 'string') {
          node.name = file.data.sidebarTitle;
        }
        return node;
      },
    },
  };
}

export const source = loader({
    source: docs.toFumadocsSource(),
    baseUrl: '/docs',
    i18n,
    plugins: [sidebarTitlePlugin(), lucideIconsPlugin()],
});

// Fumadocs builds one navigation tree per locale from bundled MDX. A new
// deployment or a replaced tree gets a fresh key. Only share completed data,
// never a pending promise tied to another Worker request.
const serializedTrees = new WeakMap<Root, SerializedPageTree>();

export async function getSerializedDocsTree(tree: Root) {
  const cached = serializedTrees.get(tree);
  if (cached) return cached;

  const serialized = await source.serializePageTree(tree);
  serializedTrees.set(tree, serialized);
  return serialized;
}
