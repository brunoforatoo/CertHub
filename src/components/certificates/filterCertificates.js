import { normalizeText } from '../../utils/format';

/** Aplica busca, filtro de categoria e ordenação. Função pura (testável). */
export function filterCertificates(certificates, { search = '', category = 'all', sort = 'recent' } = {}) {
  const term = normalizeText(search.trim());
  const result = certificates.filter((cert) => {
    if (category === 'none' && cert.categoryId) return false;
    if (category !== 'all' && category !== 'none' && cert.categoryId !== category) return false;
    if (!term) return true;
    const haystack = normalizeText([cert.title, cert.issuer, cert.credentialId, ...(cert.tags || [])].join(' '));
    return haystack.includes(term);
  });

  const byCreated = (c) => c.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
  const sorters = {
    recent: (a, b) => b.issueDate.localeCompare(a.issueDate),
    oldest: (a, b) => a.issueDate.localeCompare(b.issueDate),
    title: (a, b) => a.title.localeCompare(b.title, 'pt-BR'),
    added: (a, b) => byCreated(b) - byCreated(a),
  };
  return result.sort(sorters[sort] || sorters.recent);
}
