import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, FileBadge, SearchX } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useCertificateActions } from '../hooks/useCertificateActions';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import CertificateCard from '../components/certificates/CertificateCard';
import CertificateFilters, { SORT_OPTIONS } from '../components/certificates/CertificateFilters';
import { filterCertificates } from '../components/certificates/filterCertificates';

export default function CertificatesPage() {
  useDocumentTitle('Certificados');
  const { certificates, categories, categoriesById, loading, error } = useData();
  const actions = useCertificateActions();
  const [params, setParams] = useSearchParams();

  // Filtros ficam na URL para poder voltar/compartilhar a visão.
  const filters = {
    search: params.get('q') ?? '',
    category: params.get('categoria') ?? 'all',
    sort: SORT_OPTIONS[params.get('ordem')] ? params.get('ordem') : 'recent',
  };
  const setFilters = (next) => {
    const p = new URLSearchParams();
    if (next.search) p.set('q', next.search);
    if (next.category !== 'all') p.set('categoria', next.category);
    if (next.sort !== 'recent') p.set('ordem', next.sort);
    setParams(p, { replace: true });
  };

  const visible = useMemo(
    () => filterCertificates(certificates, filters),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [certificates, filters.search, filters.category, filters.sort],
  );

  if (loading) return <Spinner />;

  return (
    <>
      <PageHeader
        title="Certificados"
        description={`${certificates.length} documento(s) armazenado(s).`}
        actions={<Button to="/certificados/novo" icon={Plus}>Novo certificado</Button>}
      />
      {error && <Alert>{error}</Alert>}

      {certificates.length === 0 ? (
        <EmptyState
          icon={FileBadge}
          title="Nenhum certificado cadastrado"
          description="Envie PDFs ou imagens dos seus certificados, diplomas e documentos."
          action={<Button to="/certificados/novo" icon={Plus}>Adicionar certificado</Button>}
        />
      ) : (
        <>
          <CertificateFilters filters={filters} onChange={setFilters} categories={categories} />
          {visible.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="Nenhum resultado"
              description="Ajuste a busca ou os filtros."
              action={<Button variant="secondary" onClick={() => setFilters({ search: '', category: 'all', sort: 'recent' })}>Limpar filtros</Button>}
            />
          ) : (
            <div className="cert-grid">
              {visible.map((cert) => (
                <CertificateCard key={cert.id} cert={cert} category={categoriesById[cert.categoryId]} onShare={actions.share} onDelete={actions.remove} />
              ))}
            </div>
          )}
        </>
      )}
      {actions.dialogs}
    </>
  );
}
