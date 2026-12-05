import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Download, FileText, Image as ImageIcon, LinkIcon, Clock } from 'lucide-react';
import { getPublicShare, isShareExpired } from '../services/shares';
import { readFile } from '../services/fileStore';
import { getErrorMessage } from '../utils/errors';
import { isPdf, saveBlob, downloadName } from '../utils/files';
import { formatDate, formatHours, formatPeriod, fileTypeLabel } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import Logo from '../components/layout/Logo';
import Spinner from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import DocumentViewer from '../components/certificates/DocumentViewer';
import CertificateDetails from '../components/certificates/CertificateDetails';

function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);
}

function PublicShell({ children }) {
  return (
    <div className="public-page">
      <header className="public-header">
        <Link to="/" aria-label="CertHub"><Logo /></Link>
      </header>
      <main className="public-main">{children}</main>
      <footer className="public-footer muted small">Compartilhado com CertHub</footer>
    </div>
  );
}

function SharedDocument({ share, item }) {
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const file = { id: item.fileId, chunks: item.chunks, contentType: item.contentType };
  const load = () => readFile(share.ownerId, item.id, file);

  const handleDownload = async () => {
    setDownloading(true);
    setDownloadError('');
    try {
      saveBlob(await load(), downloadName(item.title, item.contentType));
    } catch (error) {
      setDownloadError(getErrorMessage(error, 'Não foi possível baixar o documento.'));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="public-document">
      <DocumentViewer
        loadKey={`${share.id}/${item.id}`}
        loadBlob={load}
        errorMessage="Este documento não está disponível. O link pode ter sido desativado ou expirado." 
        contentType={item.contentType}
        title={item.title}
      />
      <div className="card public-document__info">
        {item.title !== share.title && <h2 className="detail-title">{item.title}</h2>}
        <CertificateDetails cert={item} />
        <p className="muted small">{fileTypeLabel(item.contentType)}</p>
        {share.allowDownload && (
          <Button icon={Download} onClick={handleDownload} loading={downloading} className="btn--block">
            Baixar documento
          </Button>
        )}
        {downloadError && <Alert>{downloadError}</Alert>}
      </div>
    </div>
  );
}

export default function PublicSharePage() {
  useNoIndex();
  const { shareId } = useParams();
  const [params, setParams] = useSearchParams();
  const [state, setState] = useState({ loading: true, share: null, error: null });
  useDocumentTitle(state.share?.title ?? 'Compartilhamento');

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, share: null, error: null });
    getPublicShare(shareId)
      .then((share) => !cancelled && setState({ loading: false, share, error: null }))
      .catch((error) => !cancelled && setState({ loading: false, share: null, error: getErrorMessage(error) }));
    return () => { cancelled = true; };
  }, [shareId]);

  if (state.loading) return <PublicShell><Spinner /></PublicShell>;
  if (state.error) return <PublicShell><Alert>{state.error}</Alert></PublicShell>;

  const { share } = state;
  const unavailable = !share || !share.active || isShareExpired(share);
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

  const isCollection = share.type === 'collection';
  const selectedId = params.get('doc');
  const selected = isCollection ? share.items.find((i) => i.id === selectedId) : share.items[0];

  return (
    <PublicShell>
      {unavailable && (
        <Alert tone="warning">Este link está {share.active ? 'expirado' : 'desativado'}. Somente você (dono) consegue ver esta página; visitantes verão “Link indisponível”.</Alert>
      )}
      <section className="public-intro">
        <p className="muted small">{share.ownerName ? `Compartilhado por ${share.ownerName}` : 'Documento compartilhado'}</p>
        <h1>{share.title}</h1>
        {share.description && <p className="public-intro__description">{share.description}</p>}
        {share.expiresAt && (
          <p className="muted small"><Clock size={12} aria-hidden="true" /> Disponível até {formatDate(share.expiresAt)}</p>
        )}
      </section>

      {isCollection && !selected && (
        <ul className="public-collection">
          {share.items.map((item) => {
            const Icon = isPdf(item.contentType) ? FileText : ImageIcon;
            return (
              <li key={item.id}>
                <button type="button" className="public-collection__item" onClick={() => setParams({ doc: item.id })}>
                  <span className="cert-card__icon"><Icon size={20} aria-hidden="true" /></span>
                  <span className="public-collection__text">
                    <strong>{item.title}</strong>
                    {(item.hours != null || item.startDate || item.endDate) && (
                      <span className="muted small">
                        {[formatPeriod(item.startDate, item.endDate), formatHours(item.hours)].filter(Boolean).join(' · ')}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {isCollection && selected && (
        <button type="button" className="link-button back-link" onClick={() => setParams({})}>
          ← Voltar para a coleção ({share.items.length})
        </button>
      )}

      {selected && <SharedDocument share={share} item={selected} />}
      {isCollection && selectedId && !selected && (
        <Alert>Este documento não faz mais parte da coleção.</Alert>
      )}
    </PublicShell>
  );
}
