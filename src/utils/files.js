import { ACCEPTED_FILE_TYPES, MAX_FILE_SIZE } from './constants';

const EXTENSION_TO_MIME = Object.fromEntries(
  Object.entries(ACCEPTED_FILE_TYPES).flatMap(([mime, exts]) => exts.map((ext) => [ext, mime])),
);

export function getExtension(fileName = '') {
  const index = fileName.lastIndexOf('.');
  return index >= 0 ? fileName.slice(index).toLowerCase() : '';
}

/** Determina o tipo MIME confiando primeiro na extensão permitida. */
export function resolveContentType(file) {
  const byExtension = EXTENSION_TO_MIME[getExtension(file?.name)];
  if (file?.type && ACCEPTED_FILE_TYPES[file.type]) {
    return byExtension === file.type || !byExtension ? file.type : byExtension;
  }
  return byExtension || null;
}

/** Retorna uma mensagem de erro ou null se o arquivo for válido. */
export function validateFile(file) {
  if (!file) return 'Selecione um arquivo.';
  const contentType = resolveContentType(file);
  if (!contentType) return 'Formato não suportado. Envie PDF, PNG ou JPG.';
  if (file.size <= 0) return 'O arquivo está vazio.';
  if (file.size > MAX_FILE_SIZE) return 'O arquivo excede o limite de 10 MB.';
  return null;
}

/** Nome seguro para o objeto no Storage (o nome original fica nos metadados). */
export function buildStorageFileName(originalName, timestamp = Date.now()) {
  const ext = getExtension(originalName) || '';
  const base = originalName
    .slice(0, originalName.length - ext.length)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'documento';
  return `${timestamp}-${base}${ext}`;
}

export function isPdf(contentType) {
  return contentType === 'application/pdf';
}

export function isImage(contentType) {
  return contentType === 'image/png' || contentType === 'image/jpeg';
}

/** Salva um Blob no dispositivo do usuário. */
export function saveBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName || 'documento';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
