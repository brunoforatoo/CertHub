'use strict';

const ALLOWED_CONTENT_TYPES = ['application/pdf', 'image/png', 'image/jpeg'];
const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

function isValidId(value) {
  return typeof value === 'string' && ID_PATTERN.test(value);
}

function toMillis(value) {
  if (value == null) return null;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (value instanceof Date) return value.getTime();
  return Number(value);
}

/**
 * Decide se um arquivo pode ser entregue para um link de compartilhamento.
 * Retorna { ok: true } ou { ok: false, status, message }.
 */
function evaluateShareAccess(share, certId, { download = false, now = Date.now() } = {}) {
  if (!share) return { ok: false, status: 404, message: 'Compartilhamento não encontrado.' };
  if (share.active !== true) return { ok: false, status: 410, message: 'Este link foi desativado.' };

  const expiresAt = toMillis(share.expiresAt);
  if (expiresAt != null && expiresAt <= now) {
    return { ok: false, status: 410, message: 'Este link expirou.' };
  }
  if (!Array.isArray(share.certificateIds) || !share.certificateIds.includes(certId)) {
    return { ok: false, status: 404, message: 'Documento não faz parte deste compartilhamento.' };
  }
  if (download && share.allowDownload !== true) {
    return { ok: false, status: 403, message: 'O download não está habilitado para este link.' };
  }
  return { ok: true };
}

/** Garante que o caminho do arquivo pertence ao dono e ao certificado. */
function isPathOwnedBy(path, ownerId, certId) {
  if (typeof path !== 'string') return false;
  const prefix = `users/${ownerId}/certificates/${certId}/`;
  return path.startsWith(prefix) && !path.slice(prefix.length).includes('/') && !path.includes('..');
}

/** Cabeçalho Content-Disposition seguro (RFC 6266 / 5987). */
function contentDisposition(fileName, download) {
  const type = download ? 'attachment' : 'inline';
  const safe = String(fileName || 'documento').replace(/[\r\n"\\]/g, '_');
  const ascii = safe.replace(/[^\x20-\x7E]/g, '_');
  return `${type}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(safe)}`;
}

module.exports = {
  ALLOWED_CONTENT_TYPES,
  isValidId,
  evaluateShareAccess,
  isPathOwnedBy,
  contentDisposition,
};
