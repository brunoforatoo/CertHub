import { normalizeText } from './format';

/**
 * Funções puras da página pública (link compartilhado): busca, filtros,
 * ordenação e contador de acessos.
 */

export const SHARE_TABS = {
  all: 'Todos',
  recent: 'Recentes',
  popular: 'Mais Acessados',
};

/** Ano do curso: o do término ou, se só houver início, o do início. */
export function itemYear(item) {
  const date = item.endDate || item.startDate;
  return date ? date.slice(0, 4) : null;
}

/** Acessos registrados de um certificado dentro do link. */
export function viewCount(share, certId) {
  const value = Number(share?.views?.[certId]);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/** Total de acessos do link, considerando só os certificados que ainda fazem parte dele. */
export function totalViews(share) {
  return (share?.certificateIds ?? []).reduce((sum, id) => sum + viewCount(share, id), 0);
}

/** Copia o link com um acesso a mais (atualização local depois de registrar). */
export function withView(share, certId) {
  return { ...share, views: { ...(share.views ?? {}), [certId]: viewCount(share, certId) + 1 } };
}

export function formatViews(count) {
  return `${count.toLocaleString('pt-BR')} ${count === 1 ? 'acesso' : 'acessos'}`;
}

/** Opções dos filtros: anos (mais recente primeiro) e tags presentes nos certificados. */
export function filterOptions(items) {
  const years = [...new Set(items.map(itemYear).filter(Boolean))].sort((a, b) => b.localeCompare(a));
  const tagsByKey = new Map();
  items.flatMap((item) => item.tags ?? []).forEach((tag) => {
    const key = tag.toLowerCase();
    if (!tagsByKey.has(key)) tagsByKey.set(key, tag);
  });
  const tags = [...tagsByKey.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  return {
    years: years.length > 1 ? years : [],
    tags,
  };
}

/**
 * Certificados exibidos: aplica busca e filtros e ordena conforme a aba.
 * "Todos" mantém a ordem definida no link; empates sempre seguem essa ordem.
 */
export function visibleItems(items, { search = '', tab = 'all', year = '', tag = '', views = {} } = {}) {
  const term = normalizeText(search.trim());
  const tagKey = tag.toLowerCase();
  const date = (item) => item.endDate || item.startDate || '';
  const count = (item) => {
    const value = Number(views?.[item.id]);
    return Number.isFinite(value) ? value : 0;
  };

  const sorters = {
    all: (a, b) => a.index - b.index,
    // Sem data vão para o fim.
    recent: (a, b) => date(b.item).localeCompare(date(a.item)) || a.index - b.index,
    popular: (a, b) => count(b.item) - count(a.item) || a.index - b.index,
  };

  return items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => {
      if (year && itemYear(item) !== year) return false;
      if (tagKey && !(item.tags ?? []).some((t) => t.toLowerCase() === tagKey)) return false;
      if (!term) return true;
      const haystack = normalizeText([item.title, item.description, ...(item.tags ?? [])].join(' '));
      return haystack.includes(term);
    })
    .sort(sorters[tab] ?? sorters.all)
    .map(({ item }) => item);
}

/** Iniciais do nome: primeira letra do primeiro e do último nome ("Bruno Vasques Forato" → "BF"). */
export function initials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}

/**
 * Reserva a contagem de um acesso nesta sessão do navegador: o mesmo
 * documento só é contado uma vez por aba, mesmo se a página for recarregada.
 * Retorna true quando o acesso deve ser contado.
 */
export function claimView(shareId, certId, getStorage = () => window.sessionStorage) {
  const key = `certhub:acesso:${shareId}:${certId}`;
  try {
    const storage = getStorage();
    if (storage.getItem(key)) return false;
    storage.setItem(key, '1');
  } catch {
    // Sem armazenamento disponível (modo privado, bloqueio): conta mesmo assim.
  }
  return true;
}
