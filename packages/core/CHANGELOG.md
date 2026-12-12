# @open-wa/core





































## 5.15.2
<sub>2026-12-12</sub>

-  *(patch)*
  🐛 Sessions save their login in the background again. After a WhatsApp Web update every save failed with a `session_checkpoint_save_failed` warning about every ten seconds, so a restart could ask for a new QR scan or resume from an older login. A failed save now also names the part that failed in that warning, without including any session data.

## 5.15.1
<sub>2026-12-02</sub>

- *(patch)* Version bump from group with `@open-wa/socket-client` v5.15.1

## 5.15.0
<sub>2026-11-28</sub>

- *(minor)* Version bump from group with `@open-wa/client` v5.15.0, `@open-wa/schema` v5.15.0

## 5.14.2
<sub>2026-11-26</sub>

- *(patch)* Version bump from group with `@open-wa/client` v5.14.2, `@open-wa/driver-lightpanda` v5.14.2, `@open-wa/schema` v5.14.2, `@open-wa/socket-client` v5.14.2, `@open-wa/stickers` v5.14.2, `@open-wa/wa-automate-types-only` v5.14.2

## 5.14.1
<sub>2026-11-26</sub>

-  *(patch)*
  🩹 Re-release of 5.14.0 with the same code. npm did not make `@open-wa/core@5.14.0` available, so 5.14.0 could not be installed. Use 5.14.1.

## 5.14.0
<sub>2026-11-26</sub>

-  *(patch)*
  ⬆️ Every dependency is on its latest release, which clears all known security advisories in the dependency tree. This includes Effect 4.1.5, Hono, Zod, Vite, Puppeteer and the TanStack packages.
- *(minor)* Version bump from group with `@open-wa/client` v5.14.0, `@open-wa/schema` v5.14.0, `@open-wa/stickers` v5.14.0

## 5.13.0
<sub>2026-11-25</sub>

-  *(patch)*
  🐛 Sessions load their patches from the open-wa CDN at startup again. The first patch request went out before WhatsApp's version was known and without the open-wa version, so the CDN refused it and the session quietly used the GitHub copy instead. Every patch request now carries both versions, and the log says which source served the patches.
- *(minor)* Version bump from group with `@open-wa/client` v5.13.0, `@open-wa/schema` v5.13.0

## 5.12.1
<sub>2026-11-23</sub>

-  *(patch)*
  🐛 Linking with a QR code works again past the first code. WhatsApp's login screen stopped exposing the state open-wa used to refresh it, so the first QR code expired and no new one appeared. open-wa now reads the login screen directly and asks WhatsApp for a fresh code each time one expires.
  🐛 When WhatsApp doesn't accept a saved login, open-wa keeps it as `<session>.data.json.rejected` instead of deleting it.
  🐛 Restarting from a saved `<session>.data.json` works again without scanning a QR code. Sessions saved before this release need one more scan; after that, restarts resume from the file alone.

## 5.12.0
<sub>2026-11-23</sub>

- *(minor)* Version bump from group with `@open-wa/config` v5.12.0, `@open-wa/mcp` v5.12.0, `@open-wa/wa-automate` v5.12.0

## 5.11.1
<sub>2026-11-22</sub>

-  *(patch)*
  - 🐛 Restore saved logins with the current WhatsApp Web identity setter so a restart can reuse the existing checkpoint without another QR scan.

## 5.11.0
<sub>2026-11-20</sub>

- *(minor)* Version bump from group with `@open-wa/config` v5.11.0, `@open-wa/mcp` v5.11.0, `@open-wa/schema` v5.11.0

## 5.10.0
<sub>2026-10-28</sub>

-  *(minor)*
  Install missing configured npm plugins on demand and reuse their local cache.
  Load JavaScript and TypeScript config files with the same module handling, and
  simplify Voxtral setup to a config entry without a separate plugin installation.
-  *(minor)*
  Add a standalone Jev chat assistant and share its decision/action engine with Voxtral. Enforce booking correction masks, retain literal source spans and decision distributions, and resolve dates in the agreed timezone from a captured turn instant. Add Neo controls, shared conversation services, and matching terminal/docs builder options.

  Export the plugin SDK for both ESM and CommonJS consumers. Treat recorded conversation memory as valid reply evidence and remove submitted formats from the current turn’s action choices so completed requests finish without duplicate attempts. Classify each requested message format independently and retain unfinished formats across the turn, while keeping irrelevant fan-out facts out of conversational prompts. Retire superseded call responses before new playback and queue a bounded two-packet lead to absorb brief browser RPC stalls.

  Make decision routing aware of the response channel, retain explicit AM/PM punctuation from speech, give multi-format requests bounded repair capacity per format, and narrow correction fields again during proposal review. Preserve hydrated call method descriptors when applying chat-scope hooks.

  After an interruption or changed question, answer the latest request without resuming the interrupted explanation.
-  *(minor)*
  Add host hooks before plugin event handlers and action dispatch. Use hooks.chatFilter.allow to restrict named callbacks, catch-all callbacks, direct subscriptions, messages, interactive replies and calls to explicit chat IDs. Validate scope in SDK and Easy API mode, retain it on bound call methods, and reject unknown operations under a chat restriction. Replace the unused messagePreprocessor and preprocFilter options with hooks.

  Forward existing patch-cache and patch-source configuration through the Easy API launcher so cached runtime patches remain usable during a download outage.
-  *(minor)*
  Add the official Voxtral assistant for conversational WhatsApp voice notes and
  live audio calls, with a plugin-provided Neo dashboard page, saved settings,
  voice preview, conversation context, and shared call controls.

  Show transcripts, assistant status, and per-chat controls in Neo's normal Chat
  feed through plugin-provided chat components.

  Load configured plugins in Easy API and expose host-side media/calling services
  to plugins. Plugin pages can supply native page modules and request host route
  authentication.
-  *(patch)* - Preserve serialized message IDs in acknowledgement events so voice-note delivery state updates correctly.
-  *(patch)*
  Allow plugins to receive interactive button, list and form replies through the public event gateway, so Voxtral can acknowledge a recipient's selection in a voice note or active call.
-  *(patch)*
  Let authentication and QR waits use their configured deadlines instead of failing at Puppeteer's default three-minute protocol timeout. Use one native QR stream and renew expired linking cycles in Chrome as well as Lightpanda.
-  *(patch)*
  - 🐛 Report background session checkpoint failures through the SDK logger, including bounded schema-mismatch details without credential values. Track the persistence failure in [#3562](https://github.com/open-wa/wa-automate-nodejs/issues/3562).
-  *(patch)*
  Restore native initial-history completion before socket launch so a completed saved history does not wait for a second initial transfer. [#3562](https://github.com/open-wa/wa-automate-nodejs/issues/3562)
-  *(patch)*
  Fix session saves on the current WhatsApp build by reading native migration state directly and preserving the identity store's account encryption state. Preserve saved sessions when startup probes or authentication time out. [#3562](https://github.com/open-wa/wa-automate-nodejs/issues/3562)
-  *(patch)*
  Return a native logout during startup to fresh WhatsApp pairing instead of replaying the rejected checkpoint. Keep startup authentication as the single owner of its browser reset. [#3550](https://github.com/open-wa/wa-automate-nodejs/issues/3550), [#3562](https://github.com/open-wa/wa-automate-nodejs/issues/3562)

## 5.9.7
<sub>2026-10-24</sub>

- *(patch)* Version bump from group with `@open-wa/api` v5.9.7, `@open-wa/socket-client` v5.9.7

## 5.9.6
<sub>2026-10-24</sub>

-  *(patch)* - Preserve serialized message IDs in acknowledgement events so voice-note delivery state updates correctly.

## 5.9.5
<sub>2026-10-24</sub>

-  *(patch)*
  Return a native logout during startup to fresh WhatsApp pairing instead of replaying the rejected checkpoint. Keep startup authentication as the single owner of its browser reset. [#3550](https://github.com/open-wa/wa-automate-nodejs/issues/3550), [#3562](https://github.com/open-wa/wa-automate-nodejs/issues/3562)
-  *(patch)*
  Restore native initial-history completion before socket launch so a completed saved history does not wait for a second initial transfer. [#3562](https://github.com/open-wa/wa-automate-nodejs/issues/3562)

## 5.9.4
<sub>2026-10-24</sub>

-  *(patch)*
  Let authentication and QR waits use their configured deadlines instead of failing at Puppeteer's default three-minute protocol timeout. Use one native QR stream and renew expired linking cycles in Chrome as well as Lightpanda.

## 5.9.3
<sub>2026-10-24</sub>

-  *(patch)*
  Fix session saves on the current WhatsApp build by reading native migration state directly and preserving the identity store's account encryption state. Preserve saved sessions when startup probes or authentication time out. [#3562](https://github.com/open-wa/wa-automate-nodejs/issues/3562)

## 5.9.2
<sub>2026-10-24</sub>

-  *(patch)*
  - 🐛 Report background session checkpoint failures through the SDK logger, including bounded schema-mismatch details without credential values. Track the persistence failure in [#3562](https://github.com/open-wa/wa-automate-nodejs/issues/3562).

## 5.9.1
<sub>2026-10-24</sub>

- *(patch)* Version bump from group with `@open-wa/integration-voxtral` v5.9.1

## 5.9.0
<sub>2026-10-24</sub>

- *(minor)* Version bump from group with `@open-wa/config` v5.9.0, `@open-wa/create` v5.9.0, `@open-wa/wa-automate` v5.9.0

## 5.8.0
<sub>2026-10-23</sub>

-  *(minor)*
  Install missing configured npm plugins on demand and reuse their local cache.
  Load JavaScript and TypeScript config files with the same module handling, and
  simplify Voxtral setup to a config entry without a separate plugin installation.

## 5.7.0
<sub>2026-10-23</sub>

-  *(minor)*
  Add the official Voxtral assistant for conversational WhatsApp voice notes and
  live audio calls, with a plugin-provided Neo dashboard page, saved settings,
  voice preview, conversation context, and shared call controls.

  Show transcripts, assistant status, and per-chat controls in Neo's normal Chat
  feed through plugin-provided chat components.

  Load configured plugins in Easy API and expose host-side media/calling services
  to plugins. Plugin pages can supply native page modules and request host route
  authentication.

## 5.6.7
<sub>2026-10-22</sub>

-  *(patch)*
  - 🐛 Activate configured licenses after pairing by reading the host identity after public patch installation, so licensed calling is available on startup. Refs [#3480](https://github.com/open-wa/wa-automate-nodejs/issues/3480).

## 5.6.6
<sub>2026-10-16</sub>

- *(patch)* Version bump from group with `@open-wa/hyperemitter` v5.6.6

## 5.6.5
<sub>2026-10-16</sub>

-  *(patch)*
  Restore file URL conversion when resolving bundled runtime assets, fixing Node `create(configObject)` startup when `wapi.js` exists but the ESM core resolves a `file:` URL as a filesystem path. Fixes [#3559](https://github.com/open-wa/wa-automate-nodejs/issues/3559).

## 5.6.4
<sub>2026-10-16</sub>

- *(patch)* Version bump from group with `@open-wa/api` v5.6.4, `@open-wa/stickers` v5.6.4

## 5.6.3
<sub>2026-10-16</sub>

- *(patch)* Version bump from group with `@open-wa/stickers` v5.6.3

## 5.6.2
<sub>2026-10-15</sub>

- [#3552](https://github.com/open-wa/wa-automate-nodejs/pull/3552)  *(patch)*
  - 🐛 Recover invalid, undecryptable, or logged-out sessions through fresh QR pairing in the same process, retaining the client and its message listeners and replacing the unusable checkpoint after pairing.
  - 🐛 Recover corrupt session files and credential paths automatically, replacing unusable data after fresh pairing.
  - 🐛 Handle logout-cleanup failures without an unhandled rejection and rerun client finalization after pairing.
- [#3552](https://github.com/open-wa/wa-automate-nodejs/pull/3552)  *(patch)*
  - 🐛 Restore authentication based on WhatsApp's QR and chat-list screens, keep the existing QR page during logout recovery, and remove startup validation, repair, unread-audit and readiness blockers.
  - 🐛 Deliver incoming messages through ordinary WAPI events and save encrypted sessions in the background. Remove native message-write and delivery-receipt interception and the custom callback acknowledgement/replay API.
- [#3552](https://github.com/open-wa/wa-automate-nodejs/pull/3552)  *(patch)*
  - ♻️ Remove exclusive local and S3 session locks so another process can open the same session immediately. Keep atomic local checkpoint replacement and use unconditional, last-write-wins S3 saves.

## 5.6.1
<sub>2026-10-14</sub>

- [#3545](https://github.com/open-wa/wa-automate-nodejs/pull/3545)  *(patch)*
  Fix CommonJS `create(configObject)` startup under Node when its dynamically imported ESM core resolves packaged browser assets. Convert stack-frame file URLs to filesystem paths before resolving `wapi.js` and the other runtime assets.

## 5.6.0
<sub>2026-10-14</sub>

- [#3540](https://github.com/open-wa/wa-automate-nodejs/pull/3540)  *(minor)*
  - ♻️ Replace runtime EventEmitter2 imports with the tuned Effect-backed HyperEmitter hybrid, removing the CommonJS named import behind [#3534](https://github.com/open-wa/wa-automate-nodejs/issues/3534). Ordinary callbacks remain synchronous; Promise and Effect listener work has scoped ownership.
  - 🏷️ Preserve the shared `ev` API: `*` and `**` wildcards, variadic arguments, listener context, `emitAsync()` results, QR and session-data alias payloads, and session metadata. Add `onScoped`, `onAnyScoped`, and `emitEffect` for Effect applications.
  - ✨ Expose optional native PubSub observations and scoped Stream/subscription helpers through HyperEmitter and shared `ev`, with lazy creation, explicit buffer policies, and emitter-owned shutdown.

## 5.5.1
<sub>2026-10-12</sub>

- [#3526](https://github.com/open-wa/wa-automate-nodejs/pull/3526)  *(patch)*
  Ignore invalid saved session files and show the QR code for fresh pairing instead of stopping startup. Leave the ignored file in place until the newly paired session replaces it. Resolve session files only from the configured path or working directory, without searching beside the executable.

## 5.5.0
<sub>2026-10-12</sub>

- [#3521](https://github.com/open-wa/wa-automate-nodejs/pull/3521)  *(minor)*
  - ✨ Add native album sending for images, videos and MP4 GIFs, with one caption, PN-to-LID resolution and explicit partial-send errors.
  - 🐛 Accept album message events, expose declared media counts and parent associations, and add `getAlbumMessages` to retrieve loaded child media.
- [#3503](https://github.com/open-wa/wa-automate-nodejs/pull/3503)  *(minor)*
  - ✨ Add the public licensed-calling audio preview: bound Call controls, file and stream audio, recordings, remote media helpers and the Calls dashboard.
  - 🔒️ Calling uses the existing licensed patch delivery; expected availability failures log an actionable reason without stopping messaging.
  - ♻️ Own call media in scoped resources and finalize recordings on observed call end, media failure, disconnect and browser recovery.
- [#3520](https://github.com/open-wa/wa-automate-nodejs/pull/3520)  *(minor)*
  - Add live session patch refresh and dashboard license activation through a shared page replacement coordinator, retaining the browser process and host session.
  - Preserve portable persistence ownership and report refresh progress; WhatsApp reloads without pausing or draining application operations.
  - Evaluate the existing license response during refresh and report rejected keys without blocking public functionality.
- [#3518](https://github.com/open-wa/wa-automate-nodejs/pull/3518)  *(minor)*
  Add typed media options for view-once attachments, circular video notes, GIFs and documents. Media captions and quoted message IDs now belong in the options object. Add poll closing times, hidden voter names, voting, synced results and vote listeners, plus message pinning and unpinning.

  Add voluntary phone-number request and share-own-number methods, plus native call-link generation and scheduled-call options on events. Fix native attachment construction, prepared video dimensions, submitted IDs and native media failure reporting discovered during live phone demos.
- [#3518](https://github.com/open-wa/wa-automate-nodejs/pull/3518)  *(minor)*
  - ✨ Add native WhatsApp event creation, history, editing, cancellation and RSVPs.
  - ✨ Expose event and decrypted RSVP listeners with Effect schemas and JSON serializers.
  - ✨ Deliver event support through the common live patch without a licence requirement.
  - 📝 Add event and RSVP usage, Easy API routes, generated types and serializer documentation. Event times use Unix seconds; RSVP timestamps use milliseconds.
- [#3521](https://github.com/open-wa/wa-automate-nodejs/pull/3521)  *(patch)*
  Remove browser downloads during CLI installation, prefer installed Chrome, and prompt for Chrome, Chromium or Lightpanda when a browser is missing. Explicit browser flags provision on demand and reuse persistent per-user caches on subsequent runs.

  Use stable Effect v4 for provisioning locks, temporary files, download retries and browser preference validation, and update the Effect package family together.
- [#3521](https://github.com/open-wa/wa-automate-nodejs/pull/3521)  *(patch)*
  - ✨ Add experimental WhatsApp startup through Easy API `--lightpanda`, with a separately prepared cached Lightpanda 1.0.0 executable, worker/crypto bridges and compression streams. Custom native CryptoKey and IndexedDB request-lifetime source patches are retained separately; the stock downloaded executable has not been replaced.
  - 🐛 Refresh and clear QR state through native pairing state, expose compact-session checkpoint phases, reactivate checkpointing after document replacement, and preserve startup failures when cleanup also fails.
  - 💄 Explain Lightpanda's unavailable Live Portal in dashboard health and the portal itself, because this browser has no graphical rendering pipeline.
  - 📝 Include controlled stock-browser benchmark evidence and an editable launch film with OpenWA identity, the upcoming command and local onboarding steps.

  Lightpanda support remains experimental. Custom native Debug runs reached authenticated library READY and loaded chat/contact data, but subsequent reload recovery failed with session takeover and initialization errors. Automatic recovery, outbound delivery, long-session durability and full Chrome parity remain unconfirmed. The controlled 1,000-record DOM benchmark does not measure authenticated WhatsApp performance or sync speed. This bump prepares the next minor release; it does not publish it.
- [#3521](https://github.com/open-wa/wa-automate-nodejs/pull/3521)  *(patch)*
  - 🐛 Restore complete available message snapshots in `onAck` instead of reducing acknowledgements to an ID and status.
  - 🐛 Restore the shared `ev` helper, v4 wildcard subscriptions, and supported session/listener event aliases, with Effect-owned session cleanup and optional scoped subscriptions.
  - 🐛 Return contacts from `getGroupMembers` and restore `getGroupMembersId` for ID-only lookups, resolving contacts in one browser round trip.
- [#3519](https://github.com/open-wa/wa-automate-nodejs/pull/3519)  *(patch)*
  Restore schema-bound client methods for file sending, editing, reactions, group
  information, titles and descriptions through the existing private patch pipeline.
  Restore per-group and global participant listeners through the schema event bridge,
  including shared ev aliases, and correct the migration guide's unsupported claims.

## 5.4.0
<sub>2026-09-30</sub>

- [#3477](https://github.com/open-wa/wa-automate-nodejs/pull/3477)  *(minor)*
  - 🔒️ Bring your own session encryption key through config, environment variables or a mounted Docker secret. Omit it to use the baked default.
  - 🚚 Compact auth is the only path: `legacyDataDirAuth` is removed. Moving from a browser profile or changing keys requires a fresh QR scan.

## 5.3.0

- ✨ Compact auth is now the default: restore `{sessionId}.data.json` into a disposable browser profile.
- 🚚 Pair once for the new format, or set `legacyDataDirAuth: true` to keep an existing profile. No `portableSession` option or key-provider setup.
- 📝 The adapter is WhatsApp-build-gated. Live browser/S3 acceptance and full crash recovery remain unverified.

## 5.2.0
<sub>2026-09-29</sub>

- [#3465](https://github.com/open-wa/wa-automate-nodejs/pull/3465)  *(minor)* Thanks [@smashah](https://github.com/smashah)!
  Create a Bun and TypeScript messaging application with `bunx --bun @open-wa/wa-automate init my-bot`. The public `create()` now prepares a matched browser, presents QR login, and returns a ready messaging client with private persistent session storage.

  Provision missing browsers at startup with shared cache coordination, configurable cache and download policy, and explicit-path errors. Preserve explicit drivers and low-level lifecycle control.

  Return a validated message ID from `sendText`, or throw `SendTextError` with a known-not-sent or uncertain outcome. Never retry an uncertain send automatically.

## 5.1.0
<sub>2026-09-29</sub>

- [#3453](https://github.com/open-wa/wa-automate-nodejs/pull/3453)  *(minor)* Thanks [@smashah](https://github.com/smashah)!
  ## Buttons are back

  Build conversations people can tap through with the new `sendInteractive(to, content)` API: reply buttons, website/call/copy actions, sectioned lists, forms, image carousels and booking cards. Available to **Insiders and above**.

  Forms now have their own `onFormResponse` listener. Receive answers keyed by your question IDs, including arrays for multiple selections, instead of parsing the displayed reply text. `onInteractiveResponse` handles replies, list selections and form submissions with message references for your integration.

  One typed JSON document works across the SDK and HTTP API. `defineInteractiveMessage` provides validation, autocomplete and useful defaults; response events are also available through the HTTP event stream. For advanced integrations, `sendRawMessage` accepts constructed WhatsApp protobuf Message payloads, and native actions expose an extension format.

  See the [interactive messages guide](https://openwa.dev/docs/guides/interactive-messages) for examples and recipient support limits. Update and restart your licensed session to load the new capabilities.

  This release also preserves event bindings during repeated registration, reports confirmed license state correctly in health responses, and improves license bootstrap recovery.
- [#3453](https://github.com/open-wa/wa-automate-nodejs/pull/3453)  *(patch)* Thanks [@smashah](https://github.com/smashah)!
  Keep local Bun development on TypeScript source while publishing entry points that resolve the distributed files. npm packages no longer inherit workspace-only source conditions.

## 5.0.0

### Patch Changes

- [#3373](https://github.com/open-wa/wa-automate-nodejs/pull/3373) [`6a55aef`](https://github.com/open-wa/wa-automate-nodejs/commit/6a55aef602b347bfffc8550e448585e7776baf18) Thanks [@smashah](https://github.com/smashah)! - v5 RC plan (phase 0): hardening, v4-compat harness, Effect v4 foundation, and generated-docs overhaul.

  - **core**: strip crash-inducing browser args (`--single-process` / `--no-zygote`) by default with an `allowDangerousBrowserArgs` escape hatch; Effect v4 foundation — `OpenWAError` boundary (`toPublicError`/`runToPromise`, "Effect never leaks") and `httpClient` retry on Effect.
  - **config**: new `allowDangerousBrowserArgs` option; generated config-reference manifest for the docs config explorer.
  - **wa-automate**: thread `allowDangerousBrowserArgs`; document the Effect-never-leaks boundary in the public contract; reserve `skills/` in published files.
  - **plugin-sdk**: full README (was a stub); reserve `skills/` in published files.
  - **schema**: richer generated client reference — typed outputs (no more `unknown`), per-method request/response examples, registry-derived internals pages, generated events and licensed-methods pages, and interface-aware usage examples (Embedded / SocketClient / Easy API).

  Also (non-published): Docker image now builds on Node 22, the legacy v4 package was removed, a v4-compat parity harness and docs quality gate were added, and the docs site gained a config explorer and a site-wide preferred-interface selector.

- Allow pre-auth QR bootstrap to continue when WhatsApp Web exposes the QR surface before `WAWebCollections` is injectable, gate dashboard runtime API calls until the session is ready, and return an empty plugin manifest when no plugins are mounted.
- Updated dependencies [[`6a55aef`](https://github.com/open-wa/wa-automate-nodejs/commit/6a55aef602b347bfffc8550e448585e7776baf18)]:
  - @open-wa/config@5.0.0
  - @open-wa/schema@5.0.0
  - @open-wa/plugin-sdk@5.0.0
  - @open-wa/driver-interface@5.0.0
  - @open-wa/driver-playwright@5.0.0
  - @open-wa/driver-puppeteer@5.0.0
  - @open-wa/hyperemitter@5.0.0
  - @open-wa/logger@5.0.0
  - @open-wa/runtime-core@5.0.0

## 5.0.0-alpha.7

### Patch Changes

- Allow pre-auth QR bootstrap to continue when WhatsApp Web exposes the QR surface before `WAWebCollections` is injectable, gate dashboard runtime API calls until the session is ready, and return an empty plugin manifest when no plugins are mounted.

- Updated dependencies []:
  - @open-wa/config@5.0.0-alpha.7
  - @open-wa/driver-interface@5.0.0-alpha.7
  - @open-wa/driver-playwright@5.0.0-alpha.7
  - @open-wa/driver-puppeteer@5.0.0-alpha.7
  - @open-wa/hyperemitter@5.0.0-alpha.7
  - @open-wa/logger@5.0.0-alpha.7
  - @open-wa/plugin-sdk@5.0.0-alpha.7
  - @open-wa/schema@5.0.0-alpha.7

## 5.0.0-alpha.6

### Patch Changes

- Updated dependencies []:
  - @open-wa/config@5.0.0-alpha.6
  - @open-wa/driver-interface@5.0.0-alpha.6
  - @open-wa/driver-playwright@5.0.0-alpha.6
  - @open-wa/driver-puppeteer@5.0.0-alpha.6
  - @open-wa/hyperemitter@5.0.0-alpha.6
  - @open-wa/logger@5.0.0-alpha.6
  - @open-wa/plugin-sdk@5.0.0-alpha.6
  - @open-wa/schema@5.0.0-alpha.6

## 5.0.0-alpha.5

### Patch Changes

- Updated dependencies []:
  - @open-wa/config@5.0.0-alpha.5
  - @open-wa/driver-interface@5.0.0-alpha.5
  - @open-wa/driver-playwright@5.0.0-alpha.5
  - @open-wa/driver-puppeteer@5.0.0-alpha.5
  - @open-wa/hyperemitter@5.0.0-alpha.5
  - @open-wa/logger@5.0.0-alpha.5
  - @open-wa/plugin-sdk@5.0.0-alpha.5
  - @open-wa/schema@5.0.0-alpha.5

## 5.0.0-alpha.4

### Patch Changes

- Updated dependencies []:
  - @open-wa/config@5.0.0-alpha.4
  - @open-wa/driver-interface@5.0.0-alpha.4
  - @open-wa/driver-playwright@5.0.0-alpha.4
  - @open-wa/driver-puppeteer@5.0.0-alpha.4
  - @open-wa/hyperemitter@5.0.0-alpha.4
  - @open-wa/logger@5.0.0-alpha.4
  - @open-wa/plugin-sdk@5.0.0-alpha.4
  - @open-wa/schema@5.0.0-alpha.4

## 5.0.0-alpha.3

### Patch Changes

- Updated dependencies []:
  - @open-wa/schema@5.0.0-alpha.3
  - @open-wa/config@5.0.0-alpha.3
  - @open-wa/driver-interface@5.0.0-alpha.3
  - @open-wa/driver-playwright@5.0.0-alpha.3
  - @open-wa/driver-puppeteer@5.0.0-alpha.3
  - @open-wa/hyperemitter@5.0.0-alpha.3
  - @open-wa/logger@5.0.0-alpha.3
  - @open-wa/plugin-sdk@5.0.0-alpha.3

## 5.0.0-alpha.2

### Patch Changes

- Updated dependencies []:
  - @open-wa/hyperemitter@5.0.0-alpha.2
  - @open-wa/config@5.0.0-alpha.2
  - @open-wa/driver-interface@5.0.0-alpha.2
  - @open-wa/driver-playwright@5.0.0-alpha.2
  - @open-wa/driver-puppeteer@5.0.0-alpha.2
  - @open-wa/logger@5.0.0-alpha.2
  - @open-wa/plugin-sdk@5.0.0-alpha.2
  - @open-wa/schema@5.0.0-alpha.2

## 6.0.0-alpha.2

### Minor Changes

- Dry run minor bump

### Patch Changes

- Updated dependencies []:
  - @open-wa/config@6.0.0-alpha.2
  - @open-wa/driver-interface@6.0.0-alpha.2
  - @open-wa/driver-playwright@6.0.0-alpha.2
  - @open-wa/driver-puppeteer@6.0.0-alpha.2
  - @open-wa/logger@6.0.0-alpha.2
  - @open-wa/plugin-sdk@5.0.0-alpha.2
  - @open-wa/schema@6.0.0-alpha.2
  - @open-wa/hyperemitter@6.0.0-alpha.2

## 5.0.1-alpha.2

### Patch Changes

- Dry run patch bump

- Updated dependencies []:
  - @open-wa/config@5.0.1-alpha.2
  - @open-wa/driver-interface@5.0.1-alpha.2
  - @open-wa/driver-playwright@5.0.1-alpha.2
  - @open-wa/driver-puppeteer@5.0.1-alpha.2
  - @open-wa/hyperemitter@5.0.1-alpha.2
  - @open-wa/logger@5.0.1-alpha.2
  - @open-wa/plugin-sdk@5.0.1-alpha.2
  - @open-wa/schema@5.0.1-alpha.2
