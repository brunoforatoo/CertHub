import { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Field from '../ui/Field';
import Alert from '../ui/Alert';
import { CATEGORY_COLORS, LIMITS } from '../../utils/constants';
import { createCategory, updateCategory } from '../../services/categories';
import { getErrorMessage } from '../../utils/errors';
import { useToast } from '../../contexts/ToastContext';

export default function CategoryDialog({ open, onClose, uid, category, existingNames }) {
  const toast = useToast();
  const [name, setName] = useState(category?.name ?? '');
  const [color, setColor] = useState(category?.color ?? CATEGORY_COLORS[0]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return setError('Informe um nome.');
    const duplicate = existingNames.some(
      (n) => n.toLowerCase() === trimmed.toLowerCase() && n.toLowerCase() !== category?.name.toLowerCase(),
    );
    if (duplicate) return setError('Já existe uma categoria com esse nome.');

    setBusy(true);
    try {
      if (category) await updateCategory(uid, category.id, { name: trimmed, color });
      else await createCategory(uid, { name: trimmed, color });
      toast.success(category ? 'Categoria atualizada.' : 'Categoria criada.');
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={busy ? undefined : onClose}
      title={category ? 'Editar categoria' : 'Nova categoria'}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>Cancelar</Button>
          <Button type="submit" form="category-form" loading={busy}>Salvar</Button>
        </>
      }
    >
      <form id="category-form" className="form" onSubmit={handleSubmit} noValidate>
        {error && <Alert>{error}</Alert>}
        <Field label="Nome" required>
          {(p) => <input {...p} autoFocus maxLength={LIMITS.categoryName} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Cursos de tecnologia" />}
        </Field>
        <fieldset className="color-picker">
          <legend className="field__label">Cor</legend>
          <div className="color-picker__options">
            {CATEGORY_COLORS.map((c) => (
              <label key={c} className="color-swatch" style={{ '--swatch': c }}>
                <input type="radio" name="color" value={c} checked={color === c} onChange={() => setColor(c)} />
                <span className="sr-only">{c}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}
