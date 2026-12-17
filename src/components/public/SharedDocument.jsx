import { useState } from 'react';
import { Download } from 'lucide-react';
import { readFile } from '../../services/fileStore';
import { getErrorMessage } from '../../utils/errors';
import { downloadName, saveBlob } from '../../utils/files';
import { fileTypeLabel } from '../../utils/format';
import Alert from '../ui/Alert';
import Button from '../ui/Button';
import DocumentViewer from '../certificates/DocumentViewer';
import CertificateDetails from '../certificates/CertificateDetails';
import TopicIcon from './TopicIcon';

/** Documento aberto na página pública: visualizador, dados e download. */
export default function SharedDocument({ share, item }) {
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
    <div className="share-document">
      <DocumentViewer
        loadKey={`${share.id}/${item.id}/${item.fileId}`}
        loadBlob={load}
        errorMessage="Este documento não está disponível. O link pode ter sido desativado ou expirado."
        contentType={item.contentType}
        title={item.title}
      />
      <aside className="card share-document__info">
        <div className="share-document__heading">
          <TopicIcon item={item} />
          <h2 className="detail-title">{item.title}</h2>
        </div>
        <CertificateDetails cert={item} />
        <p className="muted small">{fileTypeLabel(item.contentType)}</p>
        {share.allowDownload && (
          <Button icon={Download} onClick={handleDownload} loading={downloading} className="btn--block">
            Baixar documento
          </Button>
        )}
        {downloadError && <Alert>{downloadError}</Alert>}
      </aside>
    </div>
  );
}
