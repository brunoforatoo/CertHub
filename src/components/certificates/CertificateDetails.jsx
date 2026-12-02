import { ExternalLink } from 'lucide-react';
import { formatDate, formatHours, isExpired } from '../../utils/format';
import Badge from '../ui/Badge';

/** Lista de metadados de um certificado (usada na área logada e na página pública). */
export default function CertificateDetails({ cert, category }) {
  const expired = cert.expirationDate && isExpired(cert.expirationDate);
  const rows = [
    ['Instituição', cert.issuer],
    ['Emissão', formatDate(cert.issueDate)],
    cert.expirationDate && ['Validade', <>{formatDate(cert.expirationDate)} {expired && <Badge tone="danger">Expirado</Badge>}</>],
    cert.hours != null && ['Carga horária', formatHours(cert.hours)],
    category && ['Categoria', <Badge color={category.color}>{category.name}</Badge>],
    cert.credentialId && ['Credencial', <code>{cert.credentialId}</code>],
    cert.credentialUrl && [
      'Verificação',
      <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer nofollow" className="link">
        Verificar credencial <ExternalLink size={12} aria-hidden="true" />
      </a>,
    ],
  ].filter(Boolean);

  return (
    <div className="details">
      <dl className="details__list">
        {rows.map(([label, value]) => (
          <div key={label} className="details__row">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {cert.description && <p className="details__description">{cert.description}</p>}
      {cert.tags?.length > 0 && (
        <div className="tag-list">
          {cert.tags.map((tag) => <Badge key={tag}>#{tag}</Badge>)}
        </div>
      )}
    </div>
  );
}
