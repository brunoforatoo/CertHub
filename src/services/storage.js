import { ref, uploadBytesResumable, getBlob, deleteObject } from 'firebase/storage';
import { storage } from '../firebase/config';
import { buildStorageFileName, resolveContentType } from '../utils/files';

export function certificateFolder(uid, certId) {
  return `users/${uid}/certificates/${certId}`;
}

/**
 * Envia o arquivo para a pasta privada do certificado.
 * Retorna { promise, cancel } para permitir cancelamento.
 */
export function uploadCertificateFile(uid, certId, file, onProgress) {
  const contentType = resolveContentType(file);
  const path = `${certificateFolder(uid, certId)}/${buildStorageFileName(file.name)}`;
  const task = uploadBytesResumable(ref(storage, path), file, {
    contentType,
    customMetadata: { originalName: file.name.slice(0, 255) },
  });

  const promise = new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (snap) => onProgress?.(snap.totalBytes ? snap.bytesTransferred / snap.totalBytes : 0),
      reject,
      () => resolve({ path, name: file.name.slice(0, 255), contentType, size: file.size }),
    );
  });

  return { promise, cancel: () => task.cancel() };
}

/** Baixa o arquivo respeitando as regras do Storage (sem gerar link público). */
export function fetchPrivateFile(path) {
  return getBlob(ref(storage, path));
}

export async function deleteFile(path) {
  try {
    await deleteObject(ref(storage, path));
  } catch (error) {
    if (error.code !== 'storage/object-not-found') throw error;
  }
}
