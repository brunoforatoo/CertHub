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

// Espaço que não quebra linha, para "7 h 30 min" não se separar.
const NBSP = '\u00a0';

/** Divide horas decimais em horas e minutos inteiros (7.5 → 7 h e 30 min). */
function splitHours(hours) {
  const totalMinutes = Math.round(Number(hours) * 60);
  return { h: Math.floor(totalMinutes / 60), m: totalMinutes % 60 };
}

/** Carga horária para exibir: "40 h" ou "7 h 30 min". */
export function formatHours(hours) {
  if (hours == null || hours === '' || !Number.isFinite(Number(hours))) return null;
  const { h, m } = splitHours(hours);
  const base = `${h.toLocaleString('pt-BR')}${NBSP}h`;
  return m ? `${base}${NBSP}${m}${NBSP}min` : base;
}

/**
 * Lê a carga horária digitada: "40", "7,5", "7.5", "07:30", "7h30", "7h" ou "7 h 30 min".
 * Retorna as horas em número decimal, null se vazio, ou NaN se inválido.
 */
export function parseHours(input) {
  if (input == null) return null;
  const text = String(input).trim().toLowerCase().replace(/\s+/g, ' ');
  if (!text) return null;
  const decimal = text.match(/^(\d+)(?:[.,](\d+))?$/);
  if (decimal) return Number(`${decimal[1]}.${decimal[2] ?? 0}`);
  const clock = text.match(/^(\d+):([0-5]\d)$/) || text.match(/^(\d+) ?h(?: ?([0-5]?\d) ?(?:min|m)?)?$/);
  if (clock) return Number(clock[1]) + Number(clock[2] ?? 0) / 60;
  return Number.NaN;
}

/** Converte horas decimais para o campo do formulário: 40 → "40", 7.5 → "7:30". */
export function hoursToInput(hours) {
  if (hours == null || hours === '' || !Number.isFinite(Number(hours))) return '';
  const { h, m } = splitHours(hours);
  return m ? `${h}:${String(m).padStart(2, '0')}` : String(h);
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
