import { ListFilter } from 'lucide-react';
import { SHARE_TABS } from '../../utils/publicShare';

/**
 * Abas de ordenação (Todos, Recentes, Mais Acessados) e botão que abre os
 * filtros. O botão só aparece quando há algo para filtrar.
 */
export default function CollectionToolbar({ tab, onTab, canFilter, filtersOpen, onToggleFilters, activeFilters, filtersId }) {
  return (
    <div className="share-toolbar">
      <div className="share-tabs" role="group" aria-label="Ordenar certificados">
        {Object.entries(SHARE_TABS).map(([value, label]) => (
          <button key={value} type="button" aria-pressed={tab === value} onClick={() => onTab(value)}>
            {label}
          </button>
        ))}
      </div>
      {canFilter && (
        <button
          type="button"
          className="share-filter-btn"
          onClick={onToggleFilters}
          aria-expanded={filtersOpen}
          aria-controls={filtersId}
          aria-label={activeFilters ? `Filtros (${activeFilters} ativo${activeFilters > 1 ? 's' : ''})` : 'Filtros'}
          title="Filtros"
        >
          <ListFilter size={20} aria-hidden="true" />
          {activeFilters > 0 && <span className="share-filter-btn__count" aria-hidden="true">{activeFilters}</span>}
        </button>
      )}
    </div>
  );
}
