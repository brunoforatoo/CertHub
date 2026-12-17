import { describe, it, expect } from 'vitest';
import {
  visibleItems, filterOptions, initials, itemYear, viewCount, totalViews, withView, formatViews, claimView,
} from './publicShare';

const items = [
  { id: 'a', title: 'Ciência de Dados', startDate: '2026-12-03', endDate: '2026-12-04', tags: ['dados'] },
  { id: 'b', title: 'Humano Anti-Algoritmo', endDate: '2026-03-18', tags: ['IA', 'ética'] },
  { id: 'c', title: 'Python Básico', startDate: '2026-11-24', endDate: '2026-11-30', tags: ['python'] },
  { id: 'd', title: 'Congresso de Educação', description: 'Tecnologia na educação' },
];

const ids = (list) => list.map((i) => i.id);

describe('visibleItems', () => {
  it('"Todos" mantém a ordem do link', () => {
    expect(ids(visibleItems(items))).toEqual(['a', 'b', 'c', 'd']);
  });

  it('"Recentes" ordena pela data do curso, sem data no fim', () => {
    expect(ids(visibleItems(items, { tab: 'recent' }))).toEqual(['a', 'c', 'b', 'd']);
  });

  it('"Mais Acessados" ordena pelos acessos; empate segue a ordem do link', () => {
    expect(ids(visibleItems(items, { tab: 'popular', views: { c: 5, b: 2, d: 2 } }))).toEqual(['c', 'b', 'd', 'a']);
  });

  it('busca no título, na descrição e nas tags, sem acentos', () => {
    expect(ids(visibleItems(items, { search: 'ciencia' }))).toEqual(['a']);
    expect(ids(visibleItems(items, { search: 'EDUCACAO' }))).toEqual(['d']);
    expect(ids(visibleItems(items, { search: 'etica' }))).toEqual(['b']);
  });

  it('filtra por ano e por tag (sem diferenciar maiúsculas)', () => {
    expect(ids(visibleItems(items, { year: '2026' }))).toEqual(['a', 'b', 'c']);
    expect(ids(visibleItems(items, { tag: 'ia' }))).toEqual(['b']);
  });
});

describe('filterOptions', () => {
  it('lista anos só quando há mais de um, e as tags sem repetir', () => {
    expect(filterOptions(items)).toEqual({ years: [], tags: ['dados', 'ética', 'IA', 'python'] });
    const more = [...items, { id: 'e', title: 'X', endDate: '2024-05-01', tags: ['Python'] }];
    expect(filterOptions(more).years).toEqual(['2026', '2024']);
    expect(filterOptions(more).tags).toHaveLength(4);
  });
});

describe('acessos', () => {
  const share = { certificateIds: ['a', 'b'], views: { a: 3, b: 1, removido: 9 } };

  it('conta só os certificados que ainda estão no link', () => {
    expect(viewCount(share, 'a')).toBe(3);
    expect(viewCount(share, 'x')).toBe(0);
    expect(totalViews(share)).toBe(4);
    expect(totalViews({ certificateIds: ['a'] })).toBe(0);
  });

  it('soma um acesso localmente', () => {
    expect(withView(share, 'b').views.b).toBe(2);
    expect(withView({ certificateIds: ['a'] }, 'a').views).toEqual({ a: 1 });
  });

  it('formata no singular e no plural', () => {
    expect(formatViews(1)).toBe('1 acesso');
    expect(formatViews(1200)).toBe('1.200 acessos');
  });

  it('conta cada documento uma vez por sessão', () => {
    const store = new Map();
    const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
    expect(claimView('s1', 'a', () => storage)).toBe(true);
    expect(claimView('s1', 'a', () => storage)).toBe(false);
    expect(claimView('s1', 'b', () => storage)).toBe(true);
    // Sem armazenamento, conta mesmo assim.
    expect(claimView('s1', 'a', () => { throw new Error('bloqueado'); })).toBe(true);
  });
});

describe('outros', () => {
  it('iniciais do primeiro e do último nome', () => {
    expect(initials('Bruno Vasques Forato')).toBe('BF');
    expect(initials('ana')).toBe('A');
    expect(initials('  ')).toBe('');
  });

  it('ano do curso', () => {
    expect(itemYear({ endDate: '2025-09-23' })).toBe('2025');
    expect(itemYear({ startDate: '2024-01-10' })).toBe('2024');
    expect(itemYear({})).toBeNull();
  });
});
