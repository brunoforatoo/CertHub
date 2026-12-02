import { LIMITS } from './constants';
import { parseISODate } from './format';

export function parseTags(input = '') {
  const seen = new Set();
  return input
    .split(',')
    .map((tag) => tag.trim().slice(0, LIMITS.tagLength))
    .filter((tag) => {
      const key = tag.toLowerCase();
      if (!tag || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, LIMITS.tags);
}

export function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Valida os campos do formulário de certificado.
 * Retorna um objeto { campo: mensagem } (vazio se válido).
 */
export function validateCertificateForm(values) {
  const errors = {};
  const title = values.title?.trim() ?? '';
  const issuer = values.issuer?.trim() ?? '';

  if (!title) errors.title = 'Informe o título.';
  else if (title.length > LIMITS.title) errors.title = `Máximo de ${LIMITS.title} caracteres.`;

  if (!issuer) errors.issuer = 'Informe a instituição emissora.';
  else if (issuer.length > LIMITS.issuer) errors.issuer = `Máximo de ${LIMITS.issuer} caracteres.`;

  if (!values.issueDate) errors.issueDate = 'Informe a data de emissão.';
  else if (!parseISODate(values.issueDate)) errors.issueDate = 'Data inválida.';

  if (values.expirationDate) {
    if (!parseISODate(values.expirationDate)) errors.expirationDate = 'Data inválida.';
    else if (values.issueDate && values.expirationDate < values.issueDate) {
      errors.expirationDate = 'A validade deve ser posterior à emissão.';
    }
  }

  if (values.hours !== '' && values.hours != null) {
    const hours = Number(values.hours);
    if (!Number.isFinite(hours) || hours < 0 || hours > 100000) errors.hours = 'Carga horária inválida.';
  }

  if (values.credentialUrl?.trim()) {
    if (!isValidUrl(values.credentialUrl.trim())) errors.credentialUrl = 'Informe uma URL válida (http/https).';
    else if (values.credentialUrl.trim().length > LIMITS.credentialUrl) errors.credentialUrl = 'URL muito longa.';
  }

  if ((values.credentialId?.trim().length ?? 0) > LIMITS.credentialId) {
    errors.credentialId = `Máximo de ${LIMITS.credentialId} caracteres.`;
  }
  if ((values.description?.length ?? 0) > LIMITS.description) {
    errors.description = `Máximo de ${LIMITS.description} caracteres.`;
  }
  return errors;
}

/** Converte os valores do formulário no formato salvo no Firestore. */
export function toCertificateData(values) {
  const orNull = (v) => (v && String(v).trim() ? String(v).trim() : null);
  return {
    title: values.title.trim(),
    issuer: values.issuer.trim(),
    issueDate: values.issueDate,
    expirationDate: values.expirationDate || null,
    hours: values.hours === '' || values.hours == null ? null : Number(values.hours),
    credentialId: orNull(values.credentialId),
    credentialUrl: orNull(values.credentialUrl),
    description: orNull(values.description),
    categoryId: values.categoryId || null,
    tags: parseTags(values.tags),
  };
}

export function validateEmail(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePassword(password = '') {
  if (password.length < 8) return 'A senha deve ter pelo menos 8 caracteres.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Use letras e números na senha.';
  return null;
}
