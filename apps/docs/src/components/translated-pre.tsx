'use client';
import * as React from 'react';
import { DynamicCodeBlock } from 'fumadocs-ui/components/dynamic-codeblock';

function textOf(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
  return '';
}

/**
 * Code blocks on translated pages arrive unhighlighted (see
 * `rehypeCodeUnlessTranslation` in source.config.ts) and are highlighted here.
 * The server still renders the plain code, so crawlers see all of it.
 */
export function TranslatedPre({
  children,
  title,
  'data-language': language,
}: React.ComponentProps<'pre'> & { 'data-language'?: string }) {
  const code = textOf(children).replace(/\n$/, '');
  return <DynamicCodeBlock lang={language ?? 'text'} code={code} codeblock={title ? { title } : undefined} />;
}
