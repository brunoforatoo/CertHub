import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where, getDocs, serverTimestamp, Timestamp } from 'firebase/firestore';
import { createEnv } from './helpers';

let env;
const ALICE = 'alice';
const BOB = 'bob';

const certificate = (uid, certId, overrides = {}) => ({
  title: 'Curso',
  issuer: 'Escola',
  issueDate: '2024-01-10',
  expirationDate: null,
  hours: 20,
  credentialId: null,
  credentialUrl: null,
  description: null,
  categoryId: null,
  tags: [],
  file: { path: `users/${uid}/certificates/${certId}/1-a.pdf`, name: 'a.pdf', contentType: 'application/pdf', size: 1000 },
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...overrides,
});

const share = (ownerId, overrides = {}) => ({
  ownerId,
  ownerName: 'Alice',
  type: 'certificate',
  title: 'Meu certificado',
  description: '',
  certificateIds: ['c1'],
  items: [{ id: 'c1', title: 'Curso' }],
  allowDownload: true,
  active: true,
  expiresAt: null,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...overrides,
});

beforeAll(async () => { env = await createEnv(); });
afterAll(async () => { await env?.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const db = (uid) => (uid ? env.authenticatedContext(uid).firestore() : env.unauthenticatedContext().firestore());

async function seed(path, data) {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), path), data);
  });
}

describe('certificados', () => {
  it('dono cria e lê o próprio certificado', async () => {
    const ref = doc(db(ALICE), 'users/alice/certificates/c1');
    await assertSucceeds(setDoc(ref, certificate(ALICE, 'c1')));
    await assertSucceeds(getDoc(ref));
  });

  it('outro usuário e visitante não leem nem escrevem', async () => {
    await seed('users/alice/certificates/c1', certificate(ALICE, 'c1', { createdAt: Timestamp.now(), updatedAt: Timestamp.now() }));
    await assertFails(getDoc(doc(db(BOB), 'users/alice/certificates/c1')));
    await assertFails(getDoc(doc(db(null), 'users/alice/certificates/c1')));
    await assertFails(setDoc(doc(db(BOB), 'users/alice/certificates/c2'), certificate(ALICE, 'c2')));
    await assertFails(deleteDoc(doc(db(BOB), 'users/alice/certificates/c1')));
  });

  it('rejeita caminho de arquivo fora da pasta do dono', async () => {
    const ref = doc(db(BOB), 'users/bob/certificates/c9');
    const data = certificate(BOB, 'c9');
    data.file = { ...data.file, path: 'users/alice/certificates/c1/1-a.pdf' };
    await assertFails(setDoc(ref, data));
  });

  it('rejeita tipo de arquivo, campos extras e dados inválidos', async () => {
    const ref = doc(db(ALICE), 'users/alice/certificates/c1');
    const base = certificate(ALICE, 'c1');
    await assertFails(setDoc(ref, { ...base, file: { ...base.file, contentType: 'text/html' } }));
    await assertFails(setDoc(ref, { ...base, admin: true }));
    await assertFails(setDoc(ref, { ...base, title: '' }));
    await assertFails(setDoc(ref, { ...base, issueDate: '10/01/2024' }));
    await assertFails(setDoc(ref, { ...base, createdAt: Timestamp.fromDate(new Date(2000, 0, 1)) }));
  });
});

describe('categorias e perfil', () => {
  it('dono gerencia categorias válidas', async () => {
    const ref = doc(db(ALICE), 'users/alice/categories/k1');
    await assertSucceeds(setDoc(ref, { name: 'Idiomas', color: '#4f46e5', createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
    await assertFails(setDoc(doc(db(ALICE), 'users/alice/categories/k2'), { name: 'X', color: 'red', createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
    await assertFails(getDoc(doc(db(BOB), 'users/alice/categories/k1')));
  });

  it('perfil só é acessível pelo dono', async () => {
    const data = { displayName: 'Alice', email: 'a@x.com', createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
    await assertSucceeds(setDoc(doc(db(ALICE), 'users/alice'), data));
    await assertFails(getDoc(doc(db(BOB), 'users/alice')));
    await assertFails(setDoc(doc(db(BOB), 'users/alice'), data));
  });
});

describe('compartilhamentos', () => {
  it('dono cria compartilhamento válido; não pode criar em nome de outro', async () => {
    await assertSucceeds(setDoc(doc(db(ALICE), 'shares/s1'), share(ALICE)));
    await assertFails(setDoc(doc(db(BOB), 'shares/s2'), share(ALICE)));
    await assertFails(setDoc(doc(db(null), 'shares/s3'), share(ALICE)));
  });

  it('valida estrutura (link individual com 1 certificado, itens coerentes)', async () => {
    await assertFails(setDoc(doc(db(ALICE), 'shares/s1'), share(ALICE, { certificateIds: ['a', 'b'], items: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }] })));
    await assertSucceeds(setDoc(doc(db(ALICE), 'shares/s2'), share(ALICE, { type: 'collection', certificateIds: ['a', 'b'], items: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }] })));
    await assertFails(setDoc(doc(db(ALICE), 'shares/s3'), share(ALICE, { certificateIds: [], items: [] })));
    await assertFails(setDoc(doc(db(ALICE), 'shares/s4'), share(ALICE, { items: [] })));
  });

  it('visitante lê link ativo, mas não desativado ou expirado', async () => {
    const now = Timestamp.now();
    await seed('shares/ativo', share(ALICE, { createdAt: now, updatedAt: now }));
    await seed('shares/inativo', share(ALICE, { active: false, createdAt: now, updatedAt: now }));
    await seed('shares/expirado', share(ALICE, { expiresAt: Timestamp.fromMillis(Date.now() - 60_000), createdAt: now, updatedAt: now }));
    await seed('shares/futuro', share(ALICE, { expiresAt: Timestamp.fromMillis(Date.now() + 86_400_000), createdAt: now, updatedAt: now }));

    await assertSucceeds(getDoc(doc(db(null), 'shares/ativo')));
    await assertSucceeds(getDoc(doc(db(null), 'shares/futuro')));
    await assertFails(getDoc(doc(db(null), 'shares/inativo')));
    await assertFails(getDoc(doc(db(null), 'shares/expirado')));
    await assertFails(getDoc(doc(db(BOB), 'shares/inativo')));
    // O dono continua vendo os próprios links desativados.
    await assertSucceeds(getDoc(doc(db(ALICE), 'shares/inativo')));
  });

  it('visitante não lista compartilhamentos; dono lista apenas os seus', async () => {
    const now = Timestamp.now();
    await seed('shares/s1', share(ALICE, { createdAt: now, updatedAt: now }));
    await assertFails(getDocs(collection(db(null), 'shares')));
    await assertFails(getDocs(collection(db(BOB), 'shares')));
    await assertSucceeds(getDocs(query(collection(db(ALICE), 'shares'), where('ownerId', '==', ALICE))));
    await assertFails(getDocs(query(collection(db(BOB), 'shares'), where('ownerId', '==', ALICE))));
  });

  it('somente o dono desativa, altera ou exclui', async () => {
    const now = Timestamp.now();
    await seed('shares/s1', share(ALICE, { createdAt: now, updatedAt: now }));
    await assertFails(updateDoc(doc(db(BOB), 'shares/s1'), { active: false, updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db(ALICE), 'shares/s1'), { ownerId: BOB, updatedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(db(ALICE), 'shares/s1'), { active: false, updatedAt: serverTimestamp() }));
    await assertFails(deleteDoc(doc(db(BOB), 'shares/s1')));
    await assertSucceeds(deleteDoc(doc(db(ALICE), 'shares/s1')));
  });

  it('coleções desconhecidas são negadas', async () => {
    await assertFails(setDoc(doc(db(ALICE), 'outros/x'), { a: 1 }));
  });
});
