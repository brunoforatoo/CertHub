import { Copy, ExternalLink, Pencil, Power, PowerOff, Trash2, Layers, FileBadge, Download, Eye } from 'lucide-react';
import Badge from '../ui/Badge';
import { getShareUrl, shareStatus } from '../../services/shares';
import { formatDate, formatDateTime } from '../../utils/format';
import { formatViews, totalViews } from '../../utils/publicShare';

const STATUS = {
  active: { label: 'Ativo', tone: 'success' },
  inactive: { label: 'Desativado', tone: 'neutral' },
  expired: { label: 'Expirado', tone: 'danger' },
};

export default function ShareItem({ share, onCopy, onToggle, onEdit, onDelete, busy }) {
  const status = STATUS[shareStatus(share)];
  const url = getShareUrl(share.id);
  const TypeIcon = share.type === 'collection' ? Layers : FileBadge;
  const views = totalViews(share);

  return (
    <article className={`share-item ${share.active ? '' : 'share-item--inactive'}`}>
      <div className="share-item__icon"><TypeIcon size={20} aria-hidden="true" /></div>
      <div className="share-item__body">
        <div className="share-item__title-row">
          <h3>{share.title}</h3>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        <p className="muted small">
          {share.type === 'collection' ? `Coleção · ${share.certificateIds.length} certificado(s)` : 'Certificado individual'}
          {' · '}criado em {formatDateTime(share.createdAt)}
          {share.expiresAt && ` · expira em ${formatDate(share.expiresAt)}`}
          {share.allowDownload && <> · <Download size={12} aria-hidden="true" /> download permitido</>}
          {views > 0 && <> · <Eye size={12} aria-hidden="true" /> {formatViews(views)}</>}
        </p>
        <code className="share-item__url">{url}</code>
      </div>
      <div className="share-item__actions">
        <button type="button" className="icon-button" onClick={() => onCopy(url)} title="Copiar link" aria-label={`Copiar link de ${share.title}`}>
          <Copy size={16} />
        </button>
        <a href={url} target="_blank" rel="noopener noreferrer" className="icon-button" title="Abrir página pública" aria-label={`Abrir página pública de ${share.title}`}>
          <ExternalLink size={16} />
        </a>
        <button type="button" className="icon-button" onClick={() => onEdit(share)} title="Editar" aria-label={`Editar ${share.title}`}>
          <Pencil size={16} />
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={() => onToggle(share)}
          disabled={busy}
          title={share.active ? 'Desativar link' : 'Reativar link'}
          aria-label={`${share.active ? 'Desativar' : 'Reativar'} link de ${share.title}`}
        >
          {share.active ? <PowerOff size={16} /> : <Power size={16} />}
        </button>
        <button type="button" className="icon-button icon-button--danger" onClick={() => onDelete(share)} title="Excluir" aria-label={`Excluir ${share.title}`}>
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}
