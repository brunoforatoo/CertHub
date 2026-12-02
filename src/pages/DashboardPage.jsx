import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FileBadge, FolderOpen, Share2, Clock, Plus, AlertTriangle, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useCertificateActions } from '../hooks/useCertificateActions';
import { shareStatus } from '../services/shares';
import { formatHours, isExpired, todayISO } from '../utils/format';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import CertificateCard from '../components/certificates/CertificateCard';
import { filterCertificates } from '../components/certificates/filterCertificates';

function StatCard({ icon: Icon, label, value, to }) {
  return (
    <Link to={to} className="stat-card">
      <span className="stat-card__icon"><Icon size={20} aria-hidden="true" /></span>
      <span className="stat-card__value">{value}</span>
      <span className="stat-card__label muted">{label}</span>
    </Link>
  );
}

export function computeStats(certificates, categories, shares, now = new Date()) {
  const in60Days = new Date(now);
  in60Days.setDate(in60Days.getDate() + 60);
  const limit = todayISO(in60Days);
  const today = todayISO(now);

  return {
    totalCertificates: certificates.length,
    totalCategories: categories.length,
    activeShares: shares.filter((s) => shareStatus(s) === 'active').length,
    totalHours: certificates.reduce((sum, c) => sum + (Number(c.hours) || 0), 0),
    expiringSoon: certificates.filter(
      (c) => c.expirationDate && c.expirationDate >= today && c.expirationDate <= limit,
    ),
    expired: certificates.filter((c) => c.expirationDate && isExpired(c.expirationDate, now)),
    byCategory: [
      ...categories.map((cat) => ({ ...cat, count: certificates.filter((c) => c.categoryId === cat.id).length })),
      { id: 'none', name: 'Sem categoria', color: '#94a3b8', count: certificates.filter((c) => !c.categoryId || !categories.some((cat) => cat.id === c.categoryId)).length },
    ].filter((c) => c.count > 0).sort((a, b) => b.count - a.count),
  };
}

export default function DashboardPage() {
  useDocumentTitle('Painel');
  const { user } = useAuth();
  const { certificates, categories, categoriesById, shares, loading, error } = useData();
  const actions = useCertificateActions();

  const stats = useMemo(() => computeStats(certificates, categories, shares), [certificates, categories, shares]);
  const recent = useMemo(() => filterCertificates(certificates, { sort: 'added' }).slice(0, 4), [certificates]);

  if (loading) return <Spinner />;

  const firstName = (user.displayName || '').split(' ')[0];
  const maxCount = Math.max(1, ...stats.byCategory.map((c) => c.count));

  return (
    <>
      <PageHeader
        title={firstName ? `Olá, ${firstName}` : 'Painel'}
        description="Visão geral dos seus certificados e compartilhamentos."
        actions={<Button to="/certificados/novo" icon={Plus}>Novo certificado</Button>}
      />
      {error && <Alert>{error}</Alert>}

      <section className="stats-grid" aria-label="Resumo">
        <StatCard icon={FileBadge} label="Certificados" value={stats.totalCertificates} to="/certificados" />
        <StatCard icon={FolderOpen} label="Categorias" value={stats.totalCategories} to="/categorias" />
        <StatCard icon={Share2} label="Links ativos" value={stats.activeShares} to="/compartilhamentos" />
        <StatCard icon={Clock} label="Horas certificadas" value={formatHours(stats.totalHours) ?? '0 h'} to="/certificados" />
      </section>

      {certificates.length === 0 ? (
        <EmptyState
          icon={FileBadge}
          title="Nenhum certificado ainda"
          description="Envie seu primeiro certificado, diploma ou documento para começar."
          action={<Button to="/certificados/novo" icon={Plus}>Adicionar certificado</Button>}
        />
      ) : (
        <div className="dashboard-grid">
          <section className="card">
            <div className="section-header">
              <h2>Adicionados recentemente</h2>
              <Link to="/certificados" className="link small">Ver todos <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            <div className="cert-list">
              {recent.map((cert) => (
                <CertificateCard key={cert.id} cert={cert} category={categoriesById[cert.categoryId]} onShare={actions.share} onDelete={actions.remove} />
              ))}
            </div>
          </section>

          <div className="dashboard-side">
            {(stats.expiringSoon.length > 0 || stats.expired.length > 0) && (
              <section className="card">
                <h2 className="section-title"><AlertTriangle size={18} aria-hidden="true" /> Validade</h2>
                <ul className="simple-list">
                  {stats.expired.map((c) => (
                    <li key={c.id}><Link to={`/certificados/${c.id}`} className="link">{c.title}</Link> <span className="badge badge--danger">Expirado</span></li>
                  ))}
                  {stats.expiringSoon.map((c) => (
                    <li key={c.id}><Link to={`/certificados/${c.id}`} className="link">{c.title}</Link> <span className="badge badge--warning">Vence em breve</span></li>
                  ))}
                </ul>
              </section>
            )}
            <section className="card">
              <h2 className="section-title">Por categoria</h2>
              <ul className="bar-list">
                {stats.byCategory.map((cat) => (
                  <li key={cat.id}>
                    <Link to={`/certificados?categoria=${cat.id}`} className="bar-list__row">
                      <span className="bar-list__label">{cat.name}</span>
                      <span className="bar-list__value">{cat.count}</span>
                    </Link>
                    <div className="bar-list__track"><div className="bar-list__bar" style={{ width: `${(cat.count / maxCount) * 100}%`, background: cat.color }} /></div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
      {actions.dialogs}
    </>
  );
}
