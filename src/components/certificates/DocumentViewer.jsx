import { ExternalLink, FileWarning } from 'lucide-react';
import { useBlobUrl } from '../../hooks/useBlobUrl';
import { isPdf } from '../../utils/files';
import Spinner from '../ui/Spinner';

/**
 * Exibe um PDF ou imagem a partir de um Blob carregado sob demanda.
 * O arquivo nunca recebe um link público permanente.
 */
export default function DocumentViewer({ loadKey, loadBlob, contentType, title, errorMessage }) {
  const { url, loading, error } = useBlobUrl(loadKey, loadBlob);

  if (loading) return <div className="viewer viewer--loading"><Spinner label="Carregando documento..." /></div>;

  if (error || !url) {
    return (
      <div className="viewer viewer--error">
        <FileWarning size={32} aria-hidden="true" />
        <p>{errorMessage || 'Não foi possível carregar o documento.'}</p>
      </div>
    );
  }

  return (
    <div className="viewer">
      {isPdf(contentType) ? (
        <iframe src={url} title={title || 'Documento'} className="viewer__frame" />
      ) : (
        <img src={url} alt={title || 'Documento'} className="viewer__image" />
      )}
      <a href={url} target="_blank" rel="noopener noreferrer" className="viewer__open link small">
        <ExternalLink size={14} aria-hidden="true" /> Abrir em tela cheia
      </a>
    </div>
  );
}
