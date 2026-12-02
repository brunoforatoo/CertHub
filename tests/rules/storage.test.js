import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { ref, uploadBytes, getBytes, deleteObject } from 'firebase/storage';
import { createEnv } from './helpers';

let env;
const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]); // %PDF-
const PATH = 'users/alice/certificates/c1/1-a.pdf';

beforeAll(async () => { env = await createEnv(); });
afterAll(async () => { await env?.cleanup(); });
beforeEach(async () => { await env.clearStorage(); });

const storage = (uid) => (uid ? env.authenticatedContext(uid).storage() : env.unauthenticatedContext().storage());

async function seedFile() {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await uploadBytes(ref(ctx.storage(), PATH), PDF, { contentType: 'application/pdf' });
  });
}

describe('storage', () => {
  it('dono envia PDF/PNG/JPG para a própria pasta', async () => {
    await assertSucceeds(uploadBytes(ref(storage('alice'), PATH), PDF, { contentType: 'application/pdf' }));
    await assertSucceeds(uploadBytes(ref(storage('alice'), 'users/alice/certificates/c1/2-a.png'), PDF, { contentType: 'image/png' }));
  });

  it('bloqueia tipos não permitidos e arquivos grandes', async () => {
    await assertFails(uploadBytes(ref(storage('alice'), 'users/alice/certificates/c1/x.html'), PDF, { contentType: 'text/html' }));
    const big = new Uint8Array(10 * 1024 * 1024 + 1);
    await assertFails(uploadBytes(ref(storage('alice'), 'users/alice/certificates/c1/big.pdf'), big, { contentType: 'application/pdf' }));
  });

  it('bloqueia envio na pasta de outro usuário e fora da estrutura', async () => {
    await assertFails(uploadBytes(ref(storage('bob'), PATH), PDF, { contentType: 'application/pdf' }));
    await assertFails(uploadBytes(ref(storage('alice'), 'public/a.pdf'), PDF, { contentType: 'application/pdf' }));
    await assertFails(uploadBytes(ref(storage(null), PATH), PDF, { contentType: 'application/pdf' }));
  });

  it('arquivos nunca são públicos: só o dono lê ou exclui', async () => {
    await seedFile();
    await assertSucceeds(getBytes(ref(storage('alice'), PATH)));
    await assertFails(getBytes(ref(storage(null), PATH)));
    await assertFails(getBytes(ref(storage('bob'), PATH)));
    await assertFails(deleteObject(ref(storage('bob'), PATH)));
    await assertSucceeds(deleteObject(ref(storage('alice'), PATH)));
  });

});
