import { useState } from 'react';
import { Save, X } from 'lucide-react';
import Field from '../ui/Field';
import Button from '../ui/Button';
import FileDropzone from './FileDropzone';
import { LIMITS } from '../../utils/constants';
import { validateCertificateForm } from '../../utils/validation';

export function certificateToFormValues(cert) {
  return {
    title: cert?.title ?? '',
    issuer: cert?.issuer ?? '',
    issueDate: cert?.issueDate ?? '',
    expirationDate: cert?.expirationDate ?? '',
    hours: cert?.hours ?? '',
    credentialId: cert?.credentialId ?? '',
    credentialUrl: cert?.credentialUrl ?? '',
    description: cert?.description ?? '',
    categoryId: cert?.categoryId ?? '',
    tags: (cert?.tags ?? []).join(', '),
  };
}

/**
 * Formulário de criação/edição. `onSubmit(values, file)` deve retornar uma Promise.
 * O arquivo é obrigatório na criação e opcional na edição (substituição).
 */
export default function CertificateForm({
  initial, categories, onSubmit, onCancel, submitting, progress, submitLabel = 'Salvar',
}) {
  const [values, setValues] = useState(() => certificateToFormValues(initial));
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const isEdit = Boolean(initial);

  const update = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateCertificateForm(values);
    if (!isEdit && !file) nextErrors.file = 'Selecione o arquivo do certificado.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      document.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    onSubmit(values, file);
  };

  return (
    <form className="form card" onSubmit={handleSubmit} noValidate>
      <fieldset className="form-section" disabled={submitting}>
        <legend>Arquivo</legend>
        <FileDropzone
          file={file}
          currentFile={initial?.file}
          onChange={(f) => { setFile(f); setErrors((e) => ({ ...e, file: undefined })); }}
          error={errors.file}
          disabled={submitting}
        />
        {isEdit && <p className="muted small">Envie um novo arquivo somente se quiser substituir o atual.</p>}
      </fieldset>

      <fieldset className="form-section" disabled={submitting}>
        <legend>Informações</legend>
        <div className="form-grid">
          <Field label="Título" error={errors.title} required className="span-2">
            {(p) => <input {...p} maxLength={LIMITS.title} value={values.title} onChange={update('title')} placeholder="Ex.: Certificado de conclusão" />}
          </Field>
          <Field label="Instituição emissora" error={errors.issuer} required>
            {(p) => <input {...p} maxLength={LIMITS.issuer} value={values.issuer} onChange={update('issuer')} />}
          </Field>
          <Field label="Categoria">
            {(p) => (
              <select {...p} value={values.categoryId} onChange={update('categoryId')}>
                <option value="">Sem categoria</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            )}
          </Field>
          <Field label="Data de emissão" error={errors.issueDate} required>
            {(p) => <input {...p} type="date" value={values.issueDate} onChange={update('issueDate')} />}
          </Field>
          <Field label="Validade" error={errors.expirationDate} hint="Opcional">
            {(p) => <input {...p} type="date" value={values.expirationDate} onChange={update('expirationDate')} />}
          </Field>
          <Field label="Carga horária (horas)" error={errors.hours}>
            {(p) => <input {...p} type="number" min="0" step="0.5" inputMode="decimal" value={values.hours} onChange={update('hours')} />}
          </Field>
          <Field label="Código da credencial" error={errors.credentialId}>
            {(p) => <input {...p} maxLength={LIMITS.credentialId} value={values.credentialId} onChange={update('credentialId')} />}
          </Field>
          <Field label="URL de verificação" error={errors.credentialUrl} className="span-2">
            {(p) => <input {...p} type="url" inputMode="url" maxLength={LIMITS.credentialUrl} value={values.credentialUrl} onChange={update('credentialUrl')} placeholder="https://" />}
          </Field>
          <Field label="Tags" hint="Separe por vírgulas (máx. 20)." className="span-2">
            {(p) => <input {...p} value={values.tags} onChange={update('tags')} placeholder="Ex.: react, frontend" />}
          </Field>
          <Field label="Descrição" error={errors.description} className="span-2">
            {(p) => <textarea {...p} rows={4} maxLength={LIMITS.description} value={values.description} onChange={update('description')} />}
          </Field>
        </div>
      </fieldset>

      {submitting && progress != null && (
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label="Progresso do envio">
          <div className="progress__bar" style={{ width: `${Math.round(progress * 100)}%` }} />
          <span className="small muted">Enviando arquivo… {Math.round(progress * 100)}%</span>
        </div>
      )}

      <div className="form__actions">
        <Button variant="secondary" icon={X} onClick={onCancel} disabled={submitting && (progress == null || progress >= 1)}>
          {submitting ? 'Cancelar envio' : 'Cancelar'}
        </Button>
        <Button type="submit" icon={Save} loading={submitting}>{submitLabel}</Button>
      </div>
    </form>
  );
}
