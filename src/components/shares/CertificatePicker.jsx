import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { filterCertificates } from '../certificates/filterCertificates';
import { formatDate, formatHours, formatPeriod } from '../../utils/format';

/** Seleção múltipla de certificados com busca e filtro por categoria. */
export default function CertificatePicker({ selectedIds, onChange }) {
  const { certificates, categories } = useData();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const visible = useMemo(
    () => filterCertificates(certificates, { search, category, sort: 'recent' }),
    [certificates, search, category],
  );

  const toggle = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  };

  const allVisibleSelected = visible.length > 0 && visible.every((c) => selectedIds.has(c.id));
  const toggleVisible = () => {
    const next = new Set(selectedIds);
    visible.forEach((c) => (allVisibleSelected ? next.delete(c.id) : next.add(c.id)));
    onChange(next);
  };

  return (
    <div className="picker">
      <div className="picker__header">
        <span className="field__label">Certificados ({selectedIds.size} selecionados)</span>
        <button type="button" className="link-button small" onClick={toggleVisible} disabled={!visible.length}>
          {allVisibleSelected ? 'Desmarcar exibidos' : 'Selecionar exibidos'}
        </button>
      </div>
      <div className="picker__filters">
        <label className="search-input">
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Buscar</span>
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar" />
        </label>
        <label>
          <span className="sr-only">Categoria</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">Todas as categorias</option>
            <option value="none">Sem categoria</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
      </div>
      <ul className="picker__list">
        {visible.length === 0 && <li className="muted small picker__empty">Nenhum certificado encontrado.</li>}
        {visible.map((cert) => (
          <li key={cert.id}>
            <label className="checkbox">
              <input type="checkbox" checked={selectedIds.has(cert.id)} onChange={() => toggle(cert.id)} />
              <span>
                <strong>{cert.title}</strong>
                <span className="muted small">
                  {[formatHours(cert.hours), formatPeriod(cert.startDate, cert.endDate, { short: true }) ?? `Adicionado em ${formatDate(cert.createdAt)}`].filter(Boolean).join(' · ')}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
