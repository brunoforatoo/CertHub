import { describe, it, expect } from 'vitest';
import { parseISODate, formatFileSize, isExpired, todayISO, normalizeText, formatHours, formatPeriod, formatDate } from './format';

describe('format', () => {
  it('interpreta datas ISO sem deslocamento de fuso', () => {
    const d = parseISODate('2024-03-05');
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2024, 2, 5]);
    expect(parseISODate('2024-02-30')).toBeNull();
    expect(parseISODate('05/03/2024')).toBeNull();
  });

  it('formata tamanho de arquivo', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1536)).toBe('1,5 KB');
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5 MB');
  });

  it('detecta expiração', () => {
    const now = new Date(2025, 5, 10);
    expect(todayISO(now)).toBe('2025-06-10');
    expect(isExpired('2025-06-09', now)).toBe(true);
    expect(isExpired('2025-06-10', now)).toBe(false);
    expect(isExpired(null, now)).toBe(false);
  });

  it('normaliza texto para busca', () => {
    expect(normalizeText('Gestão ÁGIL')).toBe('gestao agil');
  });

  it('formata horas', () => {
    expect(formatHours(null)).toBeNull();
    expect(formatHours(40)).toBe('40\u00a0h');
    expect(formatHours(2.5)).toBe('2,5\u00a0h');
  });

  it('formata o período do curso', () => {
    const a = formatDate('2024-03-10');
    const b = formatDate('2024-06-20');
    expect(formatPeriod('2024-03-10', '2024-06-20')).toBe(`${a} – ${b}`);
    expect(formatPeriod('2024-03-10', null)).toBe(`Desde ${a}`);
    expect(formatPeriod(null, '2024-06-20')).toBe(`Concluído em ${b}`);
    expect(formatPeriod(null, null)).toBeNull();
    expect(formatPeriod('2024-03-10', '2024-06-20', { short: true })).toBe('10/03/2024 – 20/06/2024');
  });
});
