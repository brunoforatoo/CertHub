/**
 * Regras de acesso público aos arquivos (funções puras, testáveis).
 *
 * Cada certificado guarda `publicUntil`: até quando seus arquivos podem ser
 * lidos por visitantes. As regras do Firestore só liberam os pedaços do arquivo
 * enquanto `publicUntil` estiver no futuro. O valor é recalculado sempre que um
 * compartilhamento é criado, editado, ativado, desativado ou excluído.
 */

/** Usado quando existe um link ativo sem data de expiração. */
export const NO_EXPIRATION_MS = Date.UTC(9999, 0, 1);

function toMillis(value) {
  if (value == null) return null;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (value instanceof Date) return value.getTime();
  return Number(value);
}

/**
 * Maior prazo entre os compartilhamentos ATIVOS que contêm o certificado.
 * Retorna milissegundos ou null (nenhum link ativo → arquivo privado).
 */
export function computePublicUntil(certId, shares) {
  let result = null;
  for (const share of shares) {
    if (!share.active || !share.certificateIds?.includes(certId)) continue;
    const expiresAt = toMillis(share.expiresAt);
    const until = expiresAt == null ? NO_EXPIRATION_MS : expiresAt;
    if (result == null || until > result) result = until;
  }
  return result;
}

/** Quantos pedaços um arquivo de `size` bytes ocupa. */
export function countChunks(size, chunkSize) {
  return Math.max(1, Math.ceil(size / chunkSize));
}

/** ID do documento de um pedaço: `<fileId>-000`. */
export function chunkId(fileId, index) {
  return `${fileId}-${String(index).padStart(3, '0')}`;
}
