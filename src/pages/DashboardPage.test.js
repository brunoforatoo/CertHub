import { describe, it, expect, vi } from 'vitest';

vi.mock('../firebase/config', () => ({ db: {}, auth: {}, storage: {}, sharedFileEndpoint: '/api/shared-file' }));
const { computeStats } = await import('./DashboardPage');

const ts = (ms) => ({ toMillis: () => ms });

describe('computeStats', () => {
  it('calcula totais, validade e distribuição por categoria', () => {
    const now = new Date(2025, 0, 15);
    const certs = [
      { id: 'a', hours: 40, categoryId: 'x', expirationDate: '2025-02-01' },
      { id: 'b', hours: 10.5, categoryId: null, expirationDate: '2024-12-31' },
      { id: 'c', hours: null, categoryId: 'apagada' },
    ];
    const cats = [{ id: 'x', name: 'X', color: '#000000' }];
    const shares = [
      { active: true, expiresAt: null },
      { active: false, expiresAt: null },
      { active: true, expiresAt: ts(Date.now() - 1000) },
    ];
    const stats = computeStats(certs, cats, shares, now);
    expect(stats.totalCertificates).toBe(3);
    expect(stats.totalHours).toBe(50.5);
    expect(stats.activeShares).toBe(1);
    expect(stats.expiringSoon.map((c) => c.id)).toEqual(['a']);
    expect(stats.expired.map((c) => c.id)).toEqual(['b']);
    expect(stats.byCategory.map((c) => [c.id, c.count])).toEqual([['none', 2], ['x', 1]]);
  });
});
