import { randomUUID } from 'node:crypto';
import { Effect, Exit, Scope, Semaphore } from 'effect';
import { portableFailure, portableIO, runPortable, validatePortablePayload, type PortableSessionFailure } from './portableSessionEffects';
import type { IPage } from '@open-wa/driver-interface';
import { resolveSessionEncryption, type SessionEncryptionOptions, type SessionEncryptionCredentials } from './sessionEncryption';

/** Opaque, encrypted values. Only the baked pre-init patch interprets them. */
export interface PortableSessionPayload { auth: string; data: string }

/** A session storage handle, held until the browser has closed. */
export interface PortableSessionLease {
  read(): Promise<string | null>;
  /** Resolve only after durable storage accepts the entire replacement. */
  write(payload: string): Promise<void>;
  /** Invalidate the stored credentials after logout. */
  remove(): Promise<void>;
  release(): Promise<void>;
}

interface CheckpointDiagnostic {
  code: string;
  phase: string;
  /** The native WhatsApp method or identity field the failure names. */
  detail?: string;
  /** The error class of a failure that carries no code of its own. */
  error?: string;
  table?: string;
  rowIndex?: number;
  unexpectedFieldCount?: number;
  unexpectedFields?: string[];
}

/** Only bounded schema metadata may cross from the page into ordinary logs. */
function checkpointDiagnostic(input: unknown): CheckpointDiagnostic {
  const value = input && typeof input === 'object' ? input as Record<string, unknown> : {};
  const [code = '', detail = ''] = typeof value.code === 'string' ? value.code.split(':', 2) : [];
  const classified = /^(?:PORTABLE_[A-Z_]{1,64}|UNSUPPORTED_[A-Z_]{1,64}|NATIVE_MODULE_[A-Z_]{1,64}|[A-Z_]{1,64}_SHAPE_CHANGED|ROW_OUTSIDE_CRYPTO_SCHEMA|INVALID_CRYPTO_ROW_KEY|INCOMPLETE_NATIVE_IDENTITY|SCREEN_LOCK_REQUIRES_SEPARATE_UNLOCK_FLOW)$/.test(code);
  const diagnostic: CheckpointDiagnostic = {
    code: classified ? code : 'PORTABLE_SESSION_CHECKPOINT_FAILED',
    phase: typeof value.phase === 'string' && ['active', 'checkpoint-exporting-identity', 'checkpoint-reading-signal',
      'checkpoint-exporting-data', 'checkpoint-committing'].includes(value.phase) ? value.phase : 'checkpoint',
  };
  // A dotted name of a WhatsApp method or an identity field: which part failed, never what it held.
  if (classified && ['UNSUPPORTED_NATIVE_ADAPTER', 'INCOMPLETE_NATIVE_IDENTITY'].includes(code)
    && /^[A-Za-z][A-Za-z0-9]{0,63}(?:\.[A-Za-z][A-Za-z0-9]{0,63}){0,3}$/.test(detail)) diagnostic.detail = detail;
  if (diagnostic.code === 'PORTABLE_SESSION_CHECKPOINT_FAILED' && typeof value.error === 'string'
    && ['Error', 'TypeError', 'ReferenceError', 'SyntaxError', 'DOMException'].includes(value.error)) diagnostic.error = value.error;
  if (diagnostic.code === 'ROW_OUTSIDE_CRYPTO_SCHEMA' || diagnostic.code === 'INVALID_CRYPTO_ROW_KEY') {
    if (typeof value.table === 'string' && ['signal-meta-store', 'identity-store', 'prekey-store',
      'signed-prekey-store', 'session-store', 'senderkey-store', 'kyber-prekey-store',
      'kyber-last-resort-key-store'].includes(value.table)) diagnostic.table = value.table;
    if (typeof value.rowIndex === 'number' && Number.isSafeInteger(value.rowIndex) && value.rowIndex >= 0) diagnostic.rowIndex = value.rowIndex;
    if (typeof value.unexpectedFieldCount === 'number' && Number.isSafeInteger(value.unexpectedFieldCount) && value.unexpectedFieldCount >= 0) {
      diagnostic.unexpectedFieldCount = value.unexpectedFieldCount;
    }
    if (Array.isArray(value.unexpectedFields)) {
      diagnostic.unexpectedFields = value.unexpectedFields.slice(0, 16)
        .filter((field): field is string => typeof field === 'string' && /^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(field));
    }
  }
  return diagnostic;
}

interface SessionPersistence {
  onError?(error: unknown): void;
  onCheckpointError?(diagnostic: CheckpointDiagnostic): void;
  /** Open session storage without excluding other processes using the same session. */
  acquire(sessionId: string): Promise<PortableSessionLease>;
}

/** WhatsApp's server-side login cookie. Without it the server redirects every load to /login/. */
const WEB_SESSION_COOKIE = 'wa_web_access_token';
const COOKIE_VALUE = /^[\x21\x23-\x2b\x2d-\x3a\x3c-\x5b\x5d-\x7e]{1,4096}$/;

/** Host-only opaque persistence. WhatsApp owns message delivery. */
export class PortableSessionController {
  private readonly leaseScope = Scope.makeUnsafe();
  private readonly writes = Semaphore.makeUnsafe(1);
  private lease?: PortableSessionLease;
  private payload: string | null = null;
  private revision = 0;
  private documentId = '';
  private invalidated = false;
  private flushing = false;
  private releasing = false;
  private leaseCloseResult?: Exit.Exit<void, never>;
  private installAttempted = false;
  private page?: IPage;
  private origin = '';
  #encryption?: SessionEncryptionCredentials;

  get hasCheckpoint(): boolean { return this.payload !== null; }

  constructor(private readonly persistence: SessionPersistence, private readonly sessionId: string,
    private readonly encryptionOptions: SessionEncryptionOptions = {}) {}

  private serial<A>(effect: Effect.Effect<A, PortableSessionFailure>): Promise<A> {
    // These providers have a Promise contract, not cancellation support. Never free
    // the permit while an underlying filesystem/remote write can still complete.
    return runPortable(this.writes.withPermit(Effect.uninterruptible(effect)));
  }

  install(page: IPage, origin: string, script: string): Promise<void> {
    return this.serial(Effect.gen({ self: this }, function* () {
      if (this.releasing) return yield* Effect.fail(portableFailure('PORTABLE_SESSION_FENCED'));
      if (this.installAttempted) return yield* Effect.fail(portableFailure('PORTABLE_SESSION_ALREADY_INSTALLED'));
      this.installAttempted = true;
      this.page = page;
      this.origin = origin;
      yield* this.installEffect(page, origin, script).pipe(Effect.onExit(exit => {
        if (Exit.isSuccess(exit)) return Effect.void;
        // Installation precedes navigation. No authenticated browser can own this
        // lease yet, so a partial setup releases it immediately and fences bindings.
        this.invalidated = true;
        this.releasing = true;
        return this.closeLeaseScope(exit);
      }));
    }));
  }

  private installEffect(page: IPage, origin: string, script: string): Effect.Effect<void, PortableSessionFailure> {
    return Effect.gen({ self: this }, function* () {
      this.#encryption = yield* resolveSessionEncryption(this.encryptionOptions);
      const lease = this.lease ?? (yield* Effect.acquireRelease(
        portableIO('PORTABLE_SESSION_PROVISION_FAILED', () => this.persistence.acquire(this.sessionId)),
        lease => portableIO('PORTABLE_SESSION_RELEASE_FAILED', () => lease.release()).pipe(Effect.orDie),
      ).pipe(Scope.provide(this.leaseScope)));
      this.lease = lease;
      this.payload = yield* portableIO('PORTABLE_SESSION_PROVISION_FAILED', () => lease.read());
      this.invalidated = false;
      if (this.payload !== null) yield* validatePortablePayload(this.payload);
      if (typeof script !== 'string' || !script.trim()) return yield* Effect.fail(portableFailure('PORTABLE_SESSION_PATCH_REQUIRED'));
      const capability = randomUUID();
      const authorize = (token: unknown, documentId?: unknown) => Effect.suspend(() =>
        token !== capability || this.invalidated || this.releasing
          || (documentId !== undefined && documentId !== this.documentId)
          ? Effect.fail(portableFailure('PORTABLE_SESSION_FENCED')) : Effect.void);

      yield* portableIO('PORTABLE_SESSION_PROVISION_FAILED', () => page.exposeFunction('OpenWA_PortableBootstrap', (token: unknown) =>
        this.serial(Effect.gen({ self: this }, function* () {
          yield* authorize(token);
          if (this.flushing) return yield* Effect.fail(portableFailure('PORTABLE_SESSION_FENCED'));
          this.documentId = randomUUID();
          yield* authorize(token);
          if (this.flushing) return yield* Effect.fail(portableFailure('PORTABLE_SESSION_FENCED'));
          return { sessionId: this.sessionId, documentId: this.documentId, revision: this.revision,
            checkpoint: this.payload, mode: this.payload === null ? 'pair' : 'restore',
            encryption: this.#encryption && { key: this.#encryption.key } };
        }))));
      yield* portableIO('PORTABLE_SESSION_PROVISION_FAILED', () => page.exposeFunction('OpenWA_PortableCommit',
        (token: unknown, documentId: unknown, expected: unknown, payload: string) =>
          this.serial(Effect.gen({ self: this }, function* () {
            yield* authorize(token, documentId);
            if (expected !== this.revision) return yield* Effect.fail(portableFailure('PORTABLE_SESSION_REVISION_CONFLICT'));
            yield* validatePortablePayload(payload);
            yield* portableIO('PORTABLE_SESSION_SAVE_FAILED', () => lease.write(payload));
            this.payload = payload;
            return ++this.revision;
          }))));
      // Page script cannot read the httpOnly login cookie, so the sealed checkpoint receives it from here.
      yield* portableIO('PORTABLE_SESSION_PROVISION_FAILED', () => page.exposeFunction('OpenWA_PortableWebSession',
        (token: unknown, documentId: unknown) => runPortable(Effect.gen({ self: this }, function* () {
          yield* authorize(token, documentId);
          if (!page.cookies) return null;
          const cookies = yield* portableIO('PORTABLE_SESSION_SAVE_FAILED', () => page.cookies!([`${origin}/`]));
          const found = cookies.find(cookie => cookie.name === WEB_SESSION_COOKIE && COOKIE_VALUE.test(cookie.value));
          return found ? { value: found.value, expires: found.expires ?? -1 } : null;
        }))));
      yield* portableIO('PORTABLE_SESSION_PROVISION_FAILED', () => page.exposeFunction('OpenWA_PortableCheckpointFailed',
        (token: unknown, documentId: unknown, diagnostic: unknown) =>
          this.serial(Effect.gen({ self: this }, function* () {
            yield* authorize(token, documentId);
            this.persistence.onCheckpointError?.(checkpointDiagnostic(diagnostic));
          }))));
      // Credentials are provisioned only to the intended top-level origin. The
      // private artifact receives keys through the lexical bridge, never on window.
      yield* portableIO('PORTABLE_SESSION_PROVISION_FAILED', () => page.addInitScript(`(() => {
        if (globalThis.top !== globalThis || globalThis.location.origin !== ${JSON.stringify(origin)}) return;
        const token = ${JSON.stringify(capability)};
        const bridge = Object.freeze({
          bootstrap: () => globalThis.OpenWA_PortableBootstrap(token),
          commit: (documentId, revision, payload) => globalThis.OpenWA_PortableCommit(token, documentId, revision, payload),
          checkpointFailed: (documentId, diagnostic) => globalThis.OpenWA_PortableCheckpointFailed(token, documentId, diagnostic),
          webSession: documentId => globalThis.OpenWA_PortableWebSession(token, documentId)
        });
        ${script}
      })();`));
    });
  }

  private currentPage(): Effect.Effect<IPage, PortableSessionFailure> {
    return Effect.suspend(() => this.page && !this.releasing
      ? Effect.succeed(this.page) : Effect.fail(portableFailure('PORTABLE_SESSION_NOT_INSTALLED')));
  }

  activate(): Promise<void> {
    // Page evaluation may call back into commit. Never hold the write permit here.
    return runPortable(Effect.gen({ self: this }, function* () {
      const page = yield* this.currentPage();
      const documentId = this.documentId;
      yield* portableIO('PORTABLE_SESSION_ACTIVATE_FAILED', () => page.evaluateScript(`(async () => {
        const runtime = globalThis.OpenWA_PortableSession;
        if (!runtime) throw new Error('PORTABLE_SESSION_PATCH_MISSING');
        await runtime.activate();
      })()`));
      if (this.invalidated || this.flushing || this.releasing || documentId !== this.documentId) {
        return yield* Effect.fail(portableFailure('PORTABLE_SESSION_FENCED'));
      }
    }));
  }

  /**
   * Put the saved login cookie back so WhatsApp serves its main app, where the
   * checkpoint restores. Returns false when the checkpoint holds no cookie.
   */
  restoreWebSession(): Promise<boolean> {
    return runPortable(Effect.gen({ self: this }, function* () {
      const page = yield* this.currentPage();
      if (this.payload === null || !page.setCookies) return false;
      const saved = yield* portableIO('PORTABLE_SESSION_REPLAY_FAILED', () => page.evaluateScript<{ value?: unknown; expires?: unknown } | null>(
        'globalThis.OpenWA_PortableSession?.webSession?.() ?? null'));
      if (!saved || typeof saved.value !== 'string' || !COOKIE_VALUE.test(saved.value)) return false;
      const expires = typeof saved.expires === 'number' && Number.isFinite(saved.expires) ? saved.expires : -1;
      const { hostname } = new URL(this.origin);
      yield* portableIO('PORTABLE_SESSION_REPLAY_FAILED', () => page.setCookies!([{ name: WEB_SESSION_COOKIE, value: saved.value as string,
        domain: `.${hostname}`, path: '/', expires, httpOnly: true, secure: true, sameSite: 'Lax' }]));
      return true;
    }));
  }

  async beginPairing(): Promise<void> {
    const revision = await this.serial(Effect.gen({ self: this }, function* () {
      if (this.lease) yield* portableIO('PORTABLE_SESSION_REMOVE_FAILED', () => this.lease!.remove().catch(error => { this.persistence.onError?.(error); }));
      this.payload = null;
      return ++this.revision;
    }));
    if (this.page) await this.page.evaluateScript(`globalThis.OpenWA_PortableSession.beginPairing(${revision})`);
  }

  /** Fence the old document immediately, retaining the storage handle and listeners. */
  preparePairing(): Promise<void> {
    this.invalidated = true;
    return this.serial(Effect.gen({ self: this }, function* () {
      if (this.releasing) return yield* Effect.fail(portableFailure('PORTABLE_SESSION_FENCED'));
      if (this.lease) yield* portableIO('PORTABLE_SESSION_REMOVE_FAILED', () => this.lease!.remove().catch(error => { this.persistence.onError?.(error); }));
      this.payload = null;
      this.documentId = '';
      this.revision++;
      this.installAttempted = false;
      this.page = undefined;
    }));
  }

  flush(): Promise<void> {
    this.flushing = true;
    return runPortable(Effect.gen({ self: this }, function* () {
      if (this.page && this.documentId && !this.invalidated && !this.releasing) {
        const page = this.page;
        yield* portableIO('PORTABLE_SESSION_FLUSH_FAILED', () => page.evaluateScript('globalThis.OpenWA_PortableSession.flush()'));
      }
    }).pipe(Effect.ensuring(this.writes.withPermit(Effect.void))));
  }

  /** Called only after the transport has confirmed browser closure. */
  release(): Promise<void> {
    this.invalidated = true;
    this.releasing = true;
    return this.serial(this.closeLeaseScope(Exit.void));
  }

  private closeLeaseScope(exit: Exit.Exit<unknown, unknown>): Effect.Effect<void, PortableSessionFailure> {
    return Effect.gen({ self: this }, function* () {
      if (!this.leaseCloseResult) this.leaseCloseResult = yield* Effect.exit(Scope.close(this.leaseScope, exit));
      // Scope.close is idempotent, including after a failed finalizer. Remember
      // that failure so a second release cannot incorrectly report success.
      if (Exit.isFailure(this.leaseCloseResult)) return yield* Effect.fail(portableFailure('PORTABLE_SESSION_RELEASE_FAILED'));
    }).pipe(Effect.ensuring(Effect.sync(() => {
      this.lease = undefined;
      this.page = undefined;
      this.payload = null;
      this.#encryption = undefined;
    })));
  }
}
