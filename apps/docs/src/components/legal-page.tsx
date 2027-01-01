import type { ReactNode } from 'react';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import { getAbsoluteDocsUrl, getDocsSocialMeta, getPageImage } from '@/lib/og';

export function legalHead(path: string, title: string, description: string) {
  return {
    links: [{ rel: 'canonical', href: getAbsoluteDocsUrl(path) }],
    meta: getDocsSocialMeta({
      title: `${title} | open-wa`,
      description,
      url: getAbsoluteDocsUrl(path),
      imageUrl: getAbsoluteDocsUrl(getPageImage([]).url),
    }),
  };
}

export function LegalPage({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <HomeLayout {...baseOptions()}>
      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-8 sm:py-16">
        <header className="space-y-3">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
          <p className="text-lg leading-relaxed text-fd-muted-foreground">{intro}</p>
        </header>
        <div className="mt-10 leading-relaxed [&_a]:font-medium [&_a]:text-fd-primary [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-semibold [&_li]:mt-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:ps-5">
          {children}
        </div>
      </main>
    </HomeLayout>
  );
}
