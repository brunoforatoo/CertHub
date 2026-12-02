import { collection, doc, onSnapshot, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { uploadCertificateFile, deleteFile } from './storage';
import { syncCertificateInShares, removeCertificateFromShares } from './shares';

const certificatesRef = (uid) => collection(db, 'users', uid, 'certificates');

export function subscribeCertificates(uid, onData, onError) {
  return onSnapshot(
    certificatesRef(uid),
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      items.sort((a, b) => (b.issueDate || '').localeCompare(a.issueDate || ''));
      onData(items);
    },
    onError,
  );
}

/** Gera um ID novo para que o arquivo seja enviado antes do documento. */
export function newCertificateId(uid) {
  return doc(certificatesRef(uid)).id;
}

/**
 * Cria o certificado: envia o arquivo e grava os metadados.
 * Se a gravação falhar, o arquivo enviado é removido.
 */
export async function createCertificate(uid, data, file, { onProgress, onCancelReady } = {}) {
  const certId = newCertificateId(uid);
  const upload = uploadCertificateFile(uid, certId, file, onProgress);
  onCancelReady?.(upload.cancel);
  const fileInfo = await upload.promise;

  try {
    await setDoc(doc(db, 'users', uid, 'certificates', certId), {
      ...data,
      file: fileInfo,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    await deleteFile(fileInfo.path).catch(() => {});
    throw error;
  }
  return certId;
}

/**
 * Atualiza o certificado. Se houver novo arquivo, ele substitui o anterior,
 * que só é apagado depois que os metadados forem salvos.
 */
export async function updateCertificate(uid, current, data, newFile, { onProgress, onCancelReady } = {}) {
  let fileInfo = current.file;
  if (newFile) {
    const upload = uploadCertificateFile(uid, current.id, newFile, onProgress);
    onCancelReady?.(upload.cancel);
    fileInfo = await upload.promise;
  }

  const updated = { ...data, file: fileInfo, createdAt: current.createdAt, updatedAt: serverTimestamp() };
  try {
    await setDoc(doc(db, 'users', uid, 'certificates', current.id), updated);
  } catch (error) {
    if (newFile) await deleteFile(fileInfo.path).catch(() => {});
    throw error;
  }

  if (newFile && current.file?.path && current.file.path !== fileInfo.path) {
    await deleteFile(current.file.path).catch(() => {});
  }
  await syncCertificateInShares(uid, { id: current.id, ...data, file: fileInfo });
}

/** Exclui certificado, arquivo e referências em compartilhamentos. */
export async function deleteCertificate(uid, cert) {
  await removeCertificateFromShares(uid, cert.id);
  await deleteDoc(doc(db, 'users', uid, 'certificates', cert.id));
  if (cert.file?.path) await deleteFile(cert.file.path).catch(() => {});
}
