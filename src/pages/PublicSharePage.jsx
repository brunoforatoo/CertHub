import { useEffect, useId, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Clock, LinkIcon, SearchX } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getPublicShare, isShareExpired, registerView } from '../services/shares';
import { getErrorMessage } from '../utils/errors';
import { formatDate } from '../utils/format';
import { claimView, filterOptions, viewCount, visibleItems, withView } from '../utils/publicShare';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import Spinner from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import PublicGradients from '../components/public/PublicGradients';
import PublicHeader from '../components/public/PublicHeader';
import BrandMark from '../components/public/BrandMark';
import PublicCertificateCard from '../components/public/PublicCertificateCard';
import CollectionToolbar from '../components/public/CollectionToolbar';
import CollectionFilters from '../components/public/CollectionFilters';
import SharedDocument from '../components/public/SharedDocument';

function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);
}

function PublicShell({ ownerName, search, onSearch, children }) {
  return (
    <div className="share-page">
      <PublicGradients />
      <PublicHeader ownerName={ownerName} search={search} onSearch={onSearch} />
      <main className="share-main">{children}</main>
      <footer className="share-footer">
        Compartilhado com CertHub <BrandMark size={18} />
      </footer>
    </div>
  );
}

const NO_FILTERS = { year: '', tag: '' };

export default function PublicSharePage() {
  useNoIndex();
  const { shareId } = useParams();
  const [params, setParams] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const filtersId = useId();
  const [state, setState] = useState({ loading: true, share: null, error: null });
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('all');
  const [filters, setFilters] = useState(NO_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  useDocumentTitle(state.share?.title ?? 'Compartilhamento');

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, share: null, error: null });
    getPublicShare(shareId)
      .then((share) => !cancelled && setState({ loading: false, share, error: null }))
      .catch((error) => !cancelled && setState({ loading: false, share: null, error: getErrorMessage(error) }));
    return () => { cancelled = true; };
  }, [shareId]);

  const { share } = state;
  const items = useMemo(() => share?.items ?? [], [share]);
  const isCollection = share?.type === 'collection';
  const selectedId = params.get('doc');
  const selected = isCollection ? items.find((i) => i.id === selectedId) : items[0];
  const available = Boolean(share?.active) && !isShareExpired(share ?? {});
  const isOwner = Boolean(user) && user.uid === share?.ownerId;

  // Conta um acesso por documento aberto (uma vez por sessão do navegador).
  // As visitas do próprio dono não contam.
  const currentShareId = share?.id;
  const openedId = selected?.id;
  useEffect(() => {
    if (!currentShareId || !openedId || !available || authLoading || isOwner) return;
    if (!claimView(currentShareId, openedId)) return;
    registerView(currentShareId, openedId)
      .then(() => setState((prev) => (
        prev.share?.id === currentShareId ? { ...prev, share: withView(prev.share, openedId) } : prev
      )))
      .catch(() => {
        // Contar o acesso é secundário: uma falha aqui não atrapalha a visualização.
      });
  }, [currentShareId, openedId, available, authLoading, isOwner]);

  const options = useMemo(() => filterOptions(items), [items]);
  const list = useMemo(
    () => visibleItems(items, { search, tab, ...filters, views: share?.views }),
    [items, search, tab, filters, share?.views],
  );

  if (state.loading) return <PublicShell><Spinner /></PublicShell>;
  if (state.error) return <PublicShell><Alert>{state.error}</Alert></PublicShell>;
  if (!share) {
    return (
      <PublicShell>
        <EmptyState
          icon={LinkIcon}
          title="Link indisponível"
          description="Este compartilhamento não existe, foi desativado ou expirou. Peça um novo link a quem o enviou."
        />
      </PublicShell>
    );
  }

  const openItem = (item) => {
    setParams({ doc: item.id });
    window.scrollTo(0, 0);
  };
  const handleSearch = (value) => {
    setSearch(value);
    // Pesquisar com um documento aberto volta para a lista da coleção.
    if (selectedId) setParams({});
  };
  const clearAll = () => {
    setSearch('');
    setFilters(NO_FILTERS);
  };

  const canFilter = options.years.length > 0 || options.tags.length > 0;
  const activeFilters = (filters.year ? 1 : 0) + (filters.tag ? 1 : 0);
  const narrowed = Boolean(search.trim()) || activeFilters > 0;
  const showList = isCollection && !selected;

  return (
    <PublicShell
      ownerName={share.ownerName}
      search={isCollection ? search : undefined}
      onSearch={isCollection ? handleSearch : undefined}
    >
      {!available && (
        <Alert tone="warning">
          Este link está {share.active ? 'expirado' : 'desativado'}. Somente você (dono) consegue ver esta página; visitantes verão “Link indisponível”.
        </Alert>
      )}

      <section className="share-intro">
        <div className="share-intro__text">
          <p className="share-eyebrow">
            {share.ownerName
              ? `Compartilhado por ${share.ownerName}`
              : isCollection ? 'Coleção compartilhada' : 'Documento compartilhado'}
          </p>
          <h1 className="share-title">
            {share.title}
            {isCollection && (
              <span className="share-count" title={`${items.length} certificado(s)`}>
                <span aria-hidden="true">{items.length}</span>
                <span className="sr-only">{items.length} certificado(s)</span>
              </span>
            )}
          </h1>
          {share.description && <p className="share-description">{share.description}</p>}
          {share.expiresAt && (
            <p className="share-expiry"><Clock size={14} aria-hidden="true" /> Disponível até {formatDate(share.expiresAt)}</p>
          )}
        </div>

        {showList && (
          <CollectionToolbar
            tab={tab}
            onTab={setTab}
            canFilter={canFilter}
            filtersOpen={filtersOpen}
            onToggleFilters={() => setFiltersOpen((open) => !open)}
            activeFilters={activeFilters}
            filtersId={filtersId}
          />
        )}
      </section>

      {showList && filtersOpen && canFilter && (
        <CollectionFilters id={filtersId} options={options} filters={filters} onChange={setFilters} />
      )}

      {showList && (
        <>
          {narrowed && (
            <p className="share-results" aria-live="polite">
              {list.length} de {items.length} certificado(s)
            </p>
          )}
          {list.length > 0 ? (
            <div className="share-grid">
              {list.map((item) => (
                <PublicCertificateCard
                  key={item.id}
                  item={item}
                  views={tab === 'popular' ? viewCount(share, item.id) : undefined}
                  onOpen={openItem}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={SearchX}
              title="Nenhum certificado encontrado"
              description="Tente outra pesquisa ou limpe os filtros."
              action={<Button variant="secondary" onClick={clearAll}>Limpar pesquisa e filtros</Button>}
            />
          )}
        </>
      )}

      {isCollection && selected && (
        <button type="button" className="share-back" onClick={() => setParams({})}>
          <ArrowLeft size={16} aria-hidden="true" /> Voltar para a coleção ({items.length})
        </button>
      )}

      {selected && <SharedDocument share={share} item={selected} />}
      {isCollection && selectedId && !selected && (
        <Alert>Este documento não faz mais parte da coleção.</Alert>
      )}
    </PublicShell>
  );
}
