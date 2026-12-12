import { describe, expect, it } from 'vitest';
import type { IPage } from '@open-wa/driver-interface';
import { PortableSessionController } from '../../src/transport/portableSession';

async function report(diagnostic: unknown) {
  const exposed = new Map<string, (...args: any[]) => any>();
  const reported: unknown[] = [];
  let initScript = '';
  const page = {
    name: 'puppeteer',
    exposeFunction: async (name: string, fn: (...args: any[]) => any) => { exposed.set(name, fn); },
    addInitScript: async (script: string) => { initScript = script; return { dispose: async () => undefined }; },
  } as unknown as IPage;
  const lease = { read: async () => null, write: async () => undefined, remove: async () => undefined, release: async () => undefined };
  const controller = new PortableSessionController({ acquire: async () => lease,
    onCheckpointError: value => { reported.push(value); } }, 'shop');
  await controller.install(page, 'https://web.whatsapp.com', 'void 0;');
  const token = /const token = "([^"]+)"/.exec(initScript)?.[1];
  const { documentId } = await exposed.get('OpenWA_PortableBootstrap')!(token);
  await exposed.get('OpenWA_PortableCheckpointFailed')!(token, documentId, diagnostic);
  await controller.release();
  return reported[0];
}

describe('checkpoint failure diagnostics', () => {
  it('names the WhatsApp method a save could not call', async () => {
    expect(await report({ phase: 'checkpoint-exporting-identity',
      code: 'UNSUPPORTED_NATIVE_ADAPTER:WAWebLid1X1MigrationGating.Lid1X1MigrationUtils.lidMigrationSource' }))
      .toEqual({ code: 'UNSUPPORTED_NATIVE_ADAPTER', phase: 'checkpoint-exporting-identity',
        detail: 'WAWebLid1X1MigrationGating.Lid1X1MigrationUtils.lidMigrationSource' });
  });

  it('names the identity field WhatsApp has not filled in', async () => {
    expect(await report({ phase: 'checkpoint-exporting-identity', code: 'INCOMPLETE_NATIVE_IDENTITY:migration.lidMigrated' }))
      .toEqual({ code: 'INCOMPLETE_NATIVE_IDENTITY', phase: 'checkpoint-exporting-identity', detail: 'migration.lidMigrated' });
  });

  it('reports the error class of a failure without a code', async () => {
    expect(await report({ phase: 'checkpoint-exporting-identity', code: 'PORTABLE_SESSION_CHECKPOINT_FAILED', error: 'TypeError' }))
      .toEqual({ code: 'PORTABLE_SESSION_CHECKPOINT_FAILED', phase: 'checkpoint-exporting-identity', error: 'TypeError' });
  });

  it('drops anything that is not a bounded name', async () => {
    expect(await report({ phase: 'somewhere else', code: 'UNSUPPORTED_NATIVE_ADAPTER:447700900000@c.us secret', error: 'key=abc',
      stack: 'at secret', value: 'credential' }))
      .toEqual({ code: 'UNSUPPORTED_NATIVE_ADAPTER', phase: 'checkpoint' });
    expect(await report({ phase: 'checkpoint-committing', code: 'something private', error: '447700900000' }))
      .toEqual({ code: 'PORTABLE_SESSION_CHECKPOINT_FAILED', phase: 'checkpoint-committing' });
  });
});
