import { Search } from 'lucide-react';

export const SORT_OPTIONS = {
  recent: 'Emissão mais recente',
  oldest: 'Emissão mais antiga',
  title: 'Título (A–Z)',
  added: 'Adicionados recentemente',
};

export default function CertificateFilters({ filters, onChange, categories }) {
  const update = (field) => (e) => onChange({ ...filters, [field]: e.target.value });

  return (
    <div className="filters" role="search">
      <label className="search-input">
        <Search size={16} aria-hidden="true" />
        <span className="sr-only">Buscar certificados</span>
        <input type="search" placeholder="Buscar por título, instituição ou tag" value={filters.search} onChange={update('search')} />
      </label>
      <label>
        <span className="sr-only">Filtrar por categoria</span>
        <select value={filters.category} onChange={update('category')}>
          <option value="all">Todas as categorias</option>
          <option value="none">Sem categoria</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label>
        <span className="sr-only">Ordenar</span>
        <select value={filters.sort} onChange={update('sort')}>
          {Object.entries(SORT_OPTIONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
    </div>
  );
}
