import { useState } from 'react';
import { Layers, Share2 } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { deleteShare, setShareActive, shareStatus } from '../services/shares';
import { getErrorMessage } from '../utils/errors';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ShareDialog from '../components/shares/ShareDialog';
import ShareItem from '../components/shares/ShareItem';

const FILTERS = { all: 'Todos', active: 'Ativos', inactive: 'Desativados', expired: 'Expirados' };

export default function SharesPage() {
  useDocumentTitle('Compartilhamentos');
  const { shares, certificates, loading, error } = useData();
  const toast = useToast();
  const copy = useCopyToClipboard();
  const [dialog, setDialog] = useState(null); // { type } | { share }
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [filter, setFilter] = useState('all');

  if (loading) return <Spinner />;

  const visible = filter === 'all' ? shares : shares.filter((s) => shareStatus(s) === filter);

  const toggle = async (share) => {
    setBusyId(share.id);
    try {
      await setShareActive(share, !share.active, shares);
      toast.success(share.active ? 'Link desativado. Ninguém mais consegue acessá-lo.' : 'Link reativado.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    try {
      await deleteShare(deleting, shares);
      toast.success('Compartilhamento excluído.');
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  return (
    <>
      <PageHeader
        title="Compartilhamentos"
        description="Links públicos de certificados individuais e coleções."
        actions={
          <Button icon={Layers} onClick={() => setDialog({ type: 'collection' })} disabled={certificates.length === 0}>
            Nova coleção
          </Button>
        }
      />
      {error && <Alert>{error}</Alert>}

      {shares.length === 0 ? (
        <EmptyState
          icon={Share2}
          title="Nenhum link criado"
          description={certificates.length === 0
            ? 'Cadastre certificados para poder compartilhá-los.'
            : 'Compartilhe um certificado pela página dele ou crie uma coleção com vários.'}
          action={certificates.length === 0
            ? <Button to="/certificados/novo">Adicionar certificado</Button>
            : <Button icon={Layers} onClick={() => setDialog({ type: 'collection' })}>Criar coleção</Button>}
        />
      ) : (
        <>
          <div className="segmented" role="tablist" aria-label="Filtrar compartilhamentos">
            {Object.entries(FILTERS).map(([value, label]) => (
              <button key={value} type="button" role="tab" aria-selected={filter === value} className={filter === value ? 'is-active' : ''} onClick={() => setFilter(value)}>
                {label}
              </button>
            ))}
          </div>
          {visible.length === 0 ? (
            <p className="muted">Nenhum compartilhamento neste filtro.</p>
          ) : (
            <div className="share-list">
              {visible.map((share) => (
                <ShareItem
                  key={share.id}
                  share={share}
                  busy={busyId === share.id}
                  onCopy={copy}
                  onToggle={toggle}
                  onEdit={(s) => setDialog({ share: s })}
                  onDelete={setDeleting}
                />
              ))}
            </div>
          )}
        </>
      )}

      {dialog && <ShareDialog open type={dialog.type} share={dialog.share} onClose={() => setDialog(null)} />}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Excluir compartilhamento"
        message="O link deixará de funcionar permanentemente. Os certificados não serão apagados."
        confirmLabel="Excluir"
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
