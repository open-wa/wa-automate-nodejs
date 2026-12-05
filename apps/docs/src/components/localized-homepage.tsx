import { useState } from 'react';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import {
  ArrowRight, BookOpen, Bot, CalendarCheck, KeyRound, MessageSquare, Server, ShieldCheck, Sticker, Workflow, Zap, Sparkles,
} from 'lucide-react';
import { CopyButton } from '@/components/homepage';
import { GrowthMetricsPreference } from '@/components/growth-metrics-preference';
import { WorkbenchTexture } from '@/components/workbench-texture';
import { WallyPicture } from '@/components/wally-picture';
import { recordGrowthEvent } from '@/lib/growth-metrics';
import { baseOptions } from '@/lib/layout.shared';
import { CURRENT_VERSION, DOCS_PATHS, REPO_URL } from '@/lib/site';
import { NPM_PACKAGE_URL } from '@/lib/homepage';
import { LOCALE_TAGS, localizePath } from '@/lib/i18n';
import { GUIDE_GROUPS, HOMEPAGE_JOBS, LOCAL_HOMEPAGES, otherHomepages, type HomepageLocale, type LocalHomeCopy } from '@/lib/homepage-i18n';

const runCommand = 'npm init @open-wa@latest my-bot';
const jobIcons = [CalendarCheck, KeyRound, Bot, Sticker, Workflow, Sparkles];
const guideIcons = [MessageSquare, Zap, Server];

function MessageExample({ copy, link }: { copy: LocalHomeCopy; link: (path: string) => string }) {
  const [mode, setMode] = useState<'HTTP' | 'Node.js'>('HTTP');
  const { example } = copy;
  const code = mode === 'HTTP'
    ? `curl -X POST http://localhost:8080/api/messages/sendText \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "to": "${example.recipient}",\n    "content": "${example.message}"\n  }'`
    : `await client.sendText(\n  '${example.recipient}',\n  '${example.message}'\n);`;
  const sendText = <a href={`${link(DOCS_PATHS.referenceClient)}#sendtext`}><code>sendText</code></a>;

  return <div className="landing-example">
    <div className="landing-example-art" aria-hidden="true"><WorkbenchTexture /><WallyPicture width={230} sizes="(max-width: 800px) 155px, 202px" alt="" /></div>
    <div className="landing-code">
      <div className="landing-code-toolbar">
        <div className="landing-example-switch" role="group" aria-label={example.language}>
          {(['HTTP', 'Node.js'] as const).map((language) => <button type="button" key={language} aria-pressed={mode === language} onClick={() => setMode(language)}>{language}</button>)}
        </div>
        <CopyButton value={code} label={copy.copy.code} text={copy.copy} />
      </div>
      <div className="landing-code-body">
        <p>{mode === 'HTTP'
          ? <>{example.http[0]}<a href={`${link(DOCS_PATHS.quickstart)}#2-start-and-link-whatsapp`}>{example.http[1]}</a>{example.http[2]}<a href={`${link(DOCS_PATHS.quickstart)}#3-send-a-message`}>{example.http[3]}</a>{example.http[4]}{sendText}{example.http[5]}</>
          : <>{example.node[0]}<a href={link(DOCS_PATHS.customCode)}>{example.node[1]}</a>{example.node[2]}{sendText}.</>}</p>
        <p className="landing-example-instructions">{example.instructions[0]}<code>{example.recipient}</code>{example.instructions[1]}<a href={`${link('/docs/guides/chatid-primer')}#phone-numbers-and-direct-contact-ids`}>{example.instructions[2]}</a>{example.instructions[3]}</p>
        <pre><code>{code}</code></pre>
      </div>
      <div className="landing-example-result"><MessageSquare size={21} /><div><span>{example.illustration}</span><p>{example.message}</p></div></div>
      <div className="landing-example-footer"><span>{example.footer}</span><a href={link(DOCS_PATHS.quickstart)}>{copy.primary} <ArrowRight size={14} /></a></div>
    </div>
  </div>;
}

/** A translated homepage: the English homepage's sections, with the jobs grid in place of the run options. */
export function LocalizedHomepage({ locale }: { locale: HomepageLocale }) {
  const copy = LOCAL_HOMEPAGES[locale]!;
  const link = (path: string) => localizePath(path, locale);

  return <HomeLayout {...baseOptions(locale)} className="landing-layout">
    <main className="landing">
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-hero-copy">
          <h1 id="landing-title">{copy.h1[0]}<br />{copy.h1[1]}<br /><span>{copy.h1[2]}</span></h1>
          <p className="landing-lead">{copy.lead}</p>
          <p className="landing-requirements">{copy.requirements[0]}<a href={`${link(DOCS_PATHS.quickstart)}#1-create-your-project`}>{copy.requirements[1]}</a>{copy.requirements[2]}</p>
          <ol className="landing-steps" aria-label={copy.stepsLabel}>{copy.steps.map((step, index) => <li key={step}><span>{index + 1}</span> {step}</li>)}</ol>
          <p className="landing-command-label">{copy.commandLabel[0]}<a href={DOCS_PATHS.projectBuilder}>{copy.commandLabel[1]}</a>:</p>
          <div className="landing-command"><span aria-hidden="true">$</span><code>{runCommand}</code><CopyButton value={runCommand} label={copy.copy.command} text={copy.copy} onCopied={() => recordGrowthEvent({ event: 'setup_command_copy', source: 'homepage', setup: 'undecided' })} /></div>
          <div className="landing-actions"><a className="landing-button landing-primary" href={link(DOCS_PATHS.quickstart)}>{copy.primary} <ArrowRight size={17} /></a><a className="landing-button landing-secondary" href={link(DOCS_PATHS.referenceClient)}>{copy.secondary}</a></div>
          <p className="landing-setup-link">{copy.setup[0]}<code>cd my-bot</code>{copy.setup[1]}<code>npm start</code>{copy.setup[2]}<a href="http://localhost:8080/dashboard/" target="_blank" rel="noreferrer">{copy.setup[3]}</a>{copy.setup[4]}<a href={link(DOCS_PATHS.quickstart)}>{copy.setup[5]}</a>{copy.setup[6]}</p>
        </div>
        <MessageExample copy={copy} link={link} />
      </section>
      <nav className="landing-shortcuts" aria-label={copy.shortcuts.label}><span>{copy.shortcuts.label}</span><a href={link(DOCS_PATHS.referenceClient)}><BookOpen size={16} />{copy.shortcuts.client}</a><a href={`${link(DOCS_PATHS.referenceClient)}#sendtext`}><code>sendText</code></a><a href={`${link(DOCS_PATHS.referenceClient)}#getallchats`}><code>getAllChats</code></a><a href={link(DOCS_PATHS.sessionEvents)}>{copy.shortcuts.events}</a><a href={link(DOCS_PATHS.errorHandling)}>{copy.shortcuts.troubleshooting} <ArrowRight size={15} /></a></nav>
      <section className="landing-section" aria-labelledby="jobs-heading"><div className="landing-section-heading"><h2 id="jobs-heading">{copy.jobsTitle}</h2><a className="landing-arrow-link" href={link('/docs/build')}>{copy.jobsLink} <ArrowRight size={16} /></a></div>
        <div className="landing-guides">{HOMEPAGE_JOBS.map((href, index) => {
          const [title, description, label] = copy.jobs[index];
          const Icon = jobIcons[index];
          return <article key={href}><Icon size={24} /><h3>{title}</h3><p>{description}</p><div><a className="landing-arrow-link" href={link(href)}>{label}<ArrowRight size={15} /></a></div></article>;
        })}</div>
      </section>
      <section className="landing-section" aria-labelledby="guides-heading"><div className="landing-section-heading"><h2 id="guides-heading">{copy.guidesTitle}</h2><a className="landing-arrow-link" href={link(DOCS_PATHS.overview)}>{copy.guidesLink} <ArrowRight size={16} /></a></div>
        <div className="landing-guides">{GUIDE_GROUPS.map((hrefs, index) => {
          const group = copy.guides[index];
          const Icon = guideIcons[index];
          return <article key={group.title}><Icon size={24} /><h3>{group.title}</h3><p>{group.description}</p><div>{hrefs.map((href, linkIndex) => <a key={href} className="landing-arrow-link" href={link(href)}>{group.links[linkIndex]}<ArrowRight size={15} /></a>)}</div></article>;
        })}</div>
      </section>
      <section className="landing-license"><ShieldCheck size={30} /><div><h2>{copy.license.title}</h2><p>{copy.license.text}</p></div><a className="landing-button ow-license-foil" href={link(DOCS_PATHS.licensedFeatures)}>{copy.license.link} <ArrowRight size={16} /></a></section>
      <section className="landing-section" aria-labelledby="faq-heading" id="faq">
        <div className="landing-section-heading"><h2 id="faq-heading">{copy.faqTitle}</h2><a className="landing-arrow-link" href={link('/docs/licensing/pricing')}>{copy.faqLink} <ArrowRight size={16} /></a></div>
        <div className="landing-faq">{copy.faqs.map(({ question, answer, href, label }) => <article key={question}><h3>{question}</h3><p>{answer}</p><a className="landing-arrow-link" href={href.startsWith('/') ? link(href) : href}>{label}<ArrowRight size={15} /></a></article>)}</div>
      </section>
      <GrowthMetricsPreference />
      <footer className="landing-footer"><div><strong>{copy.footer.name}</strong><span>{copy.footer.tagline} <a href={DOCS_PATHS.releases}>{copy.footer.version} {CURRENT_VERSION}</a></span></div><nav aria-label={copy.footer.label}><a href={link(DOCS_PATHS.overview)}>{copy.footer.docs}</a><a href={NPM_PACKAGE_URL}>@open-wa/wa-automate ↗</a><a href={REPO_URL}>GitHub ↗</a><a href="https://discord.gg/dpan7EYE3t">{copy.footer.community} ↗</a><a href={link(DOCS_PATHS.licensedFeatures)}>{copy.footer.licensing}</a><a href={link('/openwa')}>{copy.footer.history}</a>{otherHomepages(locale).map(({ locale: other, href, name }) => <a key={other} href={href} hrefLang={LOCALE_TAGS[other]}>{name}</a>)}</nav></footer>
    </main>
  </HomeLayout>;
}
