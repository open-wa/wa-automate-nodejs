import { COMPANY, LEGAL_PAGES } from '@/lib/company';

/** The company line under every page. English on every locale, like the pages it links to. */
export function CompanyFooter() {
  return (
    <footer lang="en" dir="ltr" className="company-footer border-t bg-fd-background px-4 py-5 text-sm leading-relaxed text-fd-muted-foreground sm:px-8">
      <div className="mx-auto flex max-w-5xl flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <p className="max-w-2xl">
          openwa.dev is run by {COMPANY.name}, registered in England and Wales, company number {COMPANY.number}. Registered office: {COMPANY.address}.
        </p>
        <nav aria-label="Company" className="flex flex-wrap gap-x-5">
          {LEGAL_PAGES.map(({ path, label }) => (
            <a key={path} href={path} className="py-1.5 underline underline-offset-4 hover:text-fd-foreground">{label}</a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
