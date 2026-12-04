import { defineConfig, defineDocs, frontmatterSchema } from 'fumadocs-mdx/config';
import { z } from 'zod';
import {
    remarkAutoTypeTable,
    createGenerator,
    createFileSystemGeneratorCache,
} from 'fumadocs-typescript';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { visit } from 'unist-util-visit';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const methodsMapPath = path.resolve(currentDir, 'content/docs/reference/client/methods-map.json');

let methodsMap: Record<string, string> = {};
try {
    if (fs.existsSync(methodsMapPath)) {
        methodsMap = JSON.parse(fs.readFileSync(methodsMapPath, 'utf8'));
    }
} catch (e) {
    console.error('Failed to load methods-map.json', e);
}

const STATIC_MAPPINGS: Record<string, string> = {
    'Client': '/docs/reference/client/client',
    'ConfigObject': '/docs/guides/config-schema',
    'Message': '/docs/reference/client/return-types#message',
    'Chat': '/docs/reference/client/return-types#chat',
    'MessageIdReturn': '/docs/reference/client/return-types#messageidreturn',
    'SimpleListener': '/docs/reference/client/events',
    'GroupMetadata': '/docs/reference/client/return-types#groupmetadata',
    'onAck': '/docs/reference/client/events#ack',
    'onMessage': '/docs/reference/client/events#message',
    'onAnyMessage': '/docs/reference/client/events#anymessage',
};

function resolveLink(entity: string): string | null {
    if (STATIC_MAPPINGS[entity]) {
        return STATIC_MAPPINGS[entity];
    }
    if (entity.startsWith('ConfigObject.')) {
        const field = entity.split('.')[1];
        return `/docs/guides/config-schema#type-table-config.ts-Config-${field}`;
    }
    if (methodsMap[entity]) {
        return methodsMap[entity];
    }
    const foundKey = Object.keys(methodsMap).find(k => k.toLowerCase() === entity.toLowerCase());
    if (foundKey) {
        return methodsMap[foundKey];
    }
    return null;
}

function remarkBracketLinks() {
    return (tree: any) => {
        // 1. Traverse parent nodes to handle the 3-node sequence of backticked double-brackets: [[`Entity`]]
        visit(tree, (node: any) => {
            if (node.children && Array.isArray(node.children)) {
                const children = node.children;
                for (let i = 0; i < children.length - 2; i++) {
                    const node1 = children[i];
                    const node2 = children[i + 1];
                    const node3 = children[i + 2];
                    
                    if (
                        node1.type === 'text' && node1.value.endsWith('[[') &&
                        node2.type === 'inlineCode' &&
                        node3.type === 'text' && node3.value.startsWith(']]')
                    ) {
                        node1.value = node1.value.slice(0, -2);
                        node3.value = node3.value.slice(2);
                        
                        const entity = node2.value;
                        const url = resolveLink(entity);
                        
                        if (url) {
                            children[i + 1] = {
                                type: 'link',
                                url,
                                title: null,
                                children: [node2]
                            };
                        }
                    }
                }
            }
        });

        // 2. Traverse text nodes to handle standard double brackets: [[Entity]] and single brackets [Entity]
        visit(tree, 'text', (node: any, index: any, parent: any) => {
            if (!parent || index === undefined) return;
            const text = node.value;
            
            // First check double brackets: [[Entity]]
            const doubleRegex = /\[\[([a-zA-Z0-9_\.]+)\]\]/g;
            if (doubleRegex.test(text)) {
                doubleRegex.lastIndex = 0;
                const newNodes = [];
                let lastIndex = 0;
                let match;
                
                while ((match = doubleRegex.exec(text)) !== null) {
                    const matchIndex = match.index;
                    const entity = match[1];
                    
                    if (matchIndex > lastIndex) {
                        newNodes.push({
                            type: 'text',
                            value: text.slice(lastIndex, matchIndex)
                        });
                    }
                    
                    const url = resolveLink(entity);
                    if (url) {
                        newNodes.push({
                            type: 'link',
                            url,
                            title: null,
                            children: [
                                {
                                    type: 'inlineCode',
                                    value: entity
                                }
                            ]
                        });
                    } else {
                        newNodes.push({
                            type: 'inlineCode',
                            value: entity
                        });
                    }
                    
                    lastIndex = doubleRegex.lastIndex;
                }
                
                if (lastIndex < text.length) {
                    newNodes.push({
                        type: 'text',
                        value: text.slice(lastIndex)
                    });
                }
                
                parent.children.splice(index, 1, ...newNodes);
                return index + newNodes.length;
            }
            
            // Then check single brackets: [Entity] (ONLY if they resolve)
            const singleRegex = /\[([a-zA-Z0-9_\.]+)\]/g;
            if (singleRegex.test(text)) {
                singleRegex.lastIndex = 0;
                const newNodes = [];
                let lastIndex = 0;
                let match;
                let hasResolved = false;
                
                while ((match = singleRegex.exec(text)) !== null) {
                    const matchIndex = match.index;
                    const entity = match[1];
                    const url = resolveLink(entity);
                    
                    if (url) {
                        hasResolved = true;
                        if (matchIndex > lastIndex) {
                            newNodes.push({
                                type: 'text',
                                value: text.slice(lastIndex, matchIndex)
                            });
                        }
                        
                        newNodes.push({
                            type: 'link',
                            url,
                            title: null,
                            children: [
                                {
                                    type: 'text',
                                    value: entity
                                }
                            ]
                        });
                        
                        lastIndex = singleRegex.lastIndex;
                    }
                }
                
                if (hasResolved) {
                    if (lastIndex < text.length) {
                        newNodes.push({
                            type: 'text',
                            value: text.slice(lastIndex)
                        });
                    }
                    parent.children.splice(index, 1, ...newNodes);
                    return index + newNodes.length;
                }
            }
        });

        // 3. Traverse linkReference nodes to resolve standard bracket shortcuts: [Shortcut]
        visit(tree, 'linkReference', (node: any) => {
            const label = node.label || node.identifier;
            if (label) {
                const url = resolveLink(label);
                if (url) {
                    node.type = 'link';
                    node.url = url;
                    node.title = null;
                }
            }
        });
    };
}

const TRANSLATION_FILE = /\.(id|pt-br|es)\.mdx$/;

/**
 * In a translation (`page.<lang>.mdx`), point internal docs links at the same
 * language: `/docs/x` becomes `/<lang>/docs/x`. Pages without a translation
 * still answer there, showing the English text, so no link breaks.
 */
function remarkLocalizeDocsLinks() {
    const localize = (url: unknown, lang: string) =>
        typeof url === 'string' && /^\/docs(?:[/#?]|$)/.test(url) ? `/${lang}${url}` : url;

    return (tree: any, file: any) => {
        const filePath: string = file?.path ?? file?.history?.[0] ?? '';
        const lang = filePath.match(TRANSLATION_FILE)?.[1];
        if (!lang) return;

        visit(tree, (node: any) => {
            if (node.type === 'link' || node.type === 'definition') {
                node.url = localize(node.url, lang);
            } else if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
                for (const attr of node.attributes ?? []) {
                    if (attr.type === 'mdxJsxAttribute' && attr.name === 'href') attr.value = localize(attr.value, lang);
                }
            }
        });
    };
}

const generator = createGenerator({
    // fumadocs-typescript 5.4 uses the native TypeScript 7 compiler and
    // resolves imported files from this project explicitly. Keep both paths
    // rooted at the docs app so Vite and CLI invocations share one cache and
    // one project configuration.
    cache: createFileSystemGeneratorCache(path.resolve(currentDir, '.fumadocs-typescript')),
    tsconfigPath: path.resolve(currentDir, 'tsconfig.json'),
});

export const docs = defineDocs({
    dir: 'content/docs',
    docs: {
        schema: frontmatterSchema.extend({
            // Search-result title when the page heading is too short or generic.
            seoTitle: z.string().optional(),
            // Shorter label for the sidebar and page tree; the H1, <title>,
            // OG card and structured data keep using `title`.
            sidebarTitle: z.string().optional(),
            // Number the H2 sections ("01", "02"). Off unless a page is a sequence.
            numberedSections: z.boolean().optional(),
            // On a translation (`page.<lang>.mdx`): `git hash-object` of the English
            // file it was translated from, so `pnpm i18n:stale` can find outdated ones.
            sourceHash: z.string().optional(),
        }),
        postprocess: {
            includeProcessedMarkdown: true,
        },
    },
});

export default defineConfig({
    mdxOptions: {
        remarkPlugins: (defaults) => [
            ...defaults,
            remarkBracketLinks,
            remarkLocalizeDocsLinks,
            [remarkAutoTypeTable, { 
                name: 'AutoTypeTable',
                generator,
            }],
        ],
    },
});
