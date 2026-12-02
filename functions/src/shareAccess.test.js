import { describe, it, expect } from 'vitest';
import access from './shareAccess.js';

const { evaluateShareAccess, isPathOwnedBy, contentDisposition, isValidId } = access;

const baseShare = {
  active: true,
  expiresAt: null,
  certificateIds: ['c1', 'c2'],
  allowDownload: false,
};

describe('evaluateShareAccess', () => {
  it('libera documento de compartilhamento ativo', () => {
    expect(evaluateShareAccess(baseShare, 'c1')).toEqual({ ok: true });
  });

  it('bloqueia compartilhamento inexistente', () => {
    expect(evaluateShareAccess(null, 'c1').status).toBe(404);
  });

  it('bloqueia link desativado', () => {
    expect(evaluateShareAccess({ ...baseShare, active: false }, 'c1').status).toBe(410);
  });

  it('bloqueia link expirado', () => {
    const share = { ...baseShare, expiresAt: new Date(Date.now() - 1000) };
    expect(evaluateShareAccess(share, 'c1').status).toBe(410);
  });

  it('aceita link com expiração futura (Timestamp)', () => {
    const share = { ...baseShare, expiresAt: { toMillis: () => Date.now() + 60_000 } };
    expect(evaluateShareAccess(share, 'c1').ok).toBe(true);
  });

  it('bloqueia certificado fora do compartilhamento', () => {
    expect(evaluateShareAccess(baseShare, 'outro').status).toBe(404);
  });

  it('bloqueia download quando não permitido', () => {
    expect(evaluateShareAccess(baseShare, 'c1', { download: true }).status).toBe(403);
    expect(evaluateShareAccess({ ...baseShare, allowDownload: true }, 'c1', { download: true }).ok).toBe(true);
  });
});

describe('isPathOwnedBy', () => {
  it('aceita caminho do dono', () => {
    expect(isPathOwnedBy('users/u1/certificates/c1/file.pdf', 'u1', 'c1')).toBe(true);
  });
  it('rejeita caminho de outro usuário ou certificado', () => {
    expect(isPathOwnedBy('users/u2/certificates/c1/file.pdf', 'u1', 'c1')).toBe(false);
    expect(isPathOwnedBy('users/u1/certificates/c2/file.pdf', 'u1', 'c1')).toBe(false);
    expect(isPathOwnedBy('users/u1/certificates/c1/../x/file.pdf', 'u1', 'c1')).toBe(false);
    expect(isPathOwnedBy(undefined, 'u1', 'c1')).toBe(false);
  });
});

describe('contentDisposition / isValidId', () => {
  it('gera cabeçalho seguro', () => {
    const header = contentDisposition('Diploma "final"\r\n.pdf', true);
    expect(header.startsWith('attachment;')).toBe(true);
    expect(header).not.toMatch(/[\r\n]/);
    expect(contentDisposition('Certificação.pdf', false)).toContain("filename*=UTF-8''Certifica%C3%A7%C3%A3o.pdf");
  });
  it('valida ids', () => {
    expect(isValidId('abcDEF123')).toBe(true);
    expect(isValidId('../etc')).toBe(false);
    expect(isValidId('')).toBe(false);
    expect(isValidId(undefined)).toBe(false);
  });
});
