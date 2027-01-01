> [!WARNING]
> When you use this project, you explicitly agree to the [Terms of Service](./tos.md).
>
> This project is unofficial and is not affiliated with WhatsApp or Meta. Use it at your own risk.

> [!NOTE]
> Version 5 is the current release line. Existing v4 applications should use an
> explicit v4 version while they migrate; unqualified installs use v5.

<div align="center">
<img src="https://raw.githubusercontent.com/open-wa/wa-automate-nodejs/master/resources/hotfix-logo.png" width="128" height="128"/>

# open-wa / wa-automate

**Turn a WhatsApp account into an API, bot runtime, webhook bridge, and AI tool surface.**

[Project site](https://openwa.dev) · [npm package](https://www.npmjs.com/package/@open-wa/wa-automate) · [GitHub repository](https://github.com/open-wa/wa-automate-nodejs)

[![npm version](https://img.shields.io/npm/v/@open-wa/wa-automate.svg?color=green)](https://www.npmjs.com/package/@open-wa/wa-automate)
![node](https://img.shields.io/node/v/@open-wa/wa-automate)
[![Downloads](https://img.shields.io/npm/dm/@open-wa/wa-automate.svg)](https://www.npmjs.com/package/@open-wa/wa-automate)
<a href="https://discord.gg/dnpp72a"><img src="https://img.shields.io/discord/661438166758195211?color=blueviolet&label=discord&style=flat" /></a>

<p align="center">
  <a href="#quick-start-easy-api">Easy API</a> -
  <a href="#simple-automation-socketclient">SocketClient</a> -
  <a href="#deep-integration-embedded-runtime">Embedded runtime</a> -
  <a href="#plugins-and-integrations">Plugins</a> -
  <a href="#ai-agent-integration-mcp">MCP</a> -
  <a href="#support">Support</a>
</p>

</div>

## What this is

`@open-wa/wa-automate` is a Node.js toolkit for WhatsApp Web automation. You can make a local API, bot backend, webhook source, plugin host, or MCP server.

This repository is the **v5 monorepo**. Its packages are released together under one version number and use separate modules for the runtime, drivers, API, and integrations.

Starting from nothing? Run `npm init @open-wa@latest my-bot` and the project generator sets everything up. Need a WhatsApp API running quickly? Start with **Easy API**. Want the browser/runtime inside your own app? Use the **embedded runtime**. Building integrations, proxying sessions, or exposing WhatsApp to an AI agent? Those surfaces are in this repo too.

## What can you build?

- customer support inboxes that sync WhatsApp into your own tools
- order, booking, and delivery notifications from internal systems
- bots that react to messages, group activity, and runtime events
- webhook bridges for CRMs, helpdesks, automations, and low-code tools
- multi-session automations with named accounts and isolated consumers
- voice and chat assistants that answer voice notes, audio calls, and ordinary chats
- AI-agent workflows through the built-in Model Context Protocol server, including ChatGPT watching and answering your chats

## Capabilities at a glance

| Surface | What it gives you | Start here |
| --- | --- | --- |
| Project generator | Create an Easy API or SDK project, with the plugins you pick, from one command | [Start a project](#start-a-project) |
| Easy API | Run WhatsApp as a local HTTP API with docs and generated schemas | [Quick start](#quick-start-easy-api) |
| SocketClient | Connect another Node.js app to a running Easy API instance | [Simple automation](#simple-automation-socketclient) |
| Embedded runtime | Own the runtime lifecycle directly through `createClient` | [Deep integration](#deep-integration-embedded-runtime) |
| Browser drivers | Choose Puppeteer, Playwright, or Lightpanda-backed runtime packages | [Embedded runtime](#deep-integration-embedded-runtime) |
| Plugins | Load reusable integrations with `plugins` and `pluginConfig` | [Plugins and integrations](#plugins-and-integrations) |
| Webhooks | Push WhatsApp events into your own service | [Plugins and integrations](#plugins-and-integrations) |
| Chatwoot | Bridge WhatsApp into Chatwoot conversations | [Plugins and integrations](#plugins-and-integrations) |
| Cloudflare proxy | Get remote access to a local session without direct exposure of local ports | [Cloudflare Session Proxy](#cloudflare-session-proxy) |
| MCP | Let AI agents discover and call Easy API methods as tools, and watch chats with MCP Events | [AI-agent integration](#ai-agent-integration-mcp) |
| Assistants | Add Voxtral for voice notes and audio calls, and Jev for text chats with buttons, lists, forms and booking cards | [Plugins and integrations](#plugins-and-integrations) |
| Stickers | Send images as stickers, including stickers that play a sound | [Media guide](https://openwa.dev/docs/guides/media) |

## Pick your path

| If you want to... | Start here |
| --- | --- |
| create a new project with one command | [Start a project](#start-a-project) |
| get a WhatsApp-backed API running in minutes | [Quick start: Easy API](#quick-start-easy-api) |
| build a bot without owning the browser runtime | [Simple automation: SocketClient](#simple-automation-socketclient) |
| own the runtime inside your own Node.js app | [Deep integration: embedded runtime](#deep-integration-embedded-runtime) |
| move an existing v4 application to v5 | [Migrating from v4 to v5](#migrating-from-v4-to-v5) |
| publish or share reusable automation pieces | [Plugins and integrations](#plugins-and-integrations) |

## The short version

You can use this project in a few practical ways:

- generate a project that is ready to start
- run a ready-made API with the CLI
- connect another app to that runtime
- embed the runtime directly in your own Node.js code
- add integrations and plugins

## Start a project

The project generator asks whether you want the Easy API or the Node.js SDK, JavaScript or TypeScript, and which plugins to add. Then it writes the project and installs it:

```bash
npm init @open-wa@latest my-bot
cd my-bot
npm start
```

Scan the QR code from **WhatsApp → Linked devices → Link a device**. Later starts from the same folder reuse the saved login. To add the assistants at the same time, pass the plugins on the command line:

```bash
npm init @open-wa@latest my-assistant -- --plugins jev,voxtral
```

The [quick start](https://openwa.dev/docs/getting-started/quickstart) continues from here to your first message, and the [project builder](https://openwa.dev/new/) makes the same choices in the browser.

## Quick start: Easy API

Want to convert a WhatsApp account into an API with the least ceremony? Run the CLI:

```bash
npx @open-wa/wa-automate@latest --port 8080
```

That starts an Easy API instance, launches the first-run authentication flow, and exposes interactive docs for the live session.

Use an explicit version in deployments that need repeatable installs.

For first login, the runtime will ask you to authenticate. Depending on your setup, either:

- scan the QR code the runtime prints, or
- use link-code login if that fits your setup better

Once the session is connected, open:

```text
http://localhost:8080/api-docs/
```

That page is your first proof of life: the session is up, the API is reachable, and the method surface is discoverable.

Other useful generated artifacts:

```text
http://localhost:8080/meta/swagger.json
http://localhost:8080/meta/postman.json
```

Useful first commands:

```bash
# choose a port
npx @open-wa/wa-automate@latest --port 8080

# provide your own API key
npx @open-wa/wa-automate@latest --port 8080 --api-key "your-secure-key"

# run a named session
npx @open-wa/wa-automate@latest --session-id sales --port 8081
```

Good defaults for a first real session:

- set a `sessionId` early if you might run more than one account
- protect the API with an `--api-key` before exposing it outside your machine
- keep business logic in your own app and let open-wa own the WhatsApp runtime

If your goal is simply "connect WhatsApp to another service", configure `@open-wa/integration-webhook` in `wa.config.*`. The v5 CLI parses `--webhook` but currently warns that CLI webhook registration parity is not restored, so that flag does not enable source-backed delivery. See [Receive webhooks](https://openwa.dev/docs/guides/receive-webhooks) for the working configuration.

If you prefer Docker:

```bash
docker run -p 127.0.0.1:8080:8080 --init openwa/wa-automate
```

Docker notes:

- this command is for local testing or a disposable first run, because the login is lost when the container is removed
- to keep the login, mount a folder and set `WA_SESSION_DATA_PATH`, as the [Docker guide](https://openwa.dev/docs/getting-started/docker) shows
- use `--init` so the init process removes zombie processes
- you can pin the library version with `W_A_V`, for example `-e W_A_V=5.13.0`

## Simple automation: SocketClient

Building a bot, worker, or app integration? Keep the WhatsApp runtime in Easy API and let your Node.js app act as a clean remote consumer.

Start the runtime:

```bash
npx @open-wa/wa-automate@latest --port 8080 --api-key "your-secure-key"
```

Install the remote consumer in your app:

```bash
npm install @open-wa/socket-client
```

Keep the Easy API process running. Your app is a remote consumer, not the runtime host.

Then connect from your app:

```ts
import { SocketClient } from '@open-wa/socket-client';

async function start() {
  const client = await SocketClient.connect('http://localhost:8080', 'your-secure-key');

  client.onMessage(async (message) => {
    if (message.body === 'Hi') {
      await client.sendText(message.from, '👋 Hello!');
    }
  });
}

start().catch(console.error);
```

Why this path is good for most builders:

- open-wa owns the browser automation runtime
- your app stays small and focused on automation logic
- the current v5 runtime uses **HTTP RPC for commands** and **Server-Sent Events for runtime events** behind the compatibility client

Use this choice to deploy automation quickly. The Easy API process owns browser setup, session lifecycle, and API hosting.

## Deep integration: embedded runtime

If Easy API is the hosted engine, embedded runtime is the cockpit. Use it when your app needs to own browser selection, lifecycle, and runtime behavior directly.

The v5 public contract exposes `createClient` from `@open-wa/core` through `@open-wa/wa-automate`.

This path is lower-level than Easy API + SocketClient. Use it when runtime ownership matters more than the quickest working bot.

```bash
npm install @open-wa/wa-automate @open-wa/driver-puppeteer
```

```ts
import { createClient } from '@open-wa/wa-automate';
import { PuppeteerDriver } from '@open-wa/driver-puppeteer';

async function start() {
  const client = await createClient({
    sessionId: 'sales',
    driver: new PuppeteerDriver(),
    headless: true,
  });

  client.onMessage(async (message) => {
    if (message.body === 'Hi') {
      await client.sendText(message.from, '👋 Hello!');
    }
  });
}

start().catch(console.error);
```

Important v5 reality:

- the repo’s current **public contract** centers on `createClient`
- maintainers are still reorganizing some older v4 docs
- pluggable browser drivers are part of the architecture

Available runtime driver packages in this repo:

- `@open-wa/driver-puppeteer`
- `@open-wa/driver-playwright`
- `@open-wa/driver-lightpanda`

Use the embedded path when you need deeper control over browser selection, runtime lifecycle, or infrastructure behavior.

## Configuration and CLI

Common config fields documented in the repo’s current config schema and docs include:

- `sessionId`
- `headless`
- `useChrome` / `executablePath`
- `qrTimeout` / `authTimeout`
- `licenseKey`
- `linkCode`
- `plugins`
- `pluginConfig`

Common high-value CLI flags include:

```bash
--port 8080
--api-key "your-secure-key"
--session-id sales
--config ./wa.config.mjs
--pm2
--license-key "YOUR-LICENSE-KEY"
```

Some older docs and examples still mention additional legacy or transitional flags. For v5 onboarding, prefer the smaller set above unless you have verified the exact flag against the version you are running.

For contributors to this monorepo, the repo currently declares:

- **Node.js** `>=22.21.1`
- **pnpm** `11.25.0`

The exact toolchain is pinned in [`mise.toml`](./mise.toml) (`mise install`),
and the full contributor setup — including browser-automation dependencies —
is documented in [`CONTRIBUTING.md`](./CONTRIBUTING.md).

```bash
pnpm install
pnpm build
```

## Plugins and integrations

This repo is no longer just a single package. It includes a plugin/integration surface for extending the runtime.

Want to build one? Start with the **[plugin authoring guide](https://openwa.dev/docs/plugins/getting-started)** (`@open-wa/plugin-sdk`).

Relevant packages in this repo:

- `@open-wa/plugin-sdk`
- `@open-wa/integration-webhook`
- `@open-wa/integration-chatwoot`
- `@open-wa/integration-s3`
- `@open-wa/integration-cloudflare`
- `@open-wa/integration-voxtral`
- `@open-wa/integration-jev`
- `@open-wa/node-red`

### Loading plugins

The current config schema supports plugin references as npm package names or file paths:

```ts
plugins: [
  '@open-wa/integration-chatwoot',
  '@open-wa/integration-webhook',
  './my-local-plugin'
],
pluginConfig: {
  webhook: {
    // plugin-specific config
  }
}
```

### If you want to share a bot or plugin

The safest documented path today is:

1. build it as an npm package or local package
2. expose it through the plugin SDK
3. tell users which `plugins` and `pluginConfig` entries they need

Good examples to copy from in this repo:

- [`./integrations/webhook`](./integrations/webhook)
- [`./integrations/chatwoot`](./integrations/chatwoot)
- [`./integrations/cloudflare`](./integrations/cloudflare)

The docs do not yet define these stable public workflows:

- a public plugin marketplace
- a formal plugin discovery registry for community downloads

So today, “share a plugin” realistically means “publish a package users can install and load”.

### Built-in integration examples

- **Webhook**: push events into your own service
- **Chatwoot**: connect open-wa to Chatwoot for bidirectional message handling
- **Cloudflare Session Proxy**: remote session access without opening public ports
- **Node-RED**: low-code visual automation on top of Easy API
- **Voxtral**: a voice assistant that answers voice notes with voice notes and takes audio calls ([guide](https://openwa.dev/docs/guides/voxtral))
- **Jev**: a text assistant that answers chats and chooses when to send buttons, a list, a form or a booking card ([guide](https://openwa.dev/docs/guides/jev))

Plugins named in your configuration that are published on npm install themselves when open-wa starts.

## Cloudflare Session Proxy

If you want remote access without exposing local ports, this repo ships `@open-wa/cf-proxy`.

High-level flow:

1. deploy the Worker to your Cloudflare account
2. attach your session to that proxy as the upstream
3. connect consumers through the proxy URL

Example consumer connection:

```ts
import { SocketClient } from '@open-wa/socket-client';

const client = await SocketClient.connect(
  'cf-proxy://open-wa-proxy.account.workers.dev?sessionId=my-session&token=CONSUMER_TOKEN'
);
```

This is the cleanest path if you want remote access but do not want to invent your own transport bridge.

With a license, you can skip the Worker: set `router: true` and open-wa connects out to the open-wa router, which gives the session its own HTTPS address. The [ChatGPT guide](https://openwa.dev/docs/guides/chatgpt-always-on) uses it.

## AI-agent integration (MCP)

If your goal is to let an AI agent interact with WhatsApp, the cleanest surface is the built-in **Model Context Protocol** server.

MCP exposes each Easy API method as a tool. AI agents such as Claude, Cursor, and Windsurf can call these tools directly.

### Quick start

Create `wa.config.mjs`:

```js
export default {
  apiKey: process.env.WA_API_KEY,
  port: 8080,
  mcp: {
    enabled: true,
    path: '/mcp',
    exposeToolsMeta: true,
  },
};
```

Then start the v5 Easy API from the same directory:

```bash
WA_API_KEY="your-secure-key" npx @open-wa/wa-automate@latest --config ./wa.config.mjs
```

Then point your MCP client at:

```text
http://localhost:8080/mcp
```

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "open-wa": {
      "url": "http://localhost:8080/mcp",
      "headers": {
        "X-API-Key": "your-secure-key"
      }
    }
  }
}
```

### Cursor / Windsurf

Add a new MCP server with the URL `http://localhost:8080/mcp` and include `X-API-Key` in headers.

### How it works

- Uses the **Streamable HTTP** transport (single endpoint, no separate SSE/messages paths)
- The schema registry generates the same tools as the HTTP API
- **API key necessary** on every request (same key as Easy API), or an OAuth sign-in for clients such as ChatGPT that can't send a key
- The runtime blocks tools until the session connects
- **MCP Events** let an agent watch a chat and receive new messages by poll, stream or webhook ([guide](https://openwa.dev/docs/guides/mcp-events))
- ChatGPT can sign in and work in your chats ([guide](https://openwa.dev/docs/guides/chatgpt-always-on))
- Dashboard: shows connection status, configuration copy-paste snippets (Claude/Cursor), and live tool details at `http://localhost:8080/dashboard/mcp`

### Configuration contract

```js
{
  apiKey: process.env.WA_API_KEY,
  mcp: {
    enabled: true,
    path: '/mcp',
    exposeToolsMeta: true,
  },
}
```

The `--mcp` flag turns MCP on with its defaults. Put other MCP settings in `wa.config.*` as shown above.

### Security boundary

MCP is an **Easy API-only** feature. It is not available through `createClient()`. The API key is mandatory — MCP refuses to start without one. Discovery (tool listing) and execution require authentication.

### Without MCP

If you prefer HTTP, give your agent the Easy API docs surface instead:

- `http://localhost:8080/api-docs/`
- `http://localhost:8080/meta/swagger.json`
- `http://localhost:8080/meta/postman.json`

### Directory listing

open-wa's MCP server is listed on [Glama](https://glama.ai/mcp/servers/open-wa/wa-automate-nodejs), where you can browse its tools and quality score and try it with the [MCP Inspector](https://glama.ai/mcp/inspector) before installing.

[![open-wa/wa-automate-nodejs MCP server](https://glama.ai/mcp/servers/open-wa/wa-automate-nodejs/badges/card.svg)](https://glama.ai/mcp/servers/open-wa/wa-automate-nodejs)

## Migrating from v4 to v5

The npm `latest` tag now selects v5. Pin v4 explicitly while migrating an existing application:

```bash
npx @open-wa/wa-automate@4.76.0
```

The v5 runtime has a different public surface, so update existing integrations deliberately:

- start with Easy API and confirm `http://localhost:8080/api-docs/` works
- test named sessions, auth, webhooks, and generated schemas in a separate environment
- prefer SocketClient for remote consumers instead of embedding browser/runtime work everywhere
- use `createClient` only when you need direct runtime ownership
- replace old v4 examples and flags with the v5 config and CLI options documented here

## Documentation map

The current docs organize information by usage mode. Start with:

- **Quick start**: https://openwa.dev/docs/getting-started/quickstart
- **Easy API quick start**: https://openwa.dev/docs/getting-started/easy-api
- **Custom code**: https://openwa.dev/docs/getting-started/custom-code
- **Recipes** (OTP, booking confirmations, support bot, Python bot): https://openwa.dev/docs/build
- **Media and stickers**: https://openwa.dev/docs/guides/media
- **Socket Client**: https://openwa.dev/docs/guides/socket-client
- **MCP**: https://openwa.dev/docs/guides/mcp
- **ChatGPT with your WhatsApp number**: https://openwa.dev/docs/guides/chatgpt-always-on
- **Voxtral** and **Jev** assistants: https://openwa.dev/docs/guides/voxtral and https://openwa.dev/docs/guides/jev
- **Cloudflare Session Proxy**: https://openwa.dev/docs/guides/cf-proxy
- **Configuration and CLI**: https://openwa.dev/docs/guides/configuration-and-cli
- **Chatwoot**: https://openwa.dev/docs/guides/chatwoot
- **Go to production**: https://openwa.dev/docs/operations/go-to-production
- **API reference**: https://openwa.dev/docs/reference/client

## Running this repo locally

If you want to work on the monorepo itself:

```bash
git clone https://github.com/open-wa/wa-automate-nodejs.git
cd wa-automate-nodejs
pnpm install
pnpm build
```

Useful root scripts:

```bash
pnpm dev
pnpm test
pnpm lint
pnpm typecheck
```

## Support

If you need help, paid support, or consulting:

| Description | Link |
| --- | --- |
| Documentation | https://openwa.dev |
| Discord | https://discord.gg/dnpp72a |
| Get a license key | https://openwa.page.link/key |
| Donate or book 1 hour consult | [![Buy me a coffee][buymeacoffee-shield]][buymeacoffee] |
| Per-minute consulting | <a href="http://otechie.com/smashah"><img src="https://api.otechie.com/consultancy/smashah/badge.svg" alt="Consulting"/></a> |
| Hire me | [![Consulting Request][consult-shield]][consult] |

## License

[Hippocratic + Do Not Harm Version 1.1](./LICENSE.md)

## Legal

This code is in no way affiliated with, authorized, maintained, sponsored, or endorsed by WhatsApp or any of its affiliates or subsidiaries. This is independent and unofficial software.

## Cryptography notice

This distribution includes cryptographic software. Your country can restrict the import, possession, use, or re-export of encryption software. Examine your local laws before you use it. Refer to [http://www.wassenaar.org/](http://www.wassenaar.org/) for more information.

The U.S. Government Department of Commerce, Bureau of Industry and Security (BIS), classifies this software as ECCN 5D002.C.1. This classification includes information security software that has cryptographic functions with asymmetric algorithms. This distribution is eligible for the License Exception ENC Technology Software Unrestricted (TSU) exception. Refer to Section 740.13 of the BIS Export Administration Regulations for object code and source code.

[buymeacoffee-shield]: https://www.buymeacoffee.com/assets/img/guidelines/download-assets-sm-2.svg
[buymeacoffee]: https://www.buymeacoffee.com/smashah
[consult-shield]: https://img.shields.io/badge/Require%20Paid%20Support%20or%20Consulting%3F-Click%20Here-blue?style=for-the-badge&logo=paypal
[consult]: mailto:shah@openwa.dev?subject=WhatsApp%20Consulting
