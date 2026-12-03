import { Link } from 'react-router-dom';
import { FileText, Image as ImageIcon, Pencil, Share2, Trash2, Clock, CalendarDays } from 'lucide-react';
import { formatDate, formatHours, formatPeriod, fileTypeLabel } from '../../utils/format';
import { isPdf } from '../../utils/files';
import Badge from '../ui/Badge';

export default function CertificateCard({ cert, category, onShare, onDelete }) {
  const Icon = isPdf(cert.file?.contentType) ? FileText : ImageIcon;
  const period = formatPeriod(cert.startDate, cert.endDate, { short: true });

  return (
    <article className="cert-card">
      <Link to={`/certificados/${cert.id}`} className="cert-card__main">
        <div className="cert-card__icon" style={category ? { '--accent': category.color } : undefined}>
          <Icon size={22} aria-hidden="true" />
          <span className="cert-card__type">{fileTypeLabel(cert.file?.contentType)}</span>
        </div>
        <div className="cert-card__body">
          <h3 className="cert-card__title">{cert.title}</h3>
          <div className="cert-card__meta">
            <span className="small muted" title={period ? 'Período do curso' : 'Adicionado em'}>
              <CalendarDays size={12} aria-hidden="true" /> {period ?? formatDate(cert.createdAt)}
            </span>
            {cert.hours != null && (
              <span className="small muted"><Clock size={12} aria-hidden="true" /> {formatHours(cert.hours)}</span>
            )}
          </div>
          <div className="cert-card__badges">
            {category && <Badge color={category.color}>{category.name}</Badge>}
          </div>
        </div>
      </Link>
      <div className="cert-card__actions">
        <Link to={`/certificados/${cert.id}/editar`} className="icon-button" aria-label={`Editar ${cert.title}`} title="Editar">
          <Pencil size={16} />
        </Link>
        <button type="button" className="icon-button" onClick={() => onShare(cert)} aria-label={`Compartilhar ${cert.title}`} title="Compartilhar">
          <Share2 size={16} />
        </button>
        <button type="button" className="icon-button icon-button--danger" onClick={() => onDelete(cert)} aria-label={`Excluir ${cert.title}`} title="Excluir">
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}
