import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, Download, Pencil, Share2, Trash2 } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useCertificateActions } from '../hooks/useCertificateActions';
import { readFile } from '../services/fileStore';
import { useAuth } from '../contexts/AuthContext';
import { getShareUrl } from '../services/shares';
import { saveBlob } from '../utils/files';
import { formatFileSize, fileTypeLabel } from '../utils/format';
import { getErrorMessage } from '../utils/errors';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import DocumentViewer from '../components/certificates/DocumentViewer';
import CertificateDetails from '../components/certificates/CertificateDetails';
import NotFoundPage from './NotFoundPage';

export default function CertificateDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { certificates, categoriesById, shares, loading } = useData();
  const toast = useToast();
  const actions = useCertificateActions({ redirectAfterDelete: '/certificados' });
  const [downloading, setDownloading] = useState(false);
  const cert = certificates.find((c) => c.id === id);
  useDocumentTitle(cert?.title ?? 'Certificado');

  if (loading) return <Spinner />;
  if (!cert) return <NotFoundPage embedded />;

  const relatedShares = shares.filter((s) => s.certificateIds.includes(cert.id));

  const handleDownload = async () => {
    setDownloading(true);
    try {
      saveBlob(await readFile(user.uid, cert.id, cert.file), cert.file.name);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Não foi possível baixar o arquivo.'));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <div className="detail-toolbar">
        <Button variant="ghost" icon={ArrowLeft} to="/certificados">Certificados</Button>
        <div className="button-row">
          <Button variant="secondary" icon={Download} onClick={handleDownload} loading={downloading}>Baixar</Button>
          <Button variant="secondary" icon={Pencil} to={`/certificados/${cert.id}/editar`}>Editar</Button>
          <Button variant="secondary" icon={Share2} onClick={() => actions.share(cert)}>Compartilhar</Button>
          <Button variant="danger" icon={Trash2} onClick={() => actions.remove(cert)} aria-label="Excluir certificado" />
        </div>
      </div>

      <div className="detail-layout">
        <DocumentViewer
          loadKey={cert.file.id}
          loadBlob={() => readFile(user.uid, cert.id, cert.file)}
          contentType={cert.file.contentType}
          title={cert.title}
        />
        <aside className="card detail-aside">
          <h1 className="detail-title">{cert.title}</h1>
          <CertificateDetails cert={cert} category={categoriesById[cert.categoryId]} showAddedAt />
          <p className="muted small">
            {fileTypeLabel(cert.file.contentType)} · {formatFileSize(cert.file.size)} · {cert.file.name}
          </p>
          {relatedShares.length > 0 && (
            <div className="related-shares">
              <h2 className="section-title">Compartilhado em</h2>
              <ul className="simple-list">
                {relatedShares.map((s) => (
                  <li key={s.id}>
                    <a href={getShareUrl(s.id)} target="_blank" rel="noopener noreferrer" className="link">{s.title}</a>
                    {!s.active && <span className="badge badge--neutral">Desativado</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
      {actions.dialogs}
    </>
  );
}
