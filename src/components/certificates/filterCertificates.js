import { normalizeText } from '../../utils/format';

// Certificado recém-criado ainda sem data do servidor fica no topo.
const createdMillis = (cert) => cert.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;

/** Aplica busca, filtro de categoria e ordenação. Função pura (testável). */
export function filterCertificates(certificates, { search = '', category = 'all', sort = 'recent' } = {}) {
  const term = normalizeText(search.trim());
  const result = certificates.filter((cert) => {
    if (category === 'none' && cert.categoryId) return false;
    if (category !== 'all' && category !== 'none' && cert.categoryId !== category) return false;
    if (!term) return true;
    const haystack = normalizeText([cert.title, cert.description, ...(cert.tags || [])].join(' '));
    return haystack.includes(term);
  });

  const sorters = {
    recent: (a, b) => createdMillis(b) - createdMillis(a),
    oldest: (a, b) => createdMillis(a) - createdMillis(b),
    title: (a, b) => a.title.localeCompare(b.title, 'pt-BR'),
  };
  return result.sort(sorters[sort] || sorters.recent);
}
