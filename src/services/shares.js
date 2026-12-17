import {
  collection, doc, onSnapshot, getDoc, getDocs, query, where, writeBatch, updateDoc,
  serverTimestamp, Timestamp, increment, deleteField,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { LIMITS } from '../utils/constants';
import { computePublicUntil } from '../utils/shareAccess';

const sharesRef = () => collection(db, 'shares');

/**
 * Cópia dos metadados exibidos na página pública, mais o necessário para
 * ler o arquivo (ID e quantidade de pedaços). O nome original do arquivo
 * não é copiado, para não ficar público.
 */
export function buildShareItem(cert) {
  return {
    id: cert.id,
    title: cert.title,
    startDate: cert.startDate ?? null,
    endDate: cert.endDate ?? null,
    hours: cert.hours ?? null,
    description: cert.description ?? null,
    tags: cert.tags ?? [],
    contentType: cert.file?.contentType ?? null,
    fileId: cert.file?.id ?? null,
    chunks: cert.file?.chunks ?? 0,
  };
}

export function getShareUrl(shareId, origin = window.location.origin) {
  return `${origin}/s/${shareId}`;
}

/** Converte 'AAAA-MM-DD' no fim daquele dia (horário local) como Timestamp. */
export function expirationToTimestamp(isoDate) {
  if (!isoDate) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  return Timestamp.fromDate(new Date(y, m - 1, d, 23, 59, 59));
}

export function isShareExpired(share, now = Date.now()) {
  return Boolean(share.expiresAt) && share.expiresAt.toMillis() <= now;
}

export function shareStatus(share) {
  if (!share.active) return 'inactive';
  if (isShareExpired(share)) return 'expired';
  return 'active';
}

export function subscribeShares(uid, onData, onError) {
  return onSnapshot(
    query(sharesRef(), where('ownerId', '==', uid)),
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      items.sort((a, b) => (b.createdAt?.toMillis?.() ?? Date.now()) - (a.createdAt?.toMillis?.() ?? Date.now()));
      onData(items);
    },
    onError,
  );
}

/**
 * Recalcula `publicUntil` dos certificados afetados, no mesmo lote da
 * alteração do compartilhamento. É isso que libera ou bloqueia a leitura
 * pública dos arquivos nas regras do Firestore.
 */
function addPublicAccessUpdates(batch, uid, certIds, nextShares) {
  new Set(certIds).forEach((certId) => {
    const until = computePublicUntil(certId, nextShares);
    batch.update(doc(db, 'users', uid, 'certificates', certId), {
      publicUntil: until == null ? null : Timestamp.fromMillis(until),
      updatedAt: serverTimestamp(),
    });
  });
}

function shareFields({ title, description, certificates, allowDownload, expiresOn }) {
  return {
    title: title.trim().slice(0, LIMITS.shareTitle),
    description: (description || '').trim().slice(0, LIMITS.shareDescription),
    certificateIds: certificates.map((c) => c.id),
    items: certificates.map(buildShareItem),
    allowDownload: Boolean(allowDownload),
    expiresAt: expirationToTimestamp(expiresOn),
  };
}

/** `allShares`: lista atual de compartilhamentos do usuário. */
export async function createShare(user, payload, allShares) {
  const ref = doc(sharesRef());
  const fields = shareFields(payload);
  const batch = writeBatch(db);
  batch.set(ref, {
    ownerId: user.uid,
    ownerName: (user.displayName || '').slice(0, 100),
    type: payload.type,
    ...fields,
    active: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  addPublicAccessUpdates(batch, user.uid, fields.certificateIds, [
    ...allShares,
    { id: ref.id, active: true, ...fields },
  ]);
  await batch.commit();
  return ref.id;
}

export async function updateShare(share, payload, allShares) {
  const fields = shareFields(payload);
  const batch = writeBatch(db);
  batch.update(doc(db, 'shares', share.id), { ...fields, updatedAt: serverTimestamp() });
  const next = allShares.map((s) => (s.id === share.id ? { ...s, ...fields } : s));
  addPublicAccessUpdates(batch, share.ownerId, [...share.certificateIds, ...fields.certificateIds], next);
  await batch.commit();
}

export async function setShareActive(share, active, allShares) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'shares', share.id), { active, updatedAt: serverTimestamp() });
  const next = allShares.map((s) => (s.id === share.id ? { ...s, active } : s));
  addPublicAccessUpdates(batch, share.ownerId, share.certificateIds, next);
  await batch.commit();
}

export async function deleteShare(share, allShares) {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'shares', share.id));
  addPublicAccessUpdates(batch, share.ownerId, share.certificateIds, allShares.filter((s) => s.id !== share.id));
  await batch.commit();
}

async function sharesContaining(uid, certId) {
  const snap = await getDocs(
    query(sharesRef(), where('ownerId', '==', uid), where('certificateIds', 'array-contains', certId)),
  );
  return snap.docs;
}

/** Atualiza a cópia dos metadados em todos os compartilhamentos do certificado. */
export async function syncCertificateInShares(uid, cert) {
  const docs = await sharesContaining(uid, cert.id);
  if (!docs.length) return;
  const batch = writeBatch(db);
  docs.forEach((d) => {
    const items = d.data().items.map((item) => (item.id === cert.id ? buildShareItem(cert) : item));
    batch.update(d.ref, { items, updatedAt: serverTimestamp() });
  });
  await batch.commit();
}

/**
 * Remove o certificado (que será excluído) dos compartilhamentos. Links
 * individuais e coleções que ficariam vazias são excluídos.
 */
export async function removeCertificateFromShares(uid, certId) {
  const docs = await sharesContaining(uid, certId);
  if (!docs.length) return;
  const batch = writeBatch(db);
  docs.forEach((d) => {
    const data = d.data();
    const certificateIds = data.certificateIds.filter((id) => id !== certId);
    if (data.type === 'certificate' || certificateIds.length === 0) {
      batch.delete(d.ref);
    } else {
      batch.update(d.ref, {
        certificateIds,
        items: data.items.filter((item) => item.id !== certId),
        [`views.${certId}`]: deleteField(),
        updatedAt: serverTimestamp(),
      });
    }
  });
  await batch.commit();
}

/** Lê um compartilhamento público. Retorna null se indisponível. */
export async function getPublicShare(shareId) {
  try {
    const snap = await getDoc(doc(db, 'shares', shareId));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  } catch (error) {
    if (error.code === 'permission-denied') return null;
    throw error;
  }
}

/**
 * Registra um acesso de visitante a um certificado do link. As regras do
 * Firestore só aceitam somar exatamente 1 a um certificado que faz parte de
 * um link ativo e dentro do prazo, sem alterar mais nada no documento.
 */
export function registerView(shareId, certId) {
  return updateDoc(doc(db, 'shares', shareId), {
    [`views.${certId}`]: increment(1),
    lastViewed: certId,
  });
}
