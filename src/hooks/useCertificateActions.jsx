import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ShareDialog from '../components/shares/ShareDialog';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { deleteCertificate } from '../services/certificates';
import { getErrorMessage } from '../utils/errors';

/** Ações reutilizadas (compartilhar/excluir) com seus diálogos. */
export function useCertificateActions({ redirectAfterDelete } = {}) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [sharing, setSharing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const confirmDelete = async () => {
    try {
      await deleteCertificate(user.uid, deleting);
      toast.success('Certificado excluído.');
      if (redirectAfterDelete) navigate(redirectAfterDelete, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  const dialogs = (
    <>
      {sharing && (
        <ShareDialog open type="certificate" certificate={sharing} onClose={() => setSharing(null)} />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Excluir certificado"
        message={deleting ? `"${deleting.title}" e seu arquivo serão excluídos permanentemente. Links que compartilham somente este certificado também serão removidos.` : ''}
        confirmLabel="Excluir"
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );

  return { share: setSharing, remove: setDeleting, dialogs };
}
