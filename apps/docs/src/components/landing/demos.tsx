import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { DOCS_PATHS } from '@/lib/site';

const recipes = [
  { path: '/docs/guides/interactive-messages', title: 'Interactive messages', keywords: 'buttons lists forms carousel booking' },
  { path: '/docs/guides/calls', title: 'Calls', keywords: 'voice phone ring record' },
  { path: '/docs/guides/media', title: 'Send and receive media', keywords: 'image video sticker voice note audio file' },
  { path: '/docs/guides/polls-and-pins', title: 'Polls and pinned messages', keywords: 'vote pin' },
  { path: '/docs/guides/groups', title: 'Groups', keywords: 'participants admins community' },
  { path: '/docs/guides/receive-messages', title: 'Receive messages', keywords: 'onMessage events listener' },
  { path: '/docs/guides/mcp', title: 'MCP server', keywords: 'agent tools claude cursor' },
  { path: '/docs/guides/ai-agent-patterns', title: 'AI agent patterns', keywords: 'llm assistant model reply' },
  { path: '/docs/guides/voxtral', title: 'Voxtral voice assistant', keywords: 'speech transcription talk' },
  { path: '/docs/build/booking-confirmation', title: 'Booking confirmations and reminders', keywords: 'appointment salon' },
  { path: '/docs/build/send-otp', title: 'Send an OTP', keywords: 'code login verification' },
  { path: '/docs/build/support-bot', title: 'Run a support bot', keywords: 'menu handover helpdesk' },
  { path: '/docs/build/whatsapp-bot-python', title: 'Bot in Python', keywords: 'http requests' },
];

function FormDemo() {
  const [size, setSize] = useState('small');
  const [delivery, setDelivery] = useState(true);
  const [gift, setGift] = useState(false);
  const extras = [delivery ? "'delivery'" : '', gift ? "'gift'" : ''].filter(Boolean).join(', ');
  return (
    <div className="live">
      <div className="panel form">
        <p className="panel-title">Your preferences</p>
        <p className="q" id="q-size">Choose a size</p>
        <div className="choices" role="group" aria-labelledby="q-size">
          <label><input type="radio" name="demo-size" checked={size === 'small'} onChange={() => setSize('small')} />Small</label>
          <label><input type="radio" name="demo-size" checked={size === 'large'} onChange={() => setSize('large')} />Large</label>
        </div>
        <p className="q" id="q-extras">Choose extras</p>
        <div className="choices" role="group" aria-labelledby="q-extras">
          <label><input type="checkbox" checked={delivery} onChange={(event) => setDelivery(event.target.checked)} />Delivery</label>
          <label><input type="checkbox" checked={gift} onChange={(event) => setGift(event.target.checked)} />Gift wrapping</label>
        </div>
      </div>
      <pre className="out mono" aria-live="polite">{"{ size: '" + size + "', extras: [" + extras + '] }'}</pre>
    </div>
  );
}

function formatTime(seconds: number) {
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

const callSources = [
  ['File', "'reminder.wav'"],
  ['URL', "'https://example.com/reminder.mp3'"],
  ['Live stream', 'liveStream'],
] as const;

function CallDemo() {
  const [source, setSource] = useState<string>(callSources[0][1]);
  const [record, setRecord] = useState(true);
  const [call, setCall] = useState<'idle' | 'ringing' | 'active' | 'ended' | 'saved'>('idle');
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (call === 'ringing') {
      const timer = window.setTimeout(() => setCall('active'), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1300);
      return () => window.clearTimeout(timer);
    }
    if (call === 'active') {
      const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
      return () => window.clearInterval(timer);
    }
  }, [call]);

  function toggleCall() {
    if (call === 'active' || call === 'ringing') {
      setCall(call === 'active' && record ? 'saved' : 'ended');
      return;
    }
    setElapsed(0);
    setCall('ringing');
  }

  const status = {
    idle: 'Ready to call',
    ringing: 'Ringing…',
    active: 'Active ' + formatTime(elapsed),
    ended: 'Call ended',
    saved: 'Call ended, reply.wav saved',
  }[call];
  const action = { idle: 'Call', ringing: 'Cancel', active: 'Hang up', ended: 'Call again', saved: 'Call again' }[call];
  return (
    <div className="live">
      <div className="segments" role="group" aria-label="Audio to play into the call">
        {callSources.map(([label, value]) => (
          <button type="button" key={label} aria-pressed={source === value} onClick={() => setSource(value)}>{label}</button>
        ))}
      </div>
      <label className="setting">Record the reply <input type="checkbox" role="switch" checked={record} onChange={(event) => setRecord(event.target.checked)} /></label>
      <div className="panel line" data-state={call}>
        <span><b>{status}</b><small className="mono">447700900123</small></span>
        <span className="bars" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</span>
        <button type="button" className="btn small" onClick={toggleCall}>{action}</button>
      </div>
      <pre className="out mono" aria-live="polite">{"await client.startCall(to, " + source + (record ? ", 'reply.wav'" : '') + ');'}</pre>
    </div>
  );
}

const topicNames = ['message.received', 'ack.changed', 'interactive.response'] as const;
type Topic = (typeof topicNames)[number];
const feed: [Topic, string][] = [
  ['message.received', '{ from: "4477…123", body: "Is Friday still free?" }'],
  ['ack.changed', '{ id: "true_4477…3EB0", ack: "delivered" }'],
  ['interactive.response', '{ type: "reply", id: "confirm" }'],
  ['message.received', '{ from: "4477…908", type: "ptt", duration: 12 }'],
  ['ack.changed', '{ id: "true_4477…3EB0", ack: "read" }'],
  ['interactive.response', '{ type: "list", id: "track" }'],
  ['message.received', '{ from: "4477…123", body: "Perfect, see you then" }'],
];

function EventsDemo() {
  const [selected, setSelected] = useState<Topic[]>(['message.received', 'ack.changed']);
  const [cursor, setCursor] = useState(0);
  const region = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!region.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let interval: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(interval);
      if (entry.isIntersecting) interval = window.setInterval(() => setCursor((value) => value + 1), 1600);
    });
    observer.observe(region.current);
    return () => {
      observer.disconnect();
      window.clearInterval(interval);
    };
  }, []);
  const matching = feed.filter(([topic]) => selected.includes(topic));
  const visible = Array.from({ length: Math.min(matching.length, 4) }, (_, i) => matching[(cursor + i) % matching.length]);
  return (
    <div className="live events" ref={region}>
      <div className="topics">
        {topicNames.map((topic) => (
          <label className="setting" key={topic}>
            <code>{topic}</code>
            <input
              type="checkbox"
              role="switch"
              checked={selected.includes(topic)}
              onChange={(event) => {
                const checked = event.target.checked;
                setSelected((current) => checked ? [...current, topic] : current.filter((item) => item !== topic));
                setCursor(0);
              }}
            />
          </label>
        ))}
      </div>
      <div className="panel stream mono">
        <p>{selected.length ? 'GET /api/events?topics=' + topicNames.filter((topic) => selected.includes(topic)).join(',') : 'No topics selected'}</p>
        <ol aria-label="Example events">
          {visible.map(([topic, body], i) => <li key={cursor + i}><b>{topic}</b><span>{body}</span></li>)}
        </ol>
      </div>
    </div>
  );
}

function OtpDemo() {
  const [code, setCode] = useState('');
  const result = code.length < 6 ? undefined : code === '481902' ? 'right' : 'wrong';
  function copyCode() {
    setCode('481902');
    void navigator.clipboard?.writeText('481902').catch(() => {});
  }
  return (
    <div className="live">
      <div className="bubble us still">
        <p><b>481902</b> is your Northwind sign-in code.</p>
        <div className="actions"><button type="button" onClick={copyCode}>Copy code</button></div>
      </div>
      <input
        className="otp-input mono"
        aria-label="Sign-in code"
        value={code}
        inputMode="numeric"
        maxLength={6}
        onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
        data-result={result}
      />
      <p className="state" aria-live="polite" data-otp-state>
        {result === 'right' ? 'The code is correct.' : result === 'wrong' ? 'The code is wrong.' : 'Type the code or tap Copy code.'}
      </p>
    </div>
  );
}

const wave = [3, 5, 9, 14, 8, 5, 11, 17, 12, 6, 4, 9, 15, 19, 13, 7, 5, 10, 16, 11, 6, 4, 8, 13, 18, 12, 7, 5, 9, 14, 10, 6, 4, 7, 11, 8, 5, 3];
function VoiceDemo() {
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const active = playing && position < 100;
  useEffect(() => {
    if (!active) return;
    const interval = window.setInterval(() => setPosition((current) => Math.min(100, current + 1)), 120);
    return () => window.clearInterval(interval);
  }, [active]);
  return (
    <div className="live voice">
      <div className="player">
        <button type="button" className="play" aria-label={active ? 'Pause the voice note' : 'Play the voice note'} onClick={() => {
          if (position >= 100) setPosition(0);
          setPlaying(!active);
        }}>
          <span aria-hidden="true">{active ? '❚❚' : '▶'}</span>
        </button>
        <div className="wave" aria-hidden="true">
          {wave.map((height, i) => <i key={i} style={{ height: height * 2 }} data-played={i < Math.round(position * wave.length / 100) ? '' : undefined} />)}
        </div>
      </div>
      <input type="range" min={0} max={100} value={position} aria-label="Position in the voice note" onChange={(event) => {
        setPlaying(active);
        setPosition(event.target.valueAsNumber);
      }} />
      <p className="state mono"><span>{formatTime(Math.round(position * .12)).slice(1)}</span><span>0:12, no sound in this demo</span></p>
    </div>
  );
}

const days = [['Friday', 5], ['Saturday', 3], ['Sunday', 2]] as const;
function PollDemo() {
  const [vote, setVote] = useState<string>();
  const total = vote ? 11 : 10;
  return (
    <div className="live">
      <p className="panel-title" id="poll-q">Which day?</p>
      <div className="poll" role="group" aria-labelledby="poll-q">
        {days.map(([day, base]) => {
          const count = base + Number(vote === day);
          return (
            <label key={day}>
              <input type="radio" name="demo-poll" checked={vote === day} onChange={() => setVote(day)} />
              <span>{day}</span><em className="mono">{count}</em>
              <span className="bar" aria-hidden="true" style={{ transform: 'scaleX(' + count / total + ')' }} />
            </label>
          );
        })}
      </div>
      <p className="state" aria-live="polite">{total} votes{vote ? '. Your vote is ' + vote + '.' : ''}</p>
    </div>
  );
}

function DocsSearchDemo() {
  const [query, setQuery] = useState('');
  const [path, setPath] = useState('');
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = recipes.filter((recipe) => terms.every((term) => (recipe.title + ' ' + recipe.keywords + ' ' + recipe.path).toLowerCase().includes(term)));
  return (
    <div className="live docs">
      <div className="panel docs-search">
        <input
          type="search"
          aria-label="Search the docs"
          placeholder="Search the docs"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => { setQuery(event.target.value); setPath(''); }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && results[0]) setPath(results[0].path);
          }}
        />
        <div className="docs-search-list" aria-label="Example docs results">
          {results.map((item) => (
            <button key={item.path} type="button" onClick={() => setPath(item.path)} aria-pressed={path === item.path}>
              {item.title}<span className="mono">{item.path}</span>
            </button>
          ))}
          {results.length === 0 && <p>No page matches your search.</p>}
        </div>
      </div>
      <div className="panel call" aria-live="polite">
        <p>The MCP call your agent makes</p>
        <pre className="mono">{path ? 'read_doc { path: ' + JSON.stringify(path) + ' }' : 'search_docs { query: ' + JSON.stringify(query) + ' }'}</pre>
        <a href={path ? '/llms.mdx' + path : '/llms.txt'}>{path ? 'Open this page as Markdown ↗' : 'Open llms.txt ↗'}</a>
      </div>
    </div>
  );
}

const features = [
  { id: 'forms', title: 'Forms', description: 'Collect several answers in one message and read them as a typed object.', methods: ['sendInteractive', 'onFormResponse'], license: 'License required', render: FormDemo },
  { id: 'calls', title: 'Voice calls', description: 'Place or answer a call, play a greeting, and save the caller’s reply.', methods: ['startCall', 'onIncomingCall'], license: 'Licensed preview', render: CallDemo },
  { id: 'events', title: 'Events', description: 'Pick the messages, read receipts and button replies your app should receive.', methods: ['/api/events', 'onMessage'], wide: true, render: EventsDemo },
  { id: 'otp', title: 'One-time codes', description: 'Send a sign-in code the customer can copy with one tap.', methods: ['sendInteractive'], license: 'License required', render: OtpDemo },
  { id: 'voice', title: 'Voice notes', description: 'Send an audio file as a WhatsApp voice note. open-wa converts it for you.', methods: ['sendPtt', 'sendAudio'], flip: true, render: VoiceDemo },
  { id: 'polls', title: 'Polls', description: 'Ask a chat or group a question and receive each vote as an event.', methods: ['sendPoll', 'onPollVote'], render: PollDemo },
  { id: 'search', title: 'Docs search', description: 'See how your coding agent finds docs through openwa.dev/mcp.', methods: ['search_docs', 'read_doc'], wide: true, render: DocsSearchDemo },
];

export function FeatureDemos() {
  const [selected, setSelected] = useState(0);
  const controls = useRef<Array<HTMLButtonElement | null>>([]);
  const feature = features[selected];
  const ActiveDemo = feature.render;

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = features.length - 1;
    const movement: Record<string, number> = {
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowRight: index === last ? 0 : index + 1,
      Home: 0,
      End: last,
    };
    const next = movement[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setSelected(next);
    controls.current[next]?.focus();
  }

  return (
    <div className="feature-deck">
      <div className="feature-tabs" role="tablist" aria-label="Features">
        {features.map((item, index) => (
          <button
            key={item.id}
            id={'feature-tab-' + item.id}
            type="button"
            role="tab"
            aria-selected={selected === index}
            aria-controls="feature-panel"
            tabIndex={selected === index ? 0 : -1}
            ref={(element) => { controls.current[index] = element; }}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => handleKey(event, index)}
          >
            {item.title}
          </button>
        ))}
      </div>
      <div
        className={'feature-panel' + (feature.wide ? ' feature-wide' : '') + (feature.flip ? ' flip' : '')}
        id="feature-panel"
        role="tabpanel"
        aria-labelledby={'feature-tab-' + feature.id}
      >
        <div className="feature-preview"><ActiveDemo /></div>
        <div className="feature-details">
          <p className="feature-simulation">Browser simulation</p>
          <p>{feature.description}</p>
          <ul className="feature-methods" aria-label="API methods">
            {feature.methods.map((method) => <li key={method}><code>{method}</code></li>)}
          </ul>
          {feature.license && <a className="need" href={DOCS_PATHS.pricing}>{feature.license}</a>}
        </div>
      </div>
    </div>
  );
}
