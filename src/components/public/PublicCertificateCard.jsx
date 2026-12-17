import { useId } from 'react';
import { CalendarDays, Clock, Eye, FileText, Image as ImageIcon } from 'lucide-react';
import { formatHours, formatPeriod } from '../../utils/format';
import { isPdf } from '../../utils/files';
import { formatViews } from '../../utils/publicShare';
import TopicIcon from './TopicIcon';

/**
 * Cartão de um certificado na coleção pública.
 * `views` (opcional) mostra a quantidade de acessos — usado na aba "Mais Acessados".
 */
export default function PublicCertificateCard({ item, views, onOpen }) {
  const titleId = useId();
  const period = formatPeriod(item.startDate, item.endDate);
  const hours = formatHours(item.hours);
  const pdf = isPdf(item.contentType);
  const TypeIcon = pdf ? FileText : ImageIcon;

  return (
    <article className="share-card" aria-labelledby={titleId}>
      <div className="share-card__body">
        <TopicIcon item={item} />
        <div className="share-card__text">
          <h2 id={titleId} className="share-card__title">{item.title}</h2>
          {(period || hours || views != null) && (
            <p className="share-card__meta">
              {period && <span><CalendarDays size={15} aria-hidden="true" />{period}</span>}
              {hours && <span><Clock size={15} aria-hidden="true" />{hours}</span>}
              {views != null && <span><Eye size={15} aria-hidden="true" />{formatViews(views)}</span>}
            </p>
          )}
        </div>
      </div>
      <div className="share-card__footer">
        <span className="share-chip">
          <TypeIcon size={14} aria-hidden="true" />
          {pdf ? 'PDF' : 'Imagem'}
        </span>
        <button type="button" className="share-view-btn" onClick={() => onOpen(item)}>
          <Eye size={16} aria-hidden="true" />
          Visualizar Certificado<span className="sr-only">: {item.title}</span>
        </button>
      </div>
    </article>
  );
}
