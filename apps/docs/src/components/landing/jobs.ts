export const chat = '447700900123@c.us';
export const docs = '/docs';
export const markdown = 'https://openwa.dev/llms.mdx/docs';

export const formats = {
  prompt: { label: 'Prompt', file: 'prompt.txt', language: 'text' },
  ts: { label: 'TypeScript', file: 'bot.ts', language: 'ts' },
  http: { label: 'HTTP', file: 'send.sh', language: 'bash' },
  mcp: { label: 'MCP', file: 'tools/call', language: 'json' },
} as const;

export type Format = keyof typeof formats;

type Job = {
  tab: string;
  description: string;
  licensed: boolean;
  guide: string;
  guideLabel: string;
  hint: string;
  prompt: string;
  ts: string;
  http: string;
  mcp: string;
};

const json = (value: unknown) => JSON.stringify(value, null, 2);
const post = (route: string, body: unknown) =>
  [
    `curl --fail-with-body http://localhost:8080/api/${route} \\`,
    '  -H "X-API-Key: $WA_API_KEY" \\',
    "  -H 'Content-Type: application/json' \\",
    `  --data '${json(body).replaceAll("'", `'"'"'`)}'`,
  ].join('\n');
const tool = (name: string, args: unknown) => json({ name, arguments: args });

const booking = {
  type: 'buttons',
  body: 'Your cut with Sam is on Thursday at 14:30.',
  actions: [
    { type: 'reply', id: 'confirm', label: 'Confirm' },
    { type: 'reply', id: 'reschedule', label: 'Reschedule' },
  ],
};

const otp = {
  type: 'buttons',
  body: '481902 is your Northwind sign-in code. It expires in 5 minutes.',
  actions: [{ type: 'copy', label: 'Copy code', code: '481902' }],
};

const menu = {
  type: 'list',
  body: 'What do you need help with?',
  buttonLabel: 'View services',
  sections: [
    {
      title: 'Orders',
      rows: [
        { id: 'track', title: 'Track an order', description: 'Live courier status' },
        { id: 'return', title: 'Start a return' },
      ],
    },
    { title: 'Account', rows: [{ id: 'human', title: 'Talk to a person' }] },
  ],
};

export const jobs = {
  booking: {
    tab: 'Booking buttons',
    description: 'Send Confirm and Reschedule buttons, then branch on the reply ID.',
    licensed: true,
    guide: '/build/booking-confirmation',
    guideLabel: 'Booking confirmation recipe',
    hint: 'Tap a button in the chat.',
    prompt: `Using open-wa, send a booking confirmation to ${chat} with Confirm and Reschedule reply buttons. Reply with the appointment time if the customer taps Confirm. Send three free slots as a list if the customer taps Reschedule.

Read ${markdown}/guides/interactive-messages before you write any code.`,
    ts: `import { create } from '@open-wa/wa-automate';

const client = await create({ licenseKey: process.env.WA_LICENSE_KEY });

client.onInteractiveResponse(async (response) => {
  if (response.id === 'confirm') {
    await client.sendText(response.chatId, 'See you Thursday at 14:30.');
  }
});

await client.sendInteractive('${chat}', {
  type: 'buttons',
  body: 'Your cut with Sam is on Thursday at 14:30.',
  actions: [
    { type: 'reply', id: 'confirm', label: 'Confirm' },
    { type: 'reply', id: 'reschedule', label: 'Reschedule' },
  ],
});`,
    http: post('messages/sendInteractive', { to: chat, content: booking }),
    mcp: tool('messages.sendInteractive', { to: chat, content: booking }),
  },
  otp: {
    tab: 'One-time code',
    description: 'Send a sign-in code that the customer can copy with one tap.',
    licensed: true,
    guide: '/build/send-otp',
    guideLabel: 'Send an OTP recipe',
    hint: 'Tap Copy code.',
    prompt: `Add sign-in codes over WhatsApp to our Express app with the open-wa Easy API. Six digits, stored hashed, five-minute expiry, five attempts, one resend a minute, delivered with a Copy code button.

Follow ${markdown}/build/send-otp and ${markdown}/guides/interactive-messages.`,
    ts: `import { randomInt } from 'node:crypto';
import { create } from '@open-wa/wa-automate';

const client = await create({ licenseKey: process.env.WA_LICENSE_KEY });
const code = String(randomInt(0, 1_000_000)).padStart(6, '0');

await client.sendInteractive('${chat}', {
  type: 'buttons',
  body: \`\${code} is your Northwind sign-in code. It expires in 5 minutes.\`,
  actions: [{ type: 'copy', label: 'Copy code', code }],
});`,
    http: post('messages/sendInteractive', { to: chat, content: otp }),
    mcp: tool('messages.sendInteractive', { to: chat, content: otp }),
  },
  calls: {
    tab: 'Voice calls',
    description: 'Answer a call with a recorded greeting and save the caller’s reply.',
    licensed: true,
    guide: '/guides/calls',
    guideLabel: 'Calls guide',
    hint: 'Call the bot.',
    prompt: `Make our open-wa bot answer WhatsApp audio calls. Play greeting.wav, record each caller to a new file under calls/, and text them "Thanks, we'll call you back" once they hang up.

Read ${markdown}/guides/calls first. If we want a talking assistant later, see ${markdown}/guides/voxtral.`,
    ts: `import { create } from '@open-wa/wa-automate';

const client = await create({ licenseKey: process.env.WA_LICENSE_KEY });

await client.onIncomingCall(async (call) => {
  await call.accept('greeting.wav', \`calls/\${Date.now()}.wav\`);
});

await client.onCallState(async (call) => {
  if (call.terminal) console.log('Call ended, recording saved.');
});

// Or place the call yourself.
await client.startCall('${chat}', 'reminder.wav', 'reply.wav');`,
    http: post('calls/startCall', {
      to: chat,
      microphone: 'https://example.com/reminder.mp3',
      speaker: 'reply.wav',
    }),
    mcp: tool('calls.startCall', {
      to: chat,
      microphone: 'https://example.com/reminder.mp3',
      speaker: 'reply.wav',
    }),
  },
  menu: {
    tab: 'Service menu',
    description: 'Group menu items into sections and route replies by the selected row ID.',
    licensed: true,
    guide: '/guides/interactive-messages',
    guideLabel: 'Interactive messages guide',
    hint: 'Open the list and pick a row.',
    prompt: `Build a support menu with open-wa. Greet anyone who messages us with a list: Track an order, Start a return, Talk to a person. Branch on the selected row ID, and hand the chat to our team when they pick "human".

Read ${markdown}/guides/interactive-messages and ${markdown}/build/support-bot.`,
    ts: `import { create } from '@open-wa/wa-automate';

const client = await create({ licenseKey: process.env.WA_LICENSE_KEY });

client.onInteractiveResponse(async (response) => {
  if (response.type !== 'list') return;
  if (response.id === 'track') await client.sendText(response.chatId, 'Out for delivery, arriving by 6pm.');
});

await client.sendInteractive('${chat}', {
  type: 'list',
  body: 'What do you need help with?',
  buttonLabel: 'View services',
  sections: [
    { title: 'Orders', rows: [
      { id: 'track', title: 'Track an order', description: 'Live courier status' },
      { id: 'return', title: 'Start a return' },
    ] },
    { title: 'Account', rows: [{ id: 'human', title: 'Talk to a person' }] },
  ],
});`,
    http: post('messages/sendInteractive', { to: chat, content: menu }),
    mcp: tool('messages.sendInteractive', { to: chat, content: menu }),
  },
  sticker: {
    tab: 'Sound sticker',
    description: 'Pair a sticker with a short clip that plays when the recipient taps it.',
    licensed: false,
    guide: '/guides/media',
    guideLabel: 'Media guide',
    hint: 'Tap the sticker to play it.',
    prompt: `Using open-wa, reply to every order confirmation with our mascot as a sound sticker: mascot.png plus chime.ogg. Convert the clip to mono Ogg Opus with ffmpeg if it isn't already, and fall back to a plain sticker when the account can't send sound stickers yet.

Read ${markdown}/guides/media.`,
    ts: `import { create } from '@open-wa/wa-automate';

const client = await create({ sessionId: 'shop' });

await client.sendSoundSticker('${chat}', './mascot.png', './chime.ogg');

// A plain sticker takes an image or a short video.
await client.sendSticker('${chat}', './mascot.png');`,
    http: post('messages/sendSoundSticker', {
      to: chat,
      sticker: 'https://example.com/mascot.png',
      sound: 'https://example.com/chime.ogg',
    }),
    mcp: tool('messages.sendSoundSticker', {
      to: chat,
      sticker: 'https://example.com/mascot.png',
      sound: 'https://example.com/chime.ogg',
    }),
  },
  ai: {
    tab: 'AI replies',
    description: 'Pass an incoming WhatsApp message to your model and send its reply.',
    licensed: false,
    guide: '/guides/ai-agent-patterns',
    guideLabel: 'AI agent patterns',
    hint: 'Ask it something as the customer.',
    prompt: `Build a WhatsApp assistant for our restaurant with open-wa and the Claude API. Answer text messages using our opening hours and menu, keep the last ten turns per chat, skip groups and our own messages, and send at most one reply every two seconds.

Read ${markdown}/guides/ai-agent-patterns and ${markdown}/guides/receive-messages.`,
    ts: `import { create } from '@open-wa/wa-automate';
import { answer } from './assistant';

const client = await create({ sessionId: 'front-desk' });

client.onMessage(async (message) => {
  if (message.type !== 'chat' || message.fromMe) return;

  const reply = await answer(message.from, message.body);
  await client.sendText(message.from, reply);
});`,
    http: `# Stream incoming messages, then answer over HTTP.
curl -N -H "X-API-Key: $WA_API_KEY" \\
  'http://localhost:8080/api/events?topics=message.received'

${post('messages/sendText', { to: chat, content: 'Yes, a table for four at 19:30 is free.' })}`,
    mcp: `// wa.config.mjs: let Claude Code or Cursor act on the session.
export default {
  apiKey: process.env.WA_API_KEY,
  mcp: { enabled: true, path: '/mcp' },
};

// Then point the client at http://127.0.0.1:8080/mcp
// and send the key as X-API-Key.`,
  },
} satisfies Record<string, Job>;

export type JobId = keyof typeof jobs;

export const starterPrompt = `Build with open-wa (https://openwa.dev), the self-hosted WhatsApp automation toolkit for Node.js.

Before you write code, read https://openwa.dev/llms.txt. Then fetch the Markdown for each feature you use from ${markdown}/<path>.

1. Scaffold: npm init @open-wa@latest my-bot -- --mode easy-api
2. In my-bot, put a long random WA_API_KEY in .env and run npm start. I'll scan the QR code.
3. Poll http://127.0.0.1:8080/health until connected and session.ready are true.
4. Then build this: <describe the job>`;

export const starts = {
  prompt: {
    label: 'Setup prompt',
    copyLabel: 'Copy prompt',
    text: starterPrompt,
    note: 'Paste into your coding agent and describe what to build on the last line.',
  },
  cli: {
    label: 'CLI',
    copyLabel: 'Copy command',
    text: 'npm init @open-wa@latest my-bot',
    note: 'Choose Easy API or SDK in the project wizard.',
  },
  mcp: {
    label: 'Docs MCP',
    copyLabel: 'Copy command',
    text: 'claude mcp add --transport http open-wa-docs https://openwa.dev/mcp',
    note: 'For other clients, add https://openwa.dev/mcp as an HTTP server. It needs no key.',
  },
  llms: {
    label: 'llms.txt',
    copyLabel: 'Copy instruction',
    text: 'Read https://openwa.dev/llms.txt before writing open-wa code.',
    note: 'Add this line to your AGENTS.md or CLAUDE.md.',
  },
} as const;

export type Start = keyof typeof starts;

const escape = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

type Rule = readonly [pattern: string, className: string];

const rules: Record<'ts' | 'bash' | 'json', readonly Rule[]> = {
  ts: [
    [String.raw`(?:^|(?<=\s))\/\/[^\n]*`, 'tok-comment'],
    [String.raw`"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|` + '`(?:\\\\.|[^`\\\\])*`', 'tok-string'],
    [String.raw`\b(?:import|from|const|await|async|if|return|export|default)\b`, 'tok-keyword'],
    [String.raw`\b[A-Za-z]\w*(?=\()`, 'tok-call'],
    [String.raw`\b(?:true|false|null|\d[\d_]*)\b`, 'tok-value'],
  ],
  bash: [
    [String.raw`(?:^|(?<=\s))#[^\n]*`, 'tok-comment'],
    [String.raw`"(?:\\.|[^"\\\n])*"(?=\s*:)`, 'tok-key'],
    [String.raw`"(?:\\.|[^"\\\n])*"|'[^'\n]*'`, 'tok-string'],
    [String.raw`\bcurl\b`, 'tok-keyword'],
    [String.raw`(?<=\s)-{1,2}[A-Za-z][\w-]*`, 'tok-call'],
  ],
  json: [
    [String.raw`"(?:\\.|[^"\\\n])*"(?=\s*:)`, 'tok-key'],
    [String.raw`"(?:\\.|[^"\\\n])*"`, 'tok-string'],
    [String.raw`\b(?:true|false|null|\d+)\b`, 'tok-value'],
  ],
};

const grammars = Object.fromEntries(
  Object.entries(rules).map(([language, list]) => [
    language,
    new RegExp(list.map(([pattern]) => `(${pattern})`).join('|'), 'gm'),
  ]),
) as Record<keyof typeof rules, RegExp>;

/** Returns HTML. Only ever called with the static samples in this module. */
export function highlight(code: string, language: 'text' | 'ts' | 'bash' | 'json') {
  if (language === 'text') return escape(code);
  if (language === 'json' && code.trimStart().startsWith('//')) language = 'ts';
  let html = '';
  let last = 0;
  for (const match of code.matchAll(grammars[language])) {
    const rule = match.slice(1).findIndex((group) => group !== undefined);
    html += escape(code.slice(last, match.index));
    html += `<span class="${rules[language][rule][1]}">${escape(match[0])}</span>`;
    last = match.index + match[0].length;
  }
  return html + escape(code.slice(last));
}
