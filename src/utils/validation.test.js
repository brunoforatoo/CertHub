import { describe, it, expect } from 'vitest';
import { validateCertificateForm, toCertificateData, parseTags, validatePassword, validateEmail } from './validation';

const valid = { title: 'Curso de React', hours: '', description: '', categoryId: '', tags: '' };

describe('validateCertificateForm', () => {
  it('aceita só o título preenchido', () => {
    expect(validateCertificateForm(valid)).toEqual({});
  });

  it('exige título', () => {
    expect(validateCertificateForm({ ...valid, title: ' ' }).title).toBeDefined();
  });

  it('valida carga horária', () => {
    expect(validateCertificateForm({ ...valid, hours: '-1' }).hours).toBeDefined();
    expect(validateCertificateForm({ ...valid, hours: '40' }).hours).toBeUndefined();
  });
});

describe('toCertificateData', () => {
  it('salva somente os campos do formulário', () => {
    const data = toCertificateData({ ...valid, hours: '20', categoryId: 'c1', tags: 'react, React, frontend,, ' });
    expect(data).toEqual({
      title: 'Curso de React',
      hours: 20,
      description: null,
      categoryId: 'c1',
      tags: ['react', 'frontend'],
    });
  });
});

describe('parseTags', () => {
  it('limita a 20 tags', () => {
    const input = Array.from({ length: 30 }, (_, i) => `t${i}`).join(',');
    expect(parseTags(input)).toHaveLength(20);
  });
});

describe('credenciais', () => {
  it('valida senha e e-mail', () => {
    expect(validatePassword('curta1')).toBeTruthy();
    expect(validatePassword('somenteletras')).toBeTruthy();
    expect(validatePassword('senhaForte123')).toBeNull();
    expect(validateEmail('a@b.co')).toBe(true);
    expect(validateEmail('invalido')).toBe(false);
  });
});
