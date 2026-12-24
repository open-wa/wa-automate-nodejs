import { useState } from 'react';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import {
  ArrowLeft, ArrowRight, AudioLines, BookOpen, Bot, CalendarCheck, Copy, KeyRound, MessageSquare, Server, ShieldCheck, Sticker, Users, Workflow, Zap, Sparkles, type LucideIcon,
} from 'lucide-react';
import { CopyButton } from '@/components/landing/copy-button';
import { GrowthMetricsPreference } from '@/components/growth-metrics-preference';
import chatGlass from '@/assets/chat-glass.webp';
import { recordGrowthEvent } from '@/lib/growth-metrics';
import { baseOptions } from '@/lib/layout.shared';
import { CURRENT_VERSION, DOCS_PATHS, REPO_URL } from '@/lib/site';
import { NPM_PACKAGE_URL } from '@/lib/homepage';
import { LOCALE_TAGS, apiReferencePath, localizePath } from '@/lib/i18n';
import { GUIDE_GROUPS, HOMEPAGE_JOBS, LOCAL_HOMEPAGES, otherHomepages, type HomepageLocale, type LocalHomeCopy } from '@/lib/homepage-i18n';

const runCommand = 'npm init @open-wa@latest my-bot';
const jobIcons: Record<string, LucideIcon> = {
  [DOCS_PATHS.bookingConfirmation]: CalendarCheck,
  [DOCS_PATHS.sendOtp]: KeyRound,
  [DOCS_PATHS.supportBot]: Bot,
  [DOCS_PATHS.media]: Sticker,
  '/docs/guides/n8n-whatsapp': Workflow,
  '/docs/guides/chatgpt-always-on': Sparkles,
  '/docs/tools/sound-sticker-studio': Sticker,
  '/docs/build/sound-sticker-reply': MessageSquare,
  '/docs/build/send-voice-note': AudioLines,
  '/docs/build/group-moderation': Users,
};
const guideIcons = [MessageSquare, Zap, Server];

function MessageExample({ copy, link, locale }: { copy: LocalHomeCopy; link: (path: string) => string; locale: HomepageLocale }) {
  const [mode, setMode] = useState<'HTTP' | 'Node.js'>('HTTP');
  const { example } = copy;
  const NextArrow = locale === 'ar' ? ArrowLeft : ArrowRight;
  // The generated method reference is English, so Arabic explains sendText in the translated guide.
  const sendTextHref = locale === 'ar' ? link(DOCS_PATHS.sendMessage) : `${link(DOCS_PATHS.referenceClient)}#sendtext`;
  const code = mode === 'HTTP'
    ? `curl -X POST http://localhost:8080/api/messages/sendText \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "to": "${example.recipient}",\n    "content": "${example.message}"\n  }'`
    : `await client.sendText(\n  '${example.recipient}',\n  '${example.message}'\n);`;
  const sendText = <a href={sendTextHref}><code>sendText</code></a>;

  return <div className="landing-example">
    <div className="landing-example-art" aria-hidden="true"><img src={chatGlass} alt="" /></div>
    <div className="landing-code">
      <div className="landing-code-toolbar" dir="ltr">
        <div className="landing-example-switch" role="group" aria-label={example.language}>
          {(['HTTP', 'Node.js'] as const).map((language) => <button type="button" key={language} aria-pressed={mode === language} onClick={() => setMode(language)}>{language}</button>)}
        </div>
        <CopyButton className="landing-copy" icon={Copy} value={code} label={copy.copy.code} text={copy.copy} />
      </div>
      <div className="landing-code-body">
        <p>{mode === 'HTTP'
          ? <>{example.http[0]}<a href={`${link(DOCS_PATHS.quickstart)}#2-start-and-link-whatsapp`}>{example.http[1]}</a>{example.http[2]}<a href={`${link(DOCS_PATHS.quickstart)}#3-send-a-message`}>{example.http[3]}</a>{example.http[4]}{sendText}{example.http[5]}</>
          : <>{example.node[0]}<a href={link(DOCS_PATHS.customCode)}>{example.node[1]}</a>{example.node[2]}{sendText}.</>}</p>
        <p className="landing-example-instructions">{example.instructions[0]}<code dir="ltr">{example.recipient}</code>{example.instructions[1]}<a href={`${link('/docs/guides/chatid-primer')}#phone-numbers-and-direct-contact-ids`}>{example.instructions[2]}</a>{example.instructions[3]}</p>
        <pre dir="ltr"><code>{code}</code></pre>
      </div>
      <div className="landing-example-result"><MessageSquare size={21} /><div><span>{example.illustration}</span><p>{example.message}</p></div></div>
      <div className="landing-example-footer"><span>{example.footer}</span><a href={link(DOCS_PATHS.quickstart)}>{copy.primary} <NextArrow size={14} /></a></div>
    </div>
  </div>;
}

/** A translated homepage: the English homepage's sections, with the jobs grid in place of the run options. */
export function LocalizedHomepage({ locale }: { locale: HomepageLocale }) {
  const copy = LOCAL_HOMEPAGES[locale]!;
  const rtl = locale === 'ar';
  const NextArrow = rtl ? ArrowLeft : ArrowRight;
  // /openwa has no Arabic version, so Arabic links go to the English page.
  const link = (path: string) => (rtl && path === '/openwa' ? path : localizePath(path, locale));
  const jobHrefs: readonly string[] = copy.jobHrefs ?? HOMEPAGE_JOBS;

  return <HomeLayout {...baseOptions(locale)} className="landing-layout">
    <main className="landing">
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-hero-copy">
          <h1 id="landing-title">{copy.h1[0]}<br />{copy.h1[1]}<br /><span>{copy.h1[2]}</span></h1>
          <p className="landing-lead">{copy.lead}</p>
          <p className="landing-requirements">{copy.requirements[0]}<a href={`${link(DOCS_PATHS.quickstart)}#1-create-your-project`}>{copy.requirements[1]}</a>{copy.requirements[2]}</p>
          <ol className="landing-steps" aria-label={copy.stepsLabel}>{copy.steps.map((step, index) => <li key={step}><span>{index + 1}</span> {step}</li>)}</ol>
          <p className="landing-command-label">{copy.commandLabel[0]}<a href={DOCS_PATHS.projectBuilder}>{copy.commandLabel[1]}</a>:</p>
          <div className="landing-command" dir="ltr"><span aria-hidden="true">$</span><code>{runCommand}</code><CopyButton className="landing-copy" icon={Copy} value={runCommand} label={copy.copy.command} text={copy.copy} onCopied={() => recordGrowthEvent({ event: 'setup_command_copy', source: 'homepage', setup: 'undecided' })} /></div>
          <div className="landing-actions"><a className="landing-button landing-primary" href={link(DOCS_PATHS.quickstart)}>{copy.primary} <NextArrow size={17} /></a><a className="landing-button landing-secondary" href={link(apiReferencePath(locale))}>{copy.secondary}</a></div>
          <p className="landing-setup-link">{copy.setup[0]}<code>cd my-bot</code>{copy.setup[1]}<code>npm start</code>{copy.setup[2]}<a href="http://localhost:8080/dashboard/" target="_blank" rel="noreferrer">{copy.setup[3]}</a>{copy.setup[4]}<a href={link(DOCS_PATHS.quickstart)}>{copy.setup[5]}</a>{copy.setup[6]}</p>
        </div>
        <MessageExample copy={copy} link={link} locale={locale} />
      </section>
      <nav className="landing-shortcuts" aria-label={copy.shortcuts.label}><span>{copy.shortcuts.label}</span><a href={link(apiReferencePath(locale))}><BookOpen size={16} />{copy.shortcuts.client}</a>
        {rtl ? <>
          <a href={link(DOCS_PATHS.sendMessage)}>إرسال رسالة</a>
          <a href={link('/docs/tools/voice-note-converter')}>تحويل ملف صوتي إلى رسالة صوتية</a>
        </> : <>
          <a href={`${link(DOCS_PATHS.referenceClient)}#sendtext`}><code>sendText</code></a>
          <a href={`${link(DOCS_PATHS.referenceClient)}#getallchats`}><code>getAllChats</code></a>
        </>}
        <a href={link(DOCS_PATHS.sessionEvents)}>{copy.shortcuts.events}</a><a href={link(DOCS_PATHS.errorHandling)}>{copy.shortcuts.troubleshooting} <NextArrow size={15} /></a></nav>
      <section className="landing-section" aria-labelledby="jobs-heading"><div className="landing-section-heading"><h2 id="jobs-heading">{copy.jobsTitle}</h2><a className="landing-arrow-link" href={link('/docs/build')}>{copy.jobsLink} <NextArrow size={16} /></a></div>
        <div className="landing-guides">{jobHrefs.map((href, index) => {
          const [title, description, label] = copy.jobs[index];
          const Icon = jobIcons[href] ?? MessageSquare;
          return <article key={href}><Icon size={24} /><h3>{title}</h3><p>{description}</p><div><a className="landing-arrow-link" href={link(href)}>{label}<NextArrow size={15} /></a></div></article>;
        })}</div>
      </section>
      <section className="landing-section" aria-labelledby="guides-heading"><div className="landing-section-heading"><h2 id="guides-heading">{copy.guidesTitle}</h2><a className="landing-arrow-link" href={link(DOCS_PATHS.overview)}>{copy.guidesLink} <NextArrow size={16} /></a></div>
        <div className="landing-guides">{GUIDE_GROUPS.map((hrefs, index) => {
          const group = copy.guides[index];
          const Icon = guideIcons[index];
          return <article key={group.title}><Icon size={24} /><h3>{group.title}</h3><p>{group.description}</p><div>{hrefs.map((href, linkIndex) => <a key={href} className="landing-arrow-link" href={link(href === DOCS_PATHS.referenceClient ? apiReferencePath(locale) : href)}>{group.links[linkIndex]}<NextArrow size={15} /></a>)}</div></article>;
        })}</div>
      </section>
      <section className="landing-license"><ShieldCheck size={30} /><div><h2>{copy.license.title}</h2><p>{copy.license.text}</p></div><a className="landing-button ow-license-foil" href={link(DOCS_PATHS.licensedFeatures)}>{copy.license.link} <NextArrow size={16} /></a></section>
      <section className="landing-section" aria-labelledby="faq-heading" id="faq">
        <div className="landing-section-heading"><h2 id="faq-heading">{copy.faqTitle}</h2><a className="landing-arrow-link" href={link('/docs/licensing/pricing')}>{copy.faqLink} <NextArrow size={16} /></a></div>
        <div className="landing-faq">{copy.faqs.map(({ question, answer, href, label }) => <article key={question}><h3>{question}</h3><p>{answer}</p><a className="landing-arrow-link" href={href.startsWith('/') ? link(href) : href}>{label}<NextArrow size={15} /></a></article>)}</div>
      </section>
      <GrowthMetricsPreference />
      <footer className="landing-footer"><div><strong>{copy.footer.name}</strong><span>{copy.footer.tagline} <a href={DOCS_PATHS.releases}>{copy.footer.version} {CURRENT_VERSION}</a></span></div><nav aria-label={copy.footer.label}><a href={link(DOCS_PATHS.overview)}>{copy.footer.docs}</a><a href={NPM_PACKAGE_URL}>@open-wa/wa-automate ↗</a><a href={REPO_URL}>GitHub ↗</a><a href="https://discord.gg/dpan7EYE3t">{copy.footer.community} ↗</a><a href={link(DOCS_PATHS.licensedFeatures)}>{copy.footer.licensing}</a><a href={link('/openwa')} hrefLang={rtl ? 'en' : undefined}>{copy.footer.history}</a>{otherHomepages(locale).map(({ locale: other, href, name }) => <a key={other} href={href} hrefLang={LOCALE_TAGS[other]}>{name}</a>)}</nav></footer>
    </main>
  </HomeLayout>;
}
