import { describe, it, expect } from 'vitest';
import { validateCertificateForm, toCertificateData, parseTags, validatePassword, validateEmail } from './validation';

const valid = {
  title: 'Curso de React',
  issuer: 'Escola X',
  issueDate: '2024-01-10',
  expirationDate: '',
  hours: '',
  credentialId: '',
  credentialUrl: '',
  description: '',
  categoryId: '',
  tags: '',
};

describe('validateCertificateForm', () => {
  it('aceita dados válidos', () => {
    expect(validateCertificateForm(valid)).toEqual({});
  });

  it('exige campos obrigatórios', () => {
    const errors = validateCertificateForm({ ...valid, title: ' ', issuer: '', issueDate: '' });
    expect(Object.keys(errors).sort()).toEqual(['issueDate', 'issuer', 'title']);
  });

  it('valida validade posterior à emissão', () => {
    expect(validateCertificateForm({ ...valid, expirationDate: '2023-01-01' }).expirationDate).toBeDefined();
    expect(validateCertificateForm({ ...valid, expirationDate: '2026-01-01' }).expirationDate).toBeUndefined();
  });

  it('valida URL e carga horária', () => {
    expect(validateCertificateForm({ ...valid, credentialUrl: 'javascript:alert(1)' }).credentialUrl).toBeDefined();
    expect(validateCertificateForm({ ...valid, credentialUrl: 'https://verify.example.com/abc' }).credentialUrl).toBeUndefined();
    expect(validateCertificateForm({ ...valid, hours: '-1' }).hours).toBeDefined();
  });
});

describe('toCertificateData', () => {
  it('normaliza campos opcionais para null', () => {
    const data = toCertificateData({ ...valid, hours: '20', tags: 'react, React, frontend,, ' });
    expect(data).toMatchObject({
      title: 'Curso de React',
      expirationDate: null,
      hours: 20,
      credentialUrl: null,
      categoryId: null,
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
