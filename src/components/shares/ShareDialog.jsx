import { useMemo, useState } from 'react';
import { Copy, ExternalLink, Link2 } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Field from '../ui/Field';
import Alert from '../ui/Alert';
import CertificatePicker from './CertificatePicker';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import { createShare, updateShare, getShareUrl } from '../../services/shares';
import { getErrorMessage } from '../../utils/errors';
import { LIMITS } from '../../utils/constants';
import { todayISO, toDate } from '../../utils/format';

function timestampToISO(ts) {
  const date = toDate(ts);
  return date ? todayISO(date) : '';
}

/**
 * Cria ou edita um compartilhamento.
 * - type "certificate": link de um único certificado (`certificate`).
 * - type "collection": coleção com vários certificados.
 */
export default function ShareDialog({ open, onClose, type, certificate, share }) {
  const { user } = useAuth();
  const { certificates, shares } = useData();
  const toast = useToast();
  const copy = useCopyToClipboard();
  const isEdit = Boolean(share);
  const shareType = share?.type ?? type;

  const [values, setValues] = useState(() => ({
    title: share?.title ?? certificate?.title ?? '',
    description: share?.description ?? '',
    allowDownload: share?.allowDownload ?? true,
    expiresOn: timestampToISO(share?.expiresAt),
  }));
  const [selectedIds, setSelectedIds] = useState(
    () => new Set(share?.certificateIds ?? (certificate ? [certificate.id] : [])),
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [createdId, setCreatedId] = useState(null);

  const selected = useMemo(
    () => certificates.filter((c) => selectedIds.has(c.id)),
    [certificates, selectedIds],
  );

  const update = (field) => (e) =>
    setValues((v) => ({ ...v, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!values.title.trim()) return setError('Informe um título para o link.');
    if (selected.length === 0) return setError('Selecione pelo menos um certificado.');
    if (values.expiresOn && values.expiresOn < todayISO()) return setError('A data de expiração já passou.');

    setBusy(true);
    try {
      const payload = { ...values, certificates: selected };
      if (isEdit) {
        await updateShare(share, payload, shares);
        toast.success('Compartilhamento atualizado.');
        onClose();
      } else {
        const id = await createShare(user, { ...payload, type: shareType }, shares);
        setCreatedId(id);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const modalTitle = isEdit
    ? 'Editar compartilhamento'
    : shareType === 'collection' ? 'Nova coleção compartilhada' : 'Compartilhar certificado';

  if (createdId) {
    const url = getShareUrl(createdId);
    return (
      <Modal open={open} onClose={onClose} title="Link criado" footer={<Button onClick={onClose}>Concluir</Button>}>
        <p className="muted">Qualquer pessoa com este link poderá visualizar {shareType === 'collection' ? 'a coleção' : 'o certificado'}. Você pode desativá-lo a qualquer momento em Compartilhamentos.</p>
        <div className="share-link">
          <Link2 size={16} aria-hidden="true" />
          <input readOnly value={url} aria-label="Link de compartilhamento" onFocus={(e) => e.target.select()} />
        </div>
        <div className="button-row">
          <Button icon={Copy} onClick={() => copy(url)}>Copiar link</Button>
          <Button variant="secondary" icon={ExternalLink} href={url} target="_blank" rel="noopener noreferrer">Abrir</Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={busy ? undefined : onClose}
      title={modalTitle}
      size={shareType === 'collection' ? 'lg' : 'md'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>Cancelar</Button>
          <Button type="submit" form="share-form" loading={busy}>{isEdit ? 'Salvar' : 'Gerar link'}</Button>
        </>
      }
    >
      <form id="share-form" className="form" onSubmit={handleSubmit} noValidate>
        {error && <Alert>{error}</Alert>}
        <Field label="Título exibido" required>
          {(p) => <input {...p} maxLength={LIMITS.shareTitle} value={values.title} onChange={update('title')} />}
        </Field>
        <Field label="Mensagem (opcional)">
          {(p) => <textarea {...p} rows={2} maxLength={LIMITS.shareDescription} value={values.description} onChange={update('description')} />}
        </Field>

        {shareType === 'collection' && (
          <CertificatePicker selectedIds={selectedIds} onChange={setSelectedIds} />
        )}

        <div className="form-grid">
          <Field label="Expira em" hint="Deixe em branco para não expirar.">
            {(p) => <input {...p} type="date" min={todayISO()} value={values.expiresOn} onChange={update('expiresOn')} />}
          </Field>
          <label className="checkbox checkbox--card">
            <input type="checkbox" checked={values.allowDownload} onChange={update('allowDownload')} />
            <span>
              <strong>Permitir download</strong>
              <span className="muted small">Exibe o botão de download na página pública.</span>
            </span>
          </label>
        </div>
      </form>
    </Modal>
  );
}
