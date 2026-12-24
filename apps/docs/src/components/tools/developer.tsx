import { useState } from 'react';
import { configManifest } from '@/generated/config-manifest';
import { localizePath } from '@/lib/i18n';
import { useLocale } from '@/lib/ui-strings';
import { CopyButton, Panel, RunButton, ToolError, Workspace, useToolJob } from './shared';

const webhookSample = {
  webhookId: 'demo',
  sessionId: 'demo',
  event: 'message.received',
  payload: { message: { id: 'sample-message', from: '447700900123@c.us', body: 'Hello!' } },
  timestamp: 1763560000123,
};
const configSample = { sessionId: 'support', headless: true, port: 8080 };

function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

function parsePastedJson(source: string) {
  if (source.length > 512_000) throw new Error('Paste JSON smaller than 512 KB.');
  try { return JSON.parse(source) as unknown; }
  catch { throw new Error('Enter valid JSON. Use double quotes for keys and remove trailing commas.'); }
}

function webhookHandler(eventName: string) {
  return `import { createHash, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

const secret = Bun.env.WEBHOOK_SECRET;
if (!secret) throw new Error('Set WEBHOOK_SECRET before starting.');

const digest = (value: string) => createHash('sha256').update(value).digest();
const expected = digest(secret);
const envelope = z.object({
  event: z.string(),
  payload: z.record(z.string(), z.unknown()),
});

Bun.serve({
  hostname: '127.0.0.1',
  port: 4000,
  async fetch(request) {
    if (request.method !== 'POST' || new URL(request.url).pathname !== '/webhook') {
      return new Response(null, { status: 404 });
    }

    const token = request.headers.get('X-Webhook-Secret') ?? '';
    if (!timingSafeEqual(expected, digest(token))) {
      return new Response(null, { status: 401 });
    }

    const result = envelope.safeParse(await request.json().catch(() => undefined));
    if (!result.success) return new Response(null, { status: 400 });

    if (result.data.event === ${JSON.stringify(eventName)}) {
      console.log('Received', result.data.event);
    }

    return new Response(null, { status: 204 });
  },
});
`;
}

type WebhookInspection = { event: string; fields: string[]; formatted: string; contract?: string; summary?: string; catalogUnavailable?: boolean };

export function WebhookInspector() {
  const [source, setSource] = useState('');
  const job = useToolJob<WebhookInspection>();
  const check = async (signal: AbortSignal): Promise<WebhookInspection> => {
    const envelope = record(parsePastedJson(source));
    const event = envelope?.event;
    const payload = record(envelope?.payload);
    if (typeof event !== 'string' || !/^[\w.:-]{1,128}$/.test(event) || !payload) {
      throw new Error('Use an open-wa webhook object with an event name and a payload object.');
    }
    const details = { event, fields: Object.keys(payload), formatted: JSON.stringify(envelope, null, 2) };
    try {
      const response = await fetch('/asyncapi.json', { signal });
      if (!response.ok) throw new Error('Event catalog unavailable.');
      const catalog = record(await response.json());
      const messages = record(record(catalog?.components)?.messages);
      if (!messages) throw new Error('Event catalog unavailable.');
      const contract = Object.entries(messages).find(([key, value]) => key.startsWith('webhook_') && record(value)?.name === event);
      if (!contract) return details;
      const summary = record(contract[1])?.summary;
      return { ...details, contract: contract[0], summary: typeof summary === 'string' ? summary : undefined };
    } catch {
      return { ...details, catalogUnavailable: true };
    }
  };

  return (
    <Workspace>
      <Panel title="Paste a webhook payload">
        <form className="tool-form" onSubmit={(event) => { event.preventDefault(); void job.run(check); }}>
          <label className="tool-field">Webhook JSON
            <textarea className="tool-json" spellCheck={false} value={source} onChange={(event) => { setSource(event.target.value); job.reset(); }} />
          </label>
          <div className="tool-actions">
            <RunButton label="Inspect payload" running={job.running} disabled={!source.trim()} />
            <button type="button" className="tool-button" onClick={() => { setSource(JSON.stringify(webhookSample, null, 2)); job.reset(); }}>Load sample</button>
          </div>
          <ToolError error={job.error} />
        </form>
      </Panel>
      <Panel title="Event details">
        {job.result ? <>
          <div><h3>{job.result.event}</h3>
            {job.result.contract ? <p>{job.result.summary} <a href={`/docs/reference/event-contracts/generated/${job.result.contract}`}>View payload reference</a></p> :
              <p>{job.result.catalogUnavailable ? 'The event catalog is unavailable. The payload is formatted below.' : 'This event has no webhook contract in the public open-wa catalog.'}</p>}
          </div>
          <p>Payload fields: {job.result.fields.join(', ') || 'none'}</p>
          <pre aria-label="Formatted webhook JSON">{job.result.formatted}</pre>
          <div className="tool-actions">
            <CopyButton value={job.result.formatted} label="Copy JSON" />
            <CopyButton value={webhookHandler(job.result.event)} label="Copy Bun handler" />
          </div>
          <p>The handler needs Bun, the <code>zod</code> package, and your <code>WEBHOOK_SECRET</code>.</p>
        </> : <p className="tools-empty" role="status">Inspect a payload to see the event, formatted JSON, and a Bun receiver.</p>}
      </Panel>
    </Workspace>
  );
}

type ConfigInspection = { issues: string[]; unknownEnv: string[]; missingEnv: string[] };

export function ConfigChecker() {
  const locale = useLocale();
  const [source, setSource] = useState('');
  const [envNames, setEnvNames] = useState('');
  const job = useToolJob<ConfigInspection>();
  const check = async (): Promise<ConfigInspection> => {
    const parsed = parsePastedJson(source);
    const { StrictConfigSchema } = await import('@open-wa/config/schema');
    const result = StrictConfigSchema.safeParse(parsed);
    const issues = result.success ? [] : result.error.issues.map((issue) =>
      `${issue.path.length ? issue.path.join('.') : 'Config'}: ${issue.message}`
    );
    const supplied = [...new Set(envNames.split(/[\s,]+/).filter(Boolean))];
    if (supplied.some((name) => !/^[A-Z_][A-Z0-9_]*$/.test(name))) {
      throw new Error('Enter only environment variable names, separated by spaces or new lines.');
    }
    const supported = new Set(configManifest.map(({ envVar }) => envVar).filter(Boolean));
    const references = [...new Set(Array.from(source.matchAll(/\$\{([A-Z_][A-Z0-9_]*)\}/g), ([, name]) => name))];
    return {
      issues,
      unknownEnv: supplied.filter((name) => name.startsWith('WA_') && !supported.has(name)),
      missingEnv: supplied.length ? references.filter((name) => !supplied.includes(name)) : [],
    };
  };

  return (
    <Workspace>
      <Panel title="Paste your config">
        <form className="tool-form" onSubmit={(event) => { event.preventDefault(); void job.run(check); }}>
          <label className="tool-field">Config JSON
            <textarea className="tool-json" spellCheck={false} value={source} onChange={(event) => { setSource(event.target.value); job.reset(); }} />
          </label>
          <label className="tool-field">Environment variable names (optional)
            <textarea placeholder="WA_SESSION_ID&#10;WA_API_KEY" spellCheck={false} value={envNames} onChange={(event) => { setEnvNames(event.target.value); job.reset(); }} />
          </label>
          <div className="tool-actions">
            <RunButton label="Check config" running={job.running} disabled={!source.trim()} />
            <button type="button" className="tool-button" onClick={() => { setSource(JSON.stringify(configSample, null, 2)); job.reset(); }}>Load sample</button>
          </div>
          <ToolError error={job.error} />
        </form>
      </Panel>
      <Panel title="Validation results">
        {job.result ? <>
          {job.result.issues.length ? <ul>{job.result.issues.map((issue, index) => <li key={index}>{issue}</li>)}</ul> : <p role="status">Config matches the open-wa schema.</p>}
          {job.result.unknownEnv.length > 0 && <p>These names do not match the config adapter: {job.result.unknownEnv.join(', ')}.</p>}
          {job.result.missingEnv.length > 0 && <p>Referenced names missing from your list: {job.result.missingEnv.join(', ')}.</p>}
          <p><a href={localizePath('/docs/guides/config-explorer', locale)}>Open Config Explorer</a> for default values and CLI flags.</p>
        </> : <p className="tools-empty" role="status">Check a config to see invalid fields and environment name mismatches.</p>}
      </Panel>
    </Workspace>
  );
}
