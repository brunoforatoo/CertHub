import { describe, it, expect } from 'vitest';
import { validateFile, resolveContentType, buildStorageFileName, getExtension } from './files';

const fakeFile = (name, type, size = 1000) => ({ name, type, size });

describe('validateFile', () => {
  it('aceita PDF, PNG e JPG', () => {
    expect(validateFile(fakeFile('a.pdf', 'application/pdf'))).toBeNull();
    expect(validateFile(fakeFile('a.png', 'image/png'))).toBeNull();
    expect(validateFile(fakeFile('a.JPG', 'image/jpeg'))).toBeNull();
    expect(validateFile(fakeFile('a.jpeg', ''))).toBeNull();
  });

  it('rejeita outros formatos', () => {
    expect(validateFile(fakeFile('a.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'))).toMatch(/Formato/);
    expect(validateFile(fakeFile('a.gif', 'image/gif'))).toMatch(/Formato/);
    expect(validateFile(fakeFile('a.svg', 'image/svg+xml'))).toMatch(/Formato/);
  });

  it('rejeita arquivos vazios ou maiores que 10 MB', () => {
    expect(validateFile(fakeFile('a.pdf', 'application/pdf', 0))).toMatch(/vazio/);
    expect(validateFile(fakeFile('a.pdf', 'application/pdf', 10 * 1024 * 1024 + 1))).toMatch(/10 MB/);
  });

  it('exige arquivo', () => {
    expect(validateFile(null)).toMatch(/Selecione/);
  });
});

describe('resolveContentType', () => {
  it('prioriza a extensão quando o tipo informado diverge', () => {
    expect(resolveContentType(fakeFile('foto.png', 'image/jpeg'))).toBe('image/png');
    expect(resolveContentType(fakeFile('doc.pdf', ''))).toBe('application/pdf');
  });
});

describe('buildStorageFileName', () => {
  it('gera nome seguro mantendo a extensão', () => {
    expect(buildStorageFileName('Certificação Avançada (2024).pdf', 123)).toBe('123-Certificacao-Avancada-2024.pdf');
    expect(buildStorageFileName('../../etc/passwd.png', 1)).toBe('1-etc-passwd.png');
    expect(buildStorageFileName('.pdf', 1)).toBe('1-documento.pdf');
  });
  it('extrai extensão em minúsculas', () => {
    expect(getExtension('A.PDF')).toBe('.pdf');
    expect(getExtension('semextensao')).toBe('');
  });
});
