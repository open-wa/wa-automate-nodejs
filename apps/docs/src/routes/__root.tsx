import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
  redirect,
  useRouter,
  useRouterState,
} from '@tanstack/react-router';
import * as React from 'react';
import appCss from '@/styles/app.css?url';
import readingCss from '@/styles/reading.css?url';
import { RootProvider } from 'fumadocs-ui/provider/tanstack';
import SearchDialog from '@/components/search';
import { SITE_NAME } from '@/lib/site';
import { NotFound } from '@/components/not-found';
import { getLegacyDocsRedirect } from '@/lib/legacy-docs';
import { LicenseCheckoutProvider } from '@/components/license-checkout';
import { LOCALE_TAGS, delocalizePath, i18nUI, localeFromPath, localizePath, type Locale } from '@/lib/i18n';

const DOCS_PATH = /^\/(?:(?:id|pt-br|es|ar)\/)?docs(?:\/|$)/;

export const Route = createRootRoute({
  beforeLoad: ({ location }) => {
    const destination = getLegacyDocsRedirect(location.pathname);
    if (destination) {
      const hash = location.hash ? `#${location.hash.replace(/^#/, '')}` : '';
      throw redirect({ href: `${destination}${location.searchStr}${hash}`, statusCode: 301 });
    }
  },
  notFoundComponent: NotFound,
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: SITE_NAME,
      },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'stylesheet', href: readingCss },
      { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
      { rel: 'apple-touch-icon', href: '/wally.png' },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const locale = localeFromPath(pathname);
  const isDocs = DOCS_PATH.test(pathname);
  const i18n = React.useMemo(() => {
    const provider = i18nUI.provider(locale);
    return {
      ...provider,
      // Only the docs are translated, so the language menu appears only there.
      locales: isDocs ? provider.locales : [],
      onLocaleChange: (next: string) => {
        void router.navigate({ href: localizePath(delocalizePath(pathname), next as Locale) });
      },
    };
  }, [locale, isDocs, pathname, router]);

  return (
    <html dir={locale === 'ar' ? 'rtl' : 'ltr'} lang={LOCALE_TAGS[locale]} suppressHydrationWarning>
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                // Chrome exposes WebMCP on document.modelContext; older polyfills use navigator.
                var modelContext = (typeof document !== 'undefined' && document.modelContext) ||
                  (typeof navigator !== 'undefined' && navigator.modelContext);
                if (!modelContext) return;
                var tools = [
                  {
                    name: "search_docs",
                    description: "Search open-wa developer documentation",
                    inputSchema: {
                      type: "object",
                      properties: {
                        query: { type: "string", description: "Search query" }
                      },
                      required: ["query"]
                    },
                    execute: async (args) => {
                      window.location.href = '/docs?search=' + encodeURIComponent(args.query);
                      return { result: "Redirected to search results." };
                    }
                  }
                ];
                try {
                  if (typeof modelContext.registerTool === 'function') {
                    // registerTool throws on a name that is already registered, so drop the old ones first.
                    if (window.__openWaWebMcp) window.__openWaWebMcp.abort();
                    var controller = new AbortController();
                    window.__openWaWebMcp = controller;
                    tools.forEach(function (tool) {
                      // registerTool returns a promise; a rejection after our own abort is expected.
                      Promise.resolve(modelContext.registerTool(tool, { signal: controller.signal })).catch(function (error) {
                        if (!controller.signal.aborted) console.error(error);
                      });
                    });
                  } else if (typeof modelContext.provideContext === 'function') {
                    Promise.resolve(modelContext.provideContext({ tools: tools })).catch(console.error);
                  }
                } catch (error) {
                  console.error(error);
                }
              })();
            `,
          }}
        />
      </head>
      <body className="flex flex-col min-h-screen">
        <RootProvider search={{ SearchDialog }} i18n={i18n}><LicenseCheckoutProvider>{children}</LicenseCheckoutProvider></RootProvider>
        <Scripts />
      </body>
    </html>
  );
}
