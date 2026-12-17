import { describe, it, expect } from 'vitest';
import { topicOf } from './topics';

describe('topicOf', () => {
  it.each([
    ['Ciência de Dados - Análise de Dados', 'data'],
    ['Humano Anti-Algoritmo', 'ai'],
    ['Linguagem de Programação Python - Básico', 'code'],
    ['6º Congresso Internacional de Tecnologia na Educação', 'education'],
    ['JavaScript para web: Crie Páginas Dinâmicas', 'code'],
    ['Bacharelado em Sistemas de Informação', 'education'],
    ['Inglês Intermediário (B1)', 'languages'],
    ['Gestão Ágil com Scrum', 'management'],
    ['Primeiros Socorros', 'health'],
    ['Excel Avançado', 'data'],
    ['Seminário de Inovação', 'events'],
    ['Curso de Oratória', 'default'],
  ])('%s → %s', (title, topic) => {
    expect(topicOf({ title })).toBe(topic);
  });

  it('considera as tags quando o título não diz o tema', () => {
    expect(topicOf({ title: 'Certificado de conclusão', tags: ['react'] })).toBe('code');
  });
});
