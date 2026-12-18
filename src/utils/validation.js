import { LIMITS } from './constants';
import { parseISODate, parseHours } from './format';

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

/**
 * Valida os campos do formulário de certificado.
 * Retorna um objeto { campo: mensagem } (vazio se válido).
 */
export function validateCertificateForm(values) {
  const errors = {};
  const title = values.title?.trim() ?? '';

  if (!title) errors.title = 'Informe o título.';
  else if (title.length > LIMITS.title) errors.title = `Máximo de ${LIMITS.title} caracteres.`;

  if (values.startDate && !parseISODate(values.startDate)) errors.startDate = 'Data inválida.';
  if (values.endDate && !parseISODate(values.endDate)) errors.endDate = 'Data inválida.';
  if (!errors.startDate && !errors.endDate && values.startDate && values.endDate && values.endDate < values.startDate) {
    errors.endDate = 'O término deve ser igual ou posterior ao início.';
  }

  const hours = parseHours(values.hours);
  if (hours != null && (!Number.isFinite(hours) || hours < 0 || hours > 100000)) {
    errors.hours = 'Use horas (40) ou horas e minutos (07:30).';
  }

  if ((values.description?.length ?? 0) > LIMITS.description) {
    errors.description = `Máximo de ${LIMITS.description} caracteres.`;
  }
  return errors;
}

/** Converte os valores do formulário no formato salvo no Firestore. */
export function toCertificateData(values) {
  const description = values.description?.trim();
  return {
    title: values.title.trim(),
    startDate: values.startDate || null,
    endDate: values.endDate || null,
    // Guardado em horas decimais, arredondado ao minuto (07:30 → 7.5).
    hours: (() => {
      const hours = parseHours(values.hours);
      return hours == null ? null : Math.round(hours * 60) / 60;
    })(),
    description: description || null,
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
