import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'fumadocs-ui/provider/base';
import { Copy, Moon, Sun } from 'lucide-react';
import chatGlass from '@/assets/chat-glass.webp';
import { GrowthMetricsPreference } from '@/components/growth-metrics-preference';
import { recordGrowthEvent } from '@/lib/growth-metrics';
import { HOMEPAGE_FAQS, NPM_PACKAGE_URL } from '@/lib/homepage';
import { otherHomepages } from '@/lib/homepage-i18n';
import { LOCALE_TAGS } from '@/lib/i18n';
import { DOCS_PATHS, REPO_URL } from '@/lib/site';
import { FeatureDemos } from './landing/demos';
import { docs, starterPrompt, starts, type Start } from './landing/jobs';
import { Playground } from './landing/playground';
import { CopyButton } from './landing/copy-button';

const pricing = DOCS_PATHS.pricing;
const sections = [
  ['readme', 'Readme'],
  ['features', 'Features'],
  ['playground', 'Playground'],
  ['mcp', 'MCP'],
  ['agents', 'Agents'],
  ['pricing', 'Pricing'],
  ['faq', 'FAQ'],
] as const;

const session = [
  ['Fetch', 'openwa.dev/llms.txt'],
  ['open-wa-docs', 'search_docs "interactive buttons"'],
  ['open-wa-docs', 'read_doc /docs/guides/calls'],
  ['Write', 'bot.ts'],
  ['Bash', 'npm start'],
];

const agentColumns = [
  {
    title: 'Find the docs',
    description: 'Start at llms.txt and fetch the pages your agent needs as Markdown.',
    url: '/llms.txt',
    link: 'Open llms.txt',
  },
  {
    title: 'Start a local project',
    description: 'Use the generator to start Easy API and link a WhatsApp account.',
    url: DOCS_PATHS.quickstart,
    link: 'Follow the quick start',
  },
  {
    title: 'Check what happened',
    description: 'Use the health endpoint to check readiness and the send result to confirm acceptance.',
    url: '/docs/guides/send-message-api',
    link: 'Read about send errors',
  },
];

const mcpConfig = `const apiKey = process.env.WA_API_KEY;
if (!apiKey) throw new Error('Set WA_API_KEY first.');

export default {
  host: '127.0.0.1',
  port: 8080,
  apiKey,
  mcp: { enabled: true, events: { enabled: true } },
};`;

const mcpEvents = [
  ['message.received', 'An incoming message arrives.'],
  ['ack.changed', 'A message’s delivery or read status changes.'],
  ['session.state.changed', 'The linked account changes connection state.'],
] as const;

function EasyApiMcpSection() {
  return (
    <section id="mcp" aria-labelledby="mcp-title">
      <h2 className="label" id="mcp-title">WhatsApp tools and events over MCP</h2>
      <p className="lede">Connect an MCP client to your Easy API instance to read chats, send replies, and follow WhatsApp updates.</p>
      <div className="mcp-panel">
        <div className="mcp-setup">
          <div className="start-toolbar">
            <code>wa.config.mjs</code>
            <CopyButton className="icon-copy" icon={Copy} label="Copy MCP configuration" value={mcpConfig} />
          </div>
          <div className="start-body" tabIndex={0} role="region" aria-label="Local Easy API MCP configuration">
            <pre>{mcpConfig}</pre>
          </div>
          <div className="mcp-links">
            <a href="/docs/guides/mcp">Set up MCP locally ↗</a>
            <a href="/docs/guides/chatgpt-always-on">Connect ChatGPT Work ↗</a>
          </div>
        </div>

        <div className="mcp-events">
          <h3>MCP Events</h3>
          <p>Poll, stream, or subscribe by webhook.</p>
          <dl>
            {mcpEvents.map(([name, description]) => (
              <div key={name}>
                <dt><code>{name}</code></dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
          <a href="/docs/guides/mcp-events">Read the MCP Events guide ↗</a>
        </div>
      </div>
    </section>
  );
}

function HeroActions() {
  return (
    <div className="hero-actions">
      <CopyButton value={starterPrompt} label="Copy setup prompt" className="btn solid" />
      <a className="btn ghost" href={docs}>Read the docs</a>
    </div>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const next = resolvedTheme === 'dark' ? 'light' : 'dark';
  const Icon = next === 'light' ? Sun : Moon;
  return (
    <button
      type="button"
      className="theme"
      aria-label={'Switch to ' + next + ' mode'}
      onClick={() => setTheme(next)}
    >
      <Icon size={14} aria-hidden="true" /> {next === 'light' ? 'Light' : 'Dark'}
    </button>
  );
}

function SetupBox({ kind }: { kind: Start }) {
  const setup = starts[kind];

  return (
    <div className="start">
      <div className="start-toolbar">
        <span className="setup-label">{setup.label}</span>
        <CopyButton
          className="btn small ghost"
          label={setup.copyLabel}
          value={setup.text}
          onCopied={kind === 'cli'
            ? () => recordGrowthEvent({ event: 'setup_command_copy', source: 'homepage', setup: 'undecided' })
            : undefined}
        />
      </div>
      <div className="start-body" tabIndex={0} role="region" aria-label={setup.label}>
        <pre>{setup.text}</pre>
      </div>
      <p className="start-note">{setup.note}</p>
    </div>
  );
}

const exeDevPrompt = [
  'Set up open-wa Easy API on this exe.dev VM from the latest published @open-wa/wa-automate npm release. Resolve the version once and pin it for restarts. Use Node.js 22.21.1 or newer and a supported browser.',
  'Follow https://openwa.dev/docs/getting-started/easy-api and https://openwa.dev/docs/operations/security-and-deployment. Run it as a systemd service with a dedicated working directory on the persistent disk. Keep the session there and store a generated WA_API_KEY in a file readable only by the service user.',
  'Bind Easy API to 127.0.0.1:8080. Point the exe.dev HTTPS proxy at port 8080 and keep it private. Verify the service starts, then tell me how to open the private /dashboard/ and link my own account by QR. Treat pairing as pending until I scan. Keep the API key and pairing data out of your reply.',
].join('\n\n');
const exeDevDeployUrl = 'https://exe.dev/new?' + new URLSearchParams({ prompt: exeDevPrompt });
const dockerGuide = '/docs/getting-started/docker';

function DeploymentOptions() {
  return (
    <section className="deployment-options" id="deploy" aria-labelledby="deploy-title">
      <h3 id="deploy-title">Deploy open-wa</h3>
      <ul className="deploy-grid">
        <li>
          <h4>exe.dev</h4>
          <p>Shelley sets up Easy API on a private VM. You link your WhatsApp account.</p>
          <a className="btn ghost small" href={exeDevDeployUrl}>Deploy on exe.dev ↗</a>
        </li>
        <li>
          <h4>DigitalOcean</h4>
          <p>Start with a Docker Droplet, then install open-wa with the Docker guide.</p>
          <a className="btn ghost small" href="https://marketplace.digitalocean.com/apps/docker">Create a Docker Droplet ↗</a>
        </li>
        <li>
          <h4>Your own server</h4>
          <p>Run the open-wa Docker image with a persistent session volume.</p>
          <a className="btn ghost small" href={dockerGuide}>Open the Docker guide ↗</a>
        </li>
      </ul>
    </section>
  );
}

export function LandingPage() {
  const body = useRef<HTMLElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const [activeSection, setActiveSection] = useState<string>('readme');

  useEffect(() => {
    const content = Array.from(body.current?.querySelectorAll<HTMLElement>(':scope > section[id]') ?? []);
    let frame = 0;

    function update() {
      const top = (navigation.current?.offsetHeight ?? 48) + 12;
      let active = content[0]?.id ?? 'readme';
      for (const section of content) {
        if (section.getBoundingClientRect().top > top) break;
        active = section.id;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        const target = content.find((section) => '#' + section.id === window.location.hash);
        active = target?.id ?? content.at(-1)?.id ?? active;
      }
      setActiveSection(active);
    }

    function scheduleUpdate() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('hashchange', scheduleUpdate);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('hashchange', scheduleUpdate);
    };
  }, []);

  return (
    <div className="openwa-home">
      <a className="skip" href="#main">Skip to content</a>
      <div className="page">
        <header className="cover">
          <a className="brand" href="/" aria-label="open-wa home">
            <img src="/logo.png" width={22} height={22} alt="" /> open-wa
          </a>
          <div className="cover-art" aria-hidden="true">
            <img src={chatGlass} alt="" fetchPriority="high" />
          </div>
          <div className="hero">
            <h1>Turn a WhatsApp account into an API.</h1>
            <p>An open-source Node.js toolkit for automating WhatsApp Web on your own server.</p>
            <HeroActions />
          </div>
          <div className="cover-foot">
            <nav aria-label="Project">
              <a href={REPO_URL}>GitHub</a><a href={NPM_PACKAGE_URL}>npm</a><a href="/llms.txt">llms.txt</a>
            </nav>
            <ThemeToggle />
          </div>
        </header>

        <div className="readme">
          <nav className="tabs" aria-label="Sections" ref={navigation}>
            {sections.map(([id, label]) => (
              <a key={id} href={'#' + id} aria-current={activeSection === id ? 'location' : undefined}>{label}</a>
            ))}
            <a className="nav-source" href={REPO_URL}>GitHub <span aria-hidden="true">↗</span></a>
          </nav>

          <main id="main" className="body" ref={body}>
            <section id="readme" aria-labelledby="readme-title">
              <h2 className="sr-only" id="readme-title">Readme</h2>
              <div className="setup-stack">
                <SetupBox kind="prompt" />
                <SetupBox kind="cli" />
                <DeploymentOptions />
              </div>
            </section>

            <section id="features" aria-labelledby="features-title">
              <h2 className="sr-only" id="features-title">Features</h2>
              <FeatureDemos />
              <a className="feature-reference" href={DOCS_PATHS.referenceClient}>Browse the API reference ↗</a>
            </section>

            <Playground />
            <EasyApiMcpSection />

            <section id="agents" aria-labelledby="agents-title">
              <h2 className="label" id="agents-title">Build with a coding agent</h2>
              <div className="agents">
                <figure className="session">
                  <figcaption>Example agent session</figcaption>
                  <div className="session-body mono">
                    <p className="ask"><b aria-hidden="true">&gt;</b> Confirm salon bookings with reply buttons and answer WhatsApp calls with a greeting.</p>
                    <div className="steps">
                      {session.map(([tool, arg]) => <div key={arg}><b>{tool}</b><span>{arg}</span></div>)}
                    </div>
                    <p className="done">The bot sends Confirm and Reschedule buttons and plays greeting.wav on incoming calls.</p>
                  </div>
                </figure>
                <div className="columns">
                  {agentColumns.map((column) => (
                    <div className="column" key={column.title}>
                      <h3>{column.title}</h3>
                      <p>{column.description}</p>
                      <a href={column.url}>{column.link} ↗</a>
                    </div>
                  ))}
                </div>
              </div>
              <details className="agent-setup">
                <summary>Connect your agent to the docs</summary>
                <div className="setup-stack">
                  <SetupBox kind="mcp" />
                  <SetupBox kind="llms" />
                </div>
              </details>
            </section>

            <section id="pricing" aria-labelledby="pricing-title">
              <div className="plans flip">
                <div>
                  <h2 id="pricing-title">Free to run</h2>
                  <p>Receive messages and reply with plain text for free. Starting new chats, sending interactive messages and making calls require a license for the sending number.</p>
                </div>
                <a className="btn solid" href={pricing}>View pricing</a>
              </div>
            </section>

            <section id="faq" aria-labelledby="faq-title">
              <h2 className="label" id="faq-title">WhatsApp API FAQ</h2>
              <div className="faq-list">
                {HOMEPAGE_FAQS.map(({ question, answer, href, label }) => (
                  <details className="faq-item" key={question}>
                    <summary>{question}</summary>
                    <p>{answer}</p>
                    <a href={href}>{label} ↗</a>
                  </details>
                ))}
              </div>
            </section>

          </main>

          <footer className="foot">
            <div className="footer-actions"><HeroActions /></div>
            <p>open-wa (OpenWA) is an independent open-source project, published since 2019.</p>
            <nav aria-label="Footer">
              <a href={docs}>Docs</a>
              <a href={DOCS_PATHS.projectBuilder}>Create a project</a>
              <a href={pricing}>Pricing</a>
              <a href={REPO_URL}>GitHub</a>
              <a href={REPO_URL + '/releases'}>Releases</a>
              <a href="/openwa">About OpenWA</a>
              {otherHomepages('en').map(({ locale, href, name }) => (
                <a key={locale} href={href} hrefLang={LOCALE_TAGS[locale]} lang={LOCALE_TAGS[locale]}>{name}</a>
              ))}
            </nav>
            <div className="metrics"><GrowthMetricsPreference /></div>
          </footer>
        </div>
      </div>
    </div>
  );
}
