import { describe, it, expect } from 'vitest';
import { filterCertificates } from './filterCertificates';

const certs = [
  { id: '1', title: 'Inglês Avançado', issuer: 'Escola A', issueDate: '2022-05-01', categoryId: 'idiomas', tags: [] },
  { id: '2', title: 'React', issuer: 'Plataforma B', issueDate: '2024-02-01', categoryId: 'tech', tags: ['frontend'] },
  { id: '3', title: 'Bacharelado', issuer: 'Universidade C', issueDate: '2020-12-15', categoryId: null, tags: [] },
];

describe('filterCertificates', () => {
  it('ordena por emissão mais recente por padrão', () => {
    expect(filterCertificates(certs).map((c) => c.id)).toEqual(['2', '1', '3']);
  });
  it('busca sem acentos e por tag', () => {
    expect(filterCertificates(certs, { search: 'ingles' }).map((c) => c.id)).toEqual(['1']);
    expect(filterCertificates(certs, { search: 'FRONT' }).map((c) => c.id)).toEqual(['2']);
  });
  it('filtra por categoria e sem categoria', () => {
    expect(filterCertificates(certs, { category: 'tech' }).map((c) => c.id)).toEqual(['2']);
    expect(filterCertificates(certs, { category: 'none' }).map((c) => c.id)).toEqual(['3']);
  });
  it('ordena por título', () => {
    expect(filterCertificates(certs, { sort: 'title' }).map((c) => c.id)).toEqual(['3', '1', '2']);
  });
});
