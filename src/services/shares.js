import {
  collection, doc, onSnapshot, setDoc, updateDoc, deleteDoc, getDoc, getDocs, query, where,
  writeBatch, serverTimestamp, Timestamp,
} from 'firebase/firestore';
import { db, sharedFileEndpoint } from '../firebase/config';
import { LIMITS } from '../utils/constants';

const sharesRef = () => collection(db, 'shares');

/**
 * Cópia dos metadados exibidos na página pública.
 * O caminho do arquivo no Storage NÃO é incluído.
 */
export function buildShareItem(cert) {
  return {
    id: cert.id,
    title: cert.title,
    issuer: cert.issuer,
    issueDate: cert.issueDate,
    expirationDate: cert.expirationDate ?? null,
    hours: cert.hours ?? null,
    credentialId: cert.credentialId ?? null,
    credentialUrl: cert.credentialUrl ?? null,
    description: cert.description ?? null,
    contentType: cert.file?.contentType ?? null,
    fileName: cert.file?.name ?? null,
  };
}

export function getShareUrl(shareId, origin = window.location.origin) {
  return `${origin}/s/${shareId}`;
}

export function getSharedFileUrl(shareId, certId, { download = false } = {}) {
  const params = new URLSearchParams({ share: shareId, cert: certId });
  if (download) params.set('download', '1');
  return `${sharedFileEndpoint}?${params}`;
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

export async function createShare(user, { type, title, description, certificates, allowDownload, expiresOn }) {
  const ref = doc(sharesRef());
  await setDoc(ref, {
    ownerId: user.uid,
    ownerName: (user.displayName || '').slice(0, 100),
    type,
    title: title.trim().slice(0, LIMITS.shareTitle),
    description: (description || '').trim().slice(0, LIMITS.shareDescription),
    certificateIds: certificates.map((c) => c.id),
    items: certificates.map(buildShareItem),
    allowDownload: Boolean(allowDownload),
    active: true,
    expiresAt: expirationToTimestamp(expiresOn),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export function updateShare(shareId, { title, description, certificates, allowDownload, expiresOn }) {
  return updateDoc(doc(db, 'shares', shareId), {
    title: title.trim().slice(0, LIMITS.shareTitle),
    description: (description || '').trim().slice(0, LIMITS.shareDescription),
    certificateIds: certificates.map((c) => c.id),
    items: certificates.map(buildShareItem),
    allowDownload: Boolean(allowDownload),
    expiresAt: expirationToTimestamp(expiresOn),
    updatedAt: serverTimestamp(),
  });
}

export function setShareActive(shareId, active) {
  return updateDoc(doc(db, 'shares', shareId), { active, updatedAt: serverTimestamp() });
}

export function deleteShare(shareId) {
  return deleteDoc(doc(db, 'shares', shareId));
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
 * Remove o certificado dos compartilhamentos. Links individuais e coleções
 * que ficariam vazias são excluídos.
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
