const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
const dateTimeFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

/** Converte 'AAAA-MM-DD' em Date local (sem deslocamento de fuso). */
export function parseISODate(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d ? date : null;
}

export function formatDate(value) {
  const date = typeof value === 'string' ? parseISODate(value) : toDate(value);
  return date ? dateFormatter.format(date) : '—';
}

export function formatDateTime(value) {
  const date = toDate(value);
  return date ? dateTimeFormatter.format(date) : '—';
}

export function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value.toDate === 'function') return value.toDate();
  if (typeof value === 'number') return new Date(value);
  if (typeof value === 'string') return parseISODate(value);
  return null;
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exp;
  return `${value.toLocaleString('pt-BR', { maximumFractionDigits: exp === 0 ? 0 : 1 })} ${units[exp]}`;
}

export function formatHours(hours) {
  if (hours == null || hours === '') return null;
  return `${Number(hours).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}\u00a0h`; // espaço que não quebra linha
}

export function fileTypeLabel(contentType) {
  if (contentType === 'application/pdf') return 'PDF';
  if (contentType === 'image/png') return 'PNG';
  if (contentType === 'image/jpeg') return 'JPG';
  return 'Arquivo';
}

/** Data de hoje em 'AAAA-MM-DD' no fuso local. */
export function todayISO(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function isExpired(isoDate, now = new Date()) {
  const date = parseISODate(isoDate);
  return Boolean(date) && isoDate < todayISO(now);
}

export function normalizeText(text = '') {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

const shortDateFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

/**
 * Período do curso: "10 de mar. de 2024 – 20 de jun. de 2024", "Desde ..." ou "Concluído em ...".
 * Com `short`, usa 10/03/2024 (para cartões e listas).
 */
export function formatPeriod(startDate, endDate, { short = false } = {}) {
  const fmt = (iso) => {
    if (!short) return formatDate(iso);
    const date = parseISODate(iso);
    return date ? shortDateFormatter.format(date) : '—';
  };
  if (startDate && endDate) return `${fmt(startDate)} – ${fmt(endDate)}`;
  if (startDate) return `Desde ${fmt(startDate)}`;
  if (endDate) return `Concluído em ${fmt(endDate)}`;
  return null;
}
