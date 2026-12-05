import { createMiddleware, createStart } from '@tanstack/react-start';
import { redirect } from '@tanstack/react-router';
import { source } from '@/lib/source';
import { llms } from 'fumadocs-core/source';
import { getLLMText } from '@/lib/get-llm-text';
import { withLlmsPreamble } from '@/lib/homepage';

// Hardening for every Worker response. public/_headers sends the same values
// with static assets such as the prerendered /new/ and /api-explorer/ pages.
// HSTS leaves out includeSubDomains because other openwa.dev hosts exist, and
// framing is limited to this origin: no other site embeds these pages.
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Strict-Transport-Security': 'max-age=31536000',
  'Content-Security-Policy': "frame-ancestors 'self'",
} as const;

function setSecurityHeaders(headers: Headers) {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value);
}

function acceptsMarkdown(header: string) {
  return header.split(',').some((entry) => {
    const [mediaType, ...parameters] = entry.trim().split(';');
    if (mediaType.toLowerCase() !== 'text/markdown') return false;

    const quality = parameters
      .map((parameter) => parameter.trim().match(/^q=([0-9.]+)$/i)?.[1])
      .find(Boolean);

    return quality === undefined || Number(quality) > 0;
  });
}

function estimateMarkdownTokens(markdown: string) {
  return Math.max(
    1,
    Math.ceil(new TextEncoder().encode(markdown).byteLength / 4),
  );
}

const llmMiddleware = createMiddleware().server(async ({ next, request }) => {
  const url = new URL(request.url);

  if (url.pathname.startsWith('/docs') && url.pathname.endsWith('.mdx')) {
    const newPath = `/llms.mdx${url.pathname.slice(0, -4)}`;
    throw redirect({ to: new URL(newPath, url).pathname });
  }

  const acceptHeader = request.headers.get('Accept') || '';
  if (acceptsMarkdown(acceptHeader)) {
    let markdownContent: string | null = null;

    try {
      if (url.pathname === '/') {
        markdownContent = withLlmsPreamble(llms(source).index('en'));
      } else if (url.pathname.startsWith('/docs')) {
        const slugs = url.pathname
          .replace(/^\/docs\/?/, '')
          .split('/')
          .filter(Boolean);
        const page = source.getPage(slugs);
        if (page) {
          markdownContent = await getLLMText(page);
        }
      }

      if (markdownContent !== null) {
        const res = new Response(markdownContent, {
          status: 200,
          headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            Vary: 'Accept',
            'X-Markdown-Tokens': String(
              estimateMarkdownTokens(markdownContent),
            ),
            'X-Markdown-Negotiation': 'Success',
          },
        });
        setSecurityHeaders(res.headers);

        // Add required Link headers for agents
        res.headers.append(
          'Link',
          '</.well-known/api-catalog>; rel="api-catalog"',
        );
        res.headers.append(
          'Link',
          '</.well-known/mcp/server-card.json>; rel="mcp-server"',
        );
        res.headers.append(
          'Link',
          '</.well-known/agent-skills/index.json>; rel="agent-skills"',
        );

        return { response: res } as any;
      }
    } catch (err: any) {
      console.error('LLM Middleware Markdown Gen Error:', err);
    }
  }

  const result = await next();

  if (result && result.response && result.response instanceof Response) {
    const newHeaders = new Headers(result.response.headers);
    newHeaders.append('Link', '</.well-known/api-catalog>; rel="api-catalog"');
    newHeaders.append(
      'Link',
      '</.well-known/mcp/server-card.json>; rel="mcp-server"',
    );
    newHeaders.append(
      'Link',
      '</.well-known/agent-skills/index.json>; rel="agent-skills"',
    );
    newHeaders.append('Vary', 'Accept');
    setSecurityHeaders(newHeaders);

    // Attempt to reconstruct the response inside the result object
    result.response = new Response(result.response.body, {
      status: result.response.status,
      statusText: result.response.statusText,
      headers: newHeaders,
    });
  }

  return result;
});

export const startInstance = createStart(() => {
  return {
    requestMiddleware: [llmMiddleware],
  };
});
