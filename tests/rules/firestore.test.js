import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where, getDocs, serverTimestamp, Timestamp, Bytes, increment } from 'firebase/firestore';
import { createEnv } from './helpers';

let env;
const ALICE = 'alice';
const FILE_ID = 'AbCdEfGh12345678';
const BOB = 'bob';

const certificate = (uid, certId, overrides = {}) => ({
  title: 'Curso',
  hours: 20,
  description: null,
  categoryId: null,
  tags: [],
  file: { id: FILE_ID, name: 'a.pdf', contentType: 'application/pdf', size: 1000, chunks: 1 },
  publicUntil: null,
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

const db = (uid, token) => (uid ? env.authenticatedContext(uid, token).firestore() : env.unauthenticatedContext().firestore());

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

  it('rejeita metadados de arquivo incoerentes', async () => {
    const ref = doc(db(ALICE), 'users/alice/certificates/c9');
    const base = certificate(ALICE, 'c9');
    // 2 MB não cabem em 1 pedaço de 768 KiB
    await assertFails(setDoc(ref, { ...base, file: { ...base.file, size: 2 * 1024 * 1024 } }));
    await assertFails(setDoc(ref, { ...base, file: { ...base.file, size: 20 * 1024 * 1024, chunks: 27 } }));
    await assertFails(setDoc(ref, { ...base, file: { ...base.file, id: '../x' } }));
    await assertSucceeds(setDoc(ref, { ...base, file: { ...base.file, size: 2 * 1024 * 1024, chunks: 3 } }));
  });

  it('rejeita tipo de arquivo, campos extras e dados inválidos', async () => {
    // Cada caso usa um documento novo, para testar sempre a criação.
    let n = 0;
    const create = (data) => {
      n += 1;
      const id = `v${n}`;
      return setDoc(doc(db(ALICE), `users/alice/certificates/${id}`), { ...certificate(ALICE, id), ...data });
    };
    const base = certificate(ALICE, 'v0');
    await assertFails(create({ file: { ...base.file, contentType: 'text/html' } }));
    await assertFails(create({ admin: true }));
    await assertFails(create({ title: '' }));
    await assertFails(create({ hours: 'muitas' }));
    await assertFails(create({ createdAt: Timestamp.fromDate(new Date(2000, 0, 1)) }));
  });

  it('valida o período do curso', async () => {
    let n = 0;
    const create = (data) => {
      n += 1;
      const id = `p${n}`;
      return setDoc(doc(db(ALICE), `users/alice/certificates/${id}`), { ...certificate(ALICE, id), ...data });
    };
    await assertSucceeds(create({ startDate: '2024-03-10', endDate: '2024-06-20' }));
    await assertSucceeds(create({ startDate: '2024-03-10', endDate: '2024-03-10' }));
    await assertSucceeds(create({ startDate: '2024-03-10', endDate: null }));
    await assertSucceeds(create({ startDate: null, endDate: '2024-06-20' }));
    await assertFails(create({ startDate: '2024-06-20', endDate: '2024-03-10' }));
    await assertFails(create({ startDate: '10/03/2024' }));
    await assertFails(create({ endDate: 20240620 }));
  });

  it('aceita, validados, os campos de versões anteriores', async () => {
    const ref = (id) => doc(db(ALICE), `users/alice/certificates/${id}`);
    await assertSucceeds(setDoc(ref('a1'), { ...certificate(ALICE, 'a1'), issuer: 'Escola', issueDate: '2024-01-10' }));
    await assertFails(setDoc(ref('a2'), { ...certificate(ALICE, 'a2'), issueDate: '10/01/2024' }));
  });

  it('dono edita o período mantendo a data de criação', async () => {
    const now = Timestamp.now();
    await seed('users/alice/certificates/e1', certificate(ALICE, 'e1', { createdAt: now, updatedAt: now }));
    const ref = doc(db(ALICE), 'users/alice/certificates/e1');
    await assertSucceeds(updateDoc(ref, { startDate: '2024-01-01', endDate: '2024-02-01', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(ref, { endDate: '2023-12-31', updatedAt: serverTimestamp() }));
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
    await assertSucceeds(setDoc(doc(db(ALICE, { email: 'a@x.com' }), 'users/alice'), data));
    await assertFails(getDoc(doc(db(BOB), 'users/alice')));
    // O e-mail do perfil precisa ser o da própria conta.
    await assertFails(setDoc(doc(db('carol', { email: 'carol@x.com' }), 'users/carol'), data));
    await assertSucceeds(setDoc(doc(db('carol', { email: 'carol@x.com' }), 'users/carol'), { ...data, email: 'carol@x.com' }));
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

describe('contador de acessos dos links', () => {
  const colecao = (overrides = {}) => share(ALICE, {
    type: 'collection',
    certificateIds: ['c1', 'c2'],
    items: [{ id: 'c1', title: 'A' }, { id: 'c2', title: 'B' }],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    ...overrides,
  });
  const view = (certId, amount = 1, extra = {}) => ({ [`views.${certId}`]: increment(amount), lastViewed: certId, ...extra });

  it('visitante soma exatamente 1 acesso a um certificado do link', async () => {
    await seed('shares/v1', colecao());
    const ref = doc(db(null), 'shares/v1');
    await assertSucceeds(updateDoc(ref, view('c1')));
    await assertSucceeds(updateDoc(ref, view('c1')));
    await assertSucceeds(updateDoc(ref, view('c2')));
    let views;
    await env.withSecurityRulesDisabled(async (ctx) => {
      views = (await getDoc(doc(ctx.firestore(), 'shares/v1'))).data().views;
    });
    expect(views).toEqual({ c1: 2, c2: 1 });
  });

  it('não aceita somar mais de 1, valor arbitrário, outro certificado ou outros campos', async () => {
    await seed('shares/v2', colecao());
    const ref = doc(db(null), 'shares/v2');
    await assertFails(updateDoc(ref, view('c1', 2)));
    await assertFails(updateDoc(ref, { 'views.c1': 100, lastViewed: 'c1' }));
    await assertFails(updateDoc(ref, view('fora-do-link')));
    await assertFails(updateDoc(ref, { 'views.c1': increment(1), 'views.c2': increment(1), lastViewed: 'c1' }));
    await assertFails(updateDoc(ref, view('c1', 1, { title: 'Alterado' })));
    await assertFails(updateDoc(ref, view('c1', 1, { active: false })));
    await assertFails(updateDoc(ref, { 'views.c1': increment(1) }));
    await assertFails(updateDoc(ref, view('c1', -1)));
  });

  it('não conta acesso em link desativado ou expirado', async () => {
    await seed('shares/v3', colecao({ active: false }));
    await seed('shares/v4', colecao({ expiresAt: Timestamp.fromMillis(Date.now() - 60_000) }));
    await assertFails(updateDoc(doc(db(null), 'shares/v3'), view('c1')));
    await assertFails(updateDoc(doc(db(null), 'shares/v4'), view('c1')));
  });

  it('dono continua editando o link depois de receber acessos', async () => {
    await seed('shares/v5', colecao({ views: { c1: 3 }, lastViewed: 'c1' }));
    await assertSucceeds(updateDoc(doc(db(ALICE), 'shares/v5'), { title: 'Novo título', updatedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(db(ALICE), 'shares/v5'), { active: false, updatedAt: serverTimestamp() }));
    // Outra pessoa não usa o contador para alterar o link.
    await assertFails(updateDoc(doc(db(BOB), 'shares/v5'), { title: 'X', updatedAt: serverTimestamp() }));
  });
});

describe('arquivos (pedaços no Firestore)', () => {
  const CHUNK = `users/alice/certificates/c1/chunks/${FILE_ID}-000`;
  const bytes = (n) => Bytes.fromUint8Array(new Uint8Array(n).fill(1));

  async function seedCert(publicUntil) {
    const now = Timestamp.now();
    await seed('users/alice/certificates/c1', certificate(ALICE, 'c1', { publicUntil, createdAt: now, updatedAt: now }));
    await seed(CHUNK, { data: bytes(10) });
  }

  it('dono envia pedaços válidos; outros não', async () => {
    await assertSucceeds(setDoc(doc(db(ALICE), CHUNK), { data: bytes(10) }));
    await assertFails(setDoc(doc(db(BOB), `users/alice/certificates/c1/chunks/${FILE_ID}-001`), { data: bytes(10) }));
    await assertFails(setDoc(doc(db(null), `users/alice/certificates/c1/chunks/${FILE_ID}-002`), { data: bytes(10) }));
  });

  it('rejeita pedaço grande demais, com campos extras ou ID inválido', async () => {
    await assertFails(setDoc(doc(db(ALICE), `users/alice/certificates/c1/chunks/${FILE_ID}-003`), { data: bytes(786433) }));
    await assertFails(setDoc(doc(db(ALICE), `users/alice/certificates/c1/chunks/${FILE_ID}-004`), { data: bytes(10), x: 1 }));
    await assertFails(setDoc(doc(db(ALICE), `users/alice/certificates/c1/chunks/${FILE_ID}-005`), { data: 'texto' }));
    await assertFails(setDoc(doc(db(ALICE), 'users/alice/certificates/c1/chunks/qualquer'), { data: bytes(10) }));
  });

  it('pedaço não pode ser sobrescrito', async () => {
    await seedCert(null);
    await assertFails(setDoc(doc(db(ALICE), CHUNK), { data: bytes(20) }));
  });

  it('arquivo é privado quando não há link ativo', async () => {
    await seedCert(null);
    await assertSucceeds(getDoc(doc(db(ALICE), CHUNK)));
    await assertFails(getDoc(doc(db(null), CHUNK)));
    await assertFails(getDoc(doc(db(BOB), CHUNK)));
  });

  it('visitante lê enquanto há link ativo, e não depois que expira', async () => {
    await seedCert(Timestamp.fromMillis(Date.now() + 60_000));
    await assertSucceeds(getDoc(doc(db(null), CHUNK)));
    await seedCert(Timestamp.fromMillis(Date.now() - 1000));
    await assertFails(getDoc(doc(db(null), CHUNK)));
  });

  it('visitante nunca lista pedaços nem exclui', async () => {
    await seedCert(Timestamp.fromMillis(Date.now() + 60_000));
    await assertFails(getDocs(collection(db(null), 'users/alice/certificates/c1/chunks')));
    await assertFails(deleteDoc(doc(db(null), CHUNK)));
    await assertFails(deleteDoc(doc(db(BOB), CHUNK)));
    await assertSucceeds(deleteDoc(doc(db(ALICE), CHUNK)));
  });

  it('somente o dono altera publicUntil', async () => {
    await seedCert(null);
    const future = Timestamp.fromMillis(Date.now() + 60_000);
    await assertFails(updateDoc(doc(db(BOB), 'users/alice/certificates/c1'), { publicUntil: future, updatedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(db(ALICE), 'users/alice/certificates/c1'), { publicUntil: future, updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db(ALICE), 'users/alice/certificates/c1'), { publicUntil: 'sempre', updatedAt: serverTimestamp() }));
  });
});
