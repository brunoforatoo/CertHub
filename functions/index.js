'use strict';

const { onRequest } = require('firebase-functions/v2/https');
const logger = require('firebase-functions/logger');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getStorage } = require('firebase-admin/storage');
const {
  ALLOWED_CONTENT_TYPES,
  isValidId,
  evaluateShareAccess,
  isPathOwnedBy,
  contentDisposition,
} = require('./src/shareAccess');

initializeApp();

function sendError(res, status, message) {
  res.status(status).set('Cache-Control', 'no-store').json({ error: message });
}

/**
 * GET /api/shared-file?share=<shareId>&cert=<certId>[&download=1]
 * Entrega o arquivo de um certificado somente se o compartilhamento
 * estiver ativo, não expirado e contiver o certificado.
 */
exports.sharedFile = onRequest({ region: 'us-central1', memory: '256MiB', maxInstances: 10 }, async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.set('Allow', 'GET, HEAD');
    return sendError(res, 405, 'Método não permitido.');
  }

  const shareId = req.query.share;
  const certId = req.query.cert;
  const download = req.query.download === '1';

  if (!isValidId(shareId) || !isValidId(certId)) {
    return sendError(res, 400, 'Parâmetros inválidos.');
  }

  try {
    const db = getFirestore();
    const shareSnap = await db.collection('shares').doc(shareId).get();
    const share = shareSnap.exists ? shareSnap.data() : null;

    const access = evaluateShareAccess(share, certId, { download });
    if (!access.ok) return sendError(res, access.status, access.message);

    const certSnap = await db.doc(`users/${share.ownerId}/certificates/${certId}`).get();
    if (!certSnap.exists) return sendError(res, 404, 'Documento não encontrado.');

    const fileInfo = certSnap.get('file') || {};
    if (!isPathOwnedBy(fileInfo.path, share.ownerId, certId)) {
      logger.warn('Caminho de arquivo inválido', { shareId, certId });
      return sendError(res, 404, 'Documento não encontrado.');
    }

    const file = getStorage().bucket().file(fileInfo.path);
    const [exists] = await file.exists();
    if (!exists) return sendError(res, 404, 'Arquivo não encontrado.');

    const [metadata] = await file.getMetadata();
    const contentType = metadata.contentType;
    if (!ALLOWED_CONTENT_TYPES.includes(contentType)) {
      return sendError(res, 415, 'Tipo de arquivo não suportado.');
    }

    res.set({
      'Content-Type': contentType,
      'Content-Length': String(metadata.size),
      'Content-Disposition': contentDisposition(fileInfo.name, download),
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    });

    if (req.method === 'HEAD') return res.status(200).end();

    file
      .createReadStream()
      .on('error', (err) => {
        logger.error('Falha ao ler arquivo', err);
        if (!res.headersSent) sendError(res, 500, 'Erro ao ler o arquivo.');
        else res.end();
      })
      .pipe(res);
  } catch (err) {
    logger.error('Erro em sharedFile', err);
    return sendError(res, 500, 'Erro interno.');
  }
});
