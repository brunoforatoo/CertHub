import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { createCertificate, updateCertificate } from '../services/certificates';
import { toCertificateData } from '../utils/validation';
import { getErrorMessage } from '../utils/errors';
import PageHeader from '../components/ui/PageHeader';
import Spinner from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import CertificateForm from '../components/certificates/CertificateForm';
import NotFoundPage from './NotFoundPage';

export default function CertificateFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  useDocumentTitle(isEdit ? 'Editar certificado' : 'Novo certificado');

  const { user } = useAuth();
  const { certificates, categories, loading } = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const uploadController = useRef(null);

  const current = isEdit ? certificates.find((c) => c.id === id) : null;

  if (loading) return <Spinner />;
  if (isEdit && !current) return <NotFoundPage embedded />;

  const handleSubmit = async (values, file) => {
    setError('');
    setSubmitting(true);
    setProgress(file ? 0 : null);
    uploadController.current = new AbortController();
    const options = { onProgress: setProgress, signal: uploadController.current.signal };
    try {
      const data = toCertificateData(values);
      // A categoria pode ter sido excluída enquanto o formulário estava aberto.
      if (data.categoryId && !categories.some((c) => c.id === data.categoryId)) data.categoryId = null;
      if (isEdit) {
        await updateCertificate(user.uid, current, data, file, options);
        toast.success('Certificado atualizado.');
        navigate(`/certificados/${id}`, { replace: true });
      } else {
        const newId = await createCertificate(user.uid, data, file, options);
        toast.success('Certificado salvo.');
        navigate(`/certificados/${newId}`, { replace: true });
      }
    } catch (err) {
      if (err.code !== 'upload-canceled') setError(getErrorMessage(err));
      setSubmitting(false);
      setProgress(null);
    } finally {
      uploadController.current = null;
    }
  };

  const handleCancel = () => {
    if (submitting && uploadController.current) {
      uploadController.current.abort();
      return;
    }
    if (submitting) return;
    // Aberto direto por um link, não há página anterior no app para voltar.
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate(isEdit ? `/certificados/${id}` : '/certificados', { replace: true });
  };

  return (
    <div className="narrow">
      <PageHeader
        title={isEdit ? 'Editar certificado' : 'Novo certificado'}
        description={isEdit ? current.title : 'Envie o arquivo e preencha as informações.'}
      />
      {error && <Alert>{error}</Alert>}
      <CertificateForm
        initial={current}
        categories={categories}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        submitting={submitting}
        progress={progress}
        submitLabel={isEdit ? 'Salvar alterações' : 'Salvar certificado'}
      />
    </div>
  );
}
