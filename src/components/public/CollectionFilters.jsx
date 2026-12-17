/** Filtros da coleção pública: ano do curso e tag. */
export default function CollectionFilters({ id, options, filters, onChange }) {
  const active = Boolean(filters.year || filters.tag);
  const set = (field) => (event) => onChange({ ...filters, [field]: event.target.value });

  return (
    <div id={id} className="share-filters" role="group" aria-label="Filtros">
      {options.years.length > 0 && (
        <label className="share-filters__field">
          <span>Ano do curso</span>
          <select value={filters.year} onChange={set('year')}>
            <option value="">Todos os anos</option>
            {options.years.map((year) => <option key={year} value={year}>{year}</option>)}
          </select>
        </label>
      )}
      {options.tags.length > 0 && (
        <label className="share-filters__field">
          <span>Tag</span>
          <select value={filters.tag} onChange={set('tag')}>
            <option value="">Todas as tags</option>
            {options.tags.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
          </select>
        </label>
      )}
      {active && (
        <button type="button" className="link-button share-filters__clear" onClick={() => onChange({ year: '', tag: '' })}>
          Limpar filtros
        </button>
      )}
    </div>
  );
}
