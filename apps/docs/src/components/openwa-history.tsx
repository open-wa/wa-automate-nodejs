import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { ArrowRight } from 'lucide-react';
import { baseOptions } from '@/lib/layout.shared';
import { localizePath } from '@/lib/i18n';
import { DOCS_PATHS, REPO_URL } from '@/lib/site';
import { type HistoryLocale, NAMESAKE_REPO_URL, NAMESAKE_URL, OPENWA_HISTORY, TIMELINE_DATES, TODAY_LINKS } from '@/lib/openwa-history';

const linkStyle = 'font-medium text-fd-primary underline underline-offset-4';

/** /openwa and its translations: the history of the open-wa name and how it differs from the open-wa.org gateway. */
export function OpenWaHistory({ locale }: { locale: HistoryLocale }) {
  const copy = OPENWA_HISTORY[locale];
  const link = (path: string) => (path.startsWith('/') ? localizePath(path, locale) : path);

  return (
    <HomeLayout {...baseOptions(locale)}>
      <main className="mx-auto w-full max-w-4xl space-y-12 px-4 py-10 sm:px-8 sm:py-16">
        <header className="space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{copy.h1}</h1>
          <p className="text-lg leading-relaxed text-fd-muted-foreground">{copy.lead}</p>
          <p className="text-sm text-fd-muted-foreground">{copy.checked}</p>
        </header>

        <section aria-labelledby="history" className="space-y-5">
          <h2 id="history" className="text-2xl font-semibold">{copy.historyTitle}</h2>
          <ol className="relative ml-1.5 space-y-5 border-l pl-6">
            {copy.timeline.map(([label, text], index) => (
              <li key={TIMELINE_DATES[index]} className="relative">
                <span aria-hidden="true" className="absolute -left-[1.95rem] top-1.5 size-3 rounded-full bg-fd-primary" />
                <time dateTime={TIMELINE_DATES[index]} className="block text-sm font-semibold text-fd-muted-foreground">{label}</time>
                <p className="leading-relaxed [overflow-wrap:anywhere]">{text}</p>
              </li>
            ))}
          </ol>
          <p className="leading-relaxed">{copy.stats}</p>
        </section>

        <section aria-labelledby="today" className="space-y-5">
          <h2 id="today" className="text-2xl font-semibold">{copy.todayTitle}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {copy.today.map(([name, text, label], index) => (
              <article key={name} className="min-w-0 rounded-xl border bg-fd-card p-4 sm:p-5">
                <h3 className="text-lg font-semibold">{name}</h3>
                <p className="mt-2 text-sm leading-relaxed [overflow-wrap:anywhere]">{text}</p>
                <a className={`mt-3 inline-flex items-center gap-1 text-sm ${linkStyle}`} href={link(TODAY_LINKS[index])}>{label} <ArrowRight size={14} /></a>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="not-the-same" className="space-y-5">
          <h2 id="not-the-same" className="text-2xl font-semibold">{copy.differTitle}</h2>
          <p className="leading-relaxed">{copy.differIntro}</p>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <caption className="sr-only">{copy.table.caption}</caption>
              <thead className="bg-fd-muted">
                <tr>
                  <td className="p-3" />
                  <th scope="col" className="p-3 font-semibold">{copy.table.headers[0]}</th>
                  <th scope="col" className="p-3 font-semibold">{copy.table.headers[1]}</th>
                </tr>
              </thead>
              <tbody>
                {copy.table.rows.map(([label, ours, theirs]) => (
                  <tr key={label} className="border-t">
                    <th scope="row" className="p-3 font-semibold">{label}</th>
                    <td className="p-3">{ours}</td>
                    <td className="p-3">{theirs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="leading-relaxed">{copy.differOutro}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <a className={linkStyle} href={REPO_URL}>{copy.links.ours}</a>
            <a className={linkStyle} href={NAMESAKE_URL}>{copy.links.theirs}</a>
            <a className={linkStyle} href={NAMESAKE_REPO_URL}>github.com/rmyndharis/OpenWA</a>
          </div>
        </section>

        <section aria-labelledby="faq" className="space-y-5">
          <h2 id="faq" className="text-2xl font-semibold">{copy.faqTitle}</h2>
          <div className="space-y-5">
            {copy.faqs.map(({ question, answer }) => (
              <article key={question}>
                <h3 className="font-semibold">{question}</h3>
                <p className="mt-1 leading-relaxed text-fd-muted-foreground [overflow-wrap:anywhere]">{answer}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <a className="inline-flex items-center gap-2 rounded-lg bg-fd-primary px-4 py-2 font-medium text-fd-primary-foreground" href={link(DOCS_PATHS.quickstart)}>{copy.cta.primary} <ArrowRight size={16} /></a>
          <a className="inline-flex items-center rounded-lg border px-4 py-2 font-medium" href={link(DOCS_PATHS.overview)}>{copy.cta.secondary}</a>
        </div>
      </main>
    </HomeLayout>
  );
}
