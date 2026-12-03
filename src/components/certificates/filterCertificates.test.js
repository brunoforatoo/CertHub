import { describe, it, expect } from 'vitest';
import { filterCertificates } from './filterCertificates';

const ts = (ms) => ({ toMillis: () => ms });
const certs = [
  { id: '1', title: 'Inglês Avançado', categoryId: 'idiomas', tags: [], createdAt: ts(200) },
  { id: '2', title: 'React', categoryId: 'tech', tags: ['frontend'], description: 'Hooks e rotas', createdAt: ts(300) },
  { id: '3', title: 'Bacharelado', categoryId: null, tags: [], createdAt: ts(100) },
];

describe('filterCertificates', () => {
  it('ordena pelos cadastrados mais recentemente por padrão', () => {
    expect(filterCertificates(certs).map((c) => c.id)).toEqual(['2', '1', '3']);
    expect(filterCertificates(certs, { sort: 'oldest' }).map((c) => c.id)).toEqual(['3', '1', '2']);
  });
  it('busca sem acentos, por tag e por descrição', () => {
    expect(filterCertificates(certs, { search: 'ingles' }).map((c) => c.id)).toEqual(['1']);
    expect(filterCertificates(certs, { search: 'FRONT' }).map((c) => c.id)).toEqual(['2']);
    expect(filterCertificates(certs, { search: 'hooks' }).map((c) => c.id)).toEqual(['2']);
  });
  it('filtra por categoria e sem categoria', () => {
    expect(filterCertificates(certs, { category: 'tech' }).map((c) => c.id)).toEqual(['2']);
    expect(filterCertificates(certs, { category: 'none' }).map((c) => c.id)).toEqual(['3']);
  });
  it('ordena por término mais recente, sem término no fim', () => {
    const withEnd = [
      { ...certs[0], endDate: '2023-01-10' },
      { ...certs[1] },
      { ...certs[2], endDate: '2024-05-01' },
    ];
    expect(filterCertificates(withEnd, { sort: 'completed' }).map((c) => c.id)).toEqual(['3', '1', '2']);
  });

  it('ordena por título', () => {
    expect(filterCertificates(certs, { sort: 'title' }).map((c) => c.id)).toEqual(['3', '1', '2']);
  });
});
