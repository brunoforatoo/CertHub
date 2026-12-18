import { describe, it, expect } from 'vitest';
import { validateCertificateForm, toCertificateData, parseTags, validatePassword, validateEmail } from './validation';

const valid = { title: 'Curso de React', startDate: '', endDate: '', hours: '', description: '', categoryId: '', tags: '' };

describe('validateCertificateForm', () => {
  it('aceita só o título preenchido', () => {
    expect(validateCertificateForm(valid)).toEqual({});
  });

  it('exige título', () => {
    expect(validateCertificateForm({ ...valid, title: ' ' }).title).toBeDefined();
  });

  it('valida o período do curso', () => {
    expect(validateCertificateForm({ ...valid, startDate: '2024-03-10', endDate: '2024-06-20' })).toEqual({});
    expect(validateCertificateForm({ ...valid, startDate: '2024-03-10', endDate: '2024-03-10' })).toEqual({});
    expect(validateCertificateForm({ ...valid, startDate: '2024-06-20', endDate: '2024-03-10' }).endDate).toMatch(/posterior/);
    expect(validateCertificateForm({ ...valid, startDate: '2024-02-30' }).startDate).toBeDefined();
    expect(validateCertificateForm({ ...valid, endDate: '2024-06-20' })).toEqual({});
  });

  it('valida carga horária', () => {
    expect(validateCertificateForm({ ...valid, hours: '-1' }).hours).toBeDefined();
    expect(validateCertificateForm({ ...valid, hours: '40' }).hours).toBeUndefined();
    expect(validateCertificateForm({ ...valid, hours: '07:30' }).hours).toBeUndefined();
    expect(validateCertificateForm({ ...valid, hours: '7:90' }).hours).toBeDefined();
    expect(toCertificateData({ ...valid, hours: '07:30' }).hours).toBe(7.5);
    expect(toCertificateData({ ...valid, hours: '1:20' }).hours).toBeCloseTo(1 + 1 / 3);
  });
});

describe('toCertificateData', () => {
  it('salva somente os campos do formulário', () => {
    const data = toCertificateData({ ...valid, startDate: '2024-03-10', hours: '20', categoryId: 'c1', tags: 'react, React, frontend,, ' });
    expect(data).toEqual({
      title: 'Curso de React',
      startDate: '2024-03-10',
      endDate: null,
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
