import { collection, doc, onSnapshot, setDoc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { uploadFile, deleteFile, addChunkDeletes } from './fileStore';
import { syncCertificateInShares, removeCertificateFromShares } from './shares';
import { UserFacingError } from '../utils/errors';

const certificatesRef = (uid) => collection(db, 'users', uid, 'certificates');

export function subscribeCertificates(uid, onData, onError) {
  return onSnapshot(
    certificatesRef(uid),
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const created = (c) => c.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
      items.sort((a, b) => created(b) - created(a));
      onData(items);
    },
    onError,
  );
}

/**
 * Cria o certificado: envia o arquivo e grava os metadados.
 * Se a gravação falhar, o arquivo enviado é removido.
 */
export async function createCertificate(uid, data, file, { onProgress, signal } = {}) {
  const certId = doc(certificatesRef(uid)).id;
  const fileInfo = await uploadFile(uid, certId, file, { onProgress, signal });

  try {
    await setDoc(doc(db, 'users', uid, 'certificates', certId), {
      ...data,
      file: fileInfo,
      publicUntil: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    await deleteFile(uid, certId, fileInfo).catch(() => {});
    throw error;
  }
  return certId;
}

/**
 * Atualiza o certificado. Se houver novo arquivo, ele substitui o anterior,
 * que só é apagado depois que os metadados forem salvos.
 */
export async function updateCertificate(uid, current, data, newFile, { onProgress, signal } = {}) {
  const fileInfo = newFile ? await uploadFile(uid, current.id, newFile, { onProgress, signal }) : current.file;

  try {
    await setDoc(doc(db, 'users', uid, 'certificates', current.id), {
      ...data,
      file: fileInfo,
      // Mantém o acesso público dos links já existentes.
      publicUntil: current.publicUntil ?? null,
      createdAt: current.createdAt,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (newFile) await deleteFile(uid, current.id, fileInfo).catch(() => {});
    throw error;
  }

  // Os links compartilhados são atualizados ANTES de apagar o arquivo antigo:
  // se essa etapa falhar, os links continuam abrindo o arquivo anterior em vez
  // de apontar para um arquivo que não existe mais.
  try {
    await syncCertificateInShares(uid, { id: current.id, ...data, file: fileInfo });
  } catch {
    throw new UserFacingError(
      'O certificado foi salvo, mas os links compartilhados não foram atualizados. Salve novamente para tentar outra vez.',
    );
  }

  if (newFile && current.file?.id !== fileInfo.id) {
    await deleteFile(uid, current.id, current.file).catch(() => {});
  }
}

/** Exclui certificado, arquivo e referências em compartilhamentos. */
export async function deleteCertificate(uid, cert) {
  await removeCertificateFromShares(uid, cert.id);
  const batch = writeBatch(db);
  addChunkDeletes(batch, uid, cert.id, cert.file);
  batch.delete(doc(db, 'users', uid, 'certificates', cert.id));
  await batch.commit();
}
