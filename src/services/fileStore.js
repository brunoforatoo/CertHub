import { doc, getDoc, setDoc, writeBatch, Bytes } from 'firebase/firestore';
import { db } from '../firebase/config';
import { CHUNK_SIZE } from '../utils/constants';
import { resolveContentType } from '../utils/files';
import { chunkId, countChunks } from '../utils/shareAccess';
import { UserFacingError } from '../utils/errors';

/**
 * Armazenamento de arquivos no Firestore (compatível com o plano gratuito Spark).
 * Cada arquivo é dividido em pedaços em
 *   users/{uid}/certificates/{certId}/chunks/{fileId}-{000..}
 * As regras liberam a leitura somente para o dono ou, para visitantes,
 * enquanto houver um compartilhamento ativo e não expirado do certificado.
 */

export class UploadCanceledError extends Error {
  constructor() {
    super('Envio cancelado.');
    this.code = 'upload-canceled';
    this.isUserFacing = true;
  }
}

const chunkRef = (uid, certId, fileId, index) =>
  doc(db, 'users', uid, 'certificates', certId, 'chunks', chunkId(fileId, index));

function newFileId() {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(values, (v) => alphabet[v % alphabet.length]).join('');
}

async function deleteChunks(uid, certId, fileId, count) {
  if (!count) return;
  const batch = writeBatch(db);
  for (let i = 0; i < count; i += 1) batch.delete(chunkRef(uid, certId, fileId, i));
  await batch.commit();
}

/**
 * Envia o arquivo em pedaços. Aceita `signal` (AbortController) para cancelar.
 * Em caso de erro ou cancelamento, os pedaços já enviados são apagados.
 */
export async function uploadFile(uid, certId, file, { onProgress, signal } = {}) {
  const fileId = newFileId();
  const total = countChunks(file.size, CHUNK_SIZE);
  let written = 0;

  try {
    for (let i = 0; i < total; i += 1) {
      if (signal?.aborted) throw new UploadCanceledError();
      const slice = file.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
      const bytes = new Uint8Array(await slice.arrayBuffer());
      await setDoc(chunkRef(uid, certId, fileId, i), { data: Bytes.fromUint8Array(bytes) });
      written += 1;
      onProgress?.(written / total);
    }
  } catch (error) {
    await deleteChunks(uid, certId, fileId, written).catch(() => {});
    throw error;
  }

  return {
    id: fileId,
    name: file.name.slice(0, 255),
    contentType: resolveContentType(file),
    size: file.size,
    chunks: total,
  };
}

/**
 * Lê o arquivo e devolve um Blob.
 * `file` precisa de { id, chunks, contentType }.
 */
export async function readFile(ownerId, certId, file) {
  let snaps;
  try {
    snaps = await Promise.all(
      Array.from({ length: file.chunks }, (_, i) => getDoc(chunkRef(ownerId, certId, file.id, i))),
    );
  } catch (error) {
    if (error.code === 'permission-denied') {
      throw new UserFacingError('Este documento não está mais disponível.');
    }
    throw error;
  }
  if (snaps.some((snap) => !snap.exists())) throw new UserFacingError('Arquivo não encontrado.');
  const parts = snaps.map((snap) => snap.get('data').toUint8Array());
  return new Blob(parts, { type: file.contentType });
}

/** Operações de exclusão dos pedaços, para incluir em um lote (writeBatch). */
export function addChunkDeletes(batch, uid, certId, file) {
  if (!file?.id || !file.chunks) return;
  for (let i = 0; i < file.chunks; i += 1) batch.delete(chunkRef(uid, certId, file.id, i));
}

export function deleteFile(uid, certId, file) {
  return deleteChunks(uid, certId, file.id, file.chunks);
}
