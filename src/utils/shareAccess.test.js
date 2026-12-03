import { describe, it, expect } from 'vitest';
import { computePublicUntil, countChunks, chunkId, NO_EXPIRATION_MS } from './shareAccess';

const ts = (ms) => ({ toMillis: () => ms });

describe('computePublicUntil', () => {
  it('null quando não há link ativo com o certificado', () => {
    expect(computePublicUntil('c1', [])).toBeNull();
    expect(computePublicUntil('c1', [{ active: false, certificateIds: ['c1'], expiresAt: null }])).toBeNull();
    expect(computePublicUntil('c1', [{ active: true, certificateIds: ['c2'], expiresAt: null }])).toBeNull();
  });

  it('link sem expiração libera indefinidamente', () => {
    const shares = [
      { active: true, certificateIds: ['c1'], expiresAt: ts(1000) },
      { active: true, certificateIds: ['c1', 'c2'], expiresAt: null },
    ];
    expect(computePublicUntil('c1', shares)).toBe(NO_EXPIRATION_MS);
  });

  it('usa a maior expiração entre os links ativos', () => {
    const shares = [
      { active: true, certificateIds: ['c1'], expiresAt: ts(1000) },
      { active: true, certificateIds: ['c1'], expiresAt: ts(5000) },
      { active: false, certificateIds: ['c1'], expiresAt: null },
    ];
    expect(computePublicUntil('c1', shares)).toBe(5000);
  });
});

describe('pedaços', () => {
  it('conta pedaços', () => {
    expect(countChunks(1, 100)).toBe(1);
    expect(countChunks(100, 100)).toBe(1);
    expect(countChunks(101, 100)).toBe(2);
    expect(countChunks(10 * 1024 * 1024, 768 * 1024)).toBe(14);
  });
  it('gera IDs ordenáveis', () => {
    expect(chunkId('abc', 0)).toBe('abc-000');
    expect(chunkId('abc', 13)).toBe('abc-013');
  });
});
