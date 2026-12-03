import { formatDate, formatHours, formatPeriod } from '../../utils/format';
import Badge from '../ui/Badge';

/**
 * Metadados de um certificado (usado na área logada e na página pública).
 * `showAddedAt` exibe a data de cadastro (só faz sentido para o dono).
 */
export default function CertificateDetails({ cert, category, showAddedAt = false }) {
  const period = formatPeriod(cert.startDate, cert.endDate);
  const rows = [
    period && ['Período', period],
    cert.hours != null && ['Carga horária', formatHours(cert.hours)],
    category && ['Categoria', <Badge color={category.color}>{category.name}</Badge>],
    showAddedAt && cert.createdAt && ['Adicionado em', formatDate(cert.createdAt)],
  ].filter(Boolean);

  return (
    <div className="details">
      {rows.length > 0 && (
        <dl className="details__list">
          {rows.map(([label, value]) => (
            <div key={label} className="details__row">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {cert.description && <p className="details__description">{cert.description}</p>}
      {cert.tags?.length > 0 && (
        <div className="tag-list">
          {cert.tags.map((tag) => <Badge key={tag}>#{tag}</Badge>)}
        </div>
      )}
    </div>
  );
}
