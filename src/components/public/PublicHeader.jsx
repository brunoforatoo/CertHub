import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { initials } from '../../utils/publicShare';
import BrandMark from './BrandMark';

/**
 * Cabeçalho da página pública. A busca só aparece quando `onSearch` é
 * informado (coleções). O nome à direita é de quem compartilhou.
 */
export default function PublicHeader({ ownerName, search = '', onSearch }) {
  const hasSearch = typeof onSearch === 'function';
  return (
    <header className={`share-header ${hasSearch ? 'share-header--search' : ''}`}>
      <Link to="/" className="share-brand" aria-label="CertHub">
        <BrandMark size={34} />
        <span aria-hidden="true">CertHub</span>
      </Link>

      {hasSearch && (
        <label className="share-search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Pesquisar certificado</span>
          <input
            type="search"
            placeholder="Pesquisar certificado..."
            value={search}
            onChange={(event) => onSearch(event.target.value)}
          />
        </label>
      )}

      {ownerName && (
        <div className="share-owner" title={`Compartilhado por ${ownerName}`}>
          <span className="share-owner__avatar" aria-hidden="true">{initials(ownerName)}</span>
          <span className="share-owner__name">{ownerName}</span>
        </div>
      )}
    </header>
  );
}
