import { getSharedFileUrl } from './shares';
import { UserFacingError } from '../utils/errors';

/** Busca o arquivo de um compartilhamento pela Cloud Function `sharedFile`. */
export async function fetchSharedFile(shareId, certId) {
  let response;
  try {
    response = await fetch(getSharedFileUrl(shareId, certId), { credentials: 'omit', cache: 'no-store' });
  } catch {
    throw new UserFacingError('Falha de conexão ao carregar o documento.');
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new UserFacingError(body?.error || 'Não foi possível carregar o documento.');
  }
  return response.blob();
}
