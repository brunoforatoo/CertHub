import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { deleteCategory } from '../services/categories';
import { getErrorMessage } from '../utils/errors';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import CategoryDialog from '../components/categories/CategoryDialog';

export default function CategoriesPage() {
  useDocumentTitle('Categorias');
  const { user } = useAuth();
  const { categories, certificates, loading, error } = useData();
  const toast = useToast();
  const [editing, setEditing] = useState(null); // null | 'new' | categoria
  const [deleting, setDeleting] = useState(null);

  if (loading) return <Spinner />;

  const countFor = (categoryId) => certificates.filter((c) => c.categoryId === categoryId).length;

  const confirmDelete = async () => {
    try {
      await deleteCategory(user.uid, deleting.id);
      toast.success('Categoria excluída.');
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  return (
    <>
      <PageHeader
        title="Categorias"
        description="Organize seus certificados por área, tipo ou instituição."
        actions={<Button icon={Plus} onClick={() => setEditing('new')}>Nova categoria</Button>}
      />
      {error && <Alert>{error}</Alert>}

      {categories.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="Nenhuma categoria"
          description="Crie categorias como “Graduação”, “Idiomas” ou “Cursos online”."
          action={<Button icon={Plus} onClick={() => setEditing('new')}>Criar categoria</Button>}
        />
      ) : (
        <ul className="category-grid">
          {categories.map((cat) => {
            const count = countFor(cat.id);
            return (
              <li key={cat.id} className="category-card" style={{ '--accent': cat.color }}>
                <Link to={`/certificados?categoria=${cat.id}`} className="category-card__main">
                  <span className="category-card__dot" aria-hidden="true" />
                  <span>
                    <strong>{cat.name}</strong>
                    <span className="muted small"> {count} certificado(s)</span>
                  </span>
                </Link>
                <div className="category-card__actions">
                  <button type="button" className="icon-button" onClick={() => setEditing(cat)} aria-label={`Editar ${cat.name}`} title="Editar">
                    <Pencil size={16} />
                  </button>
                  <button type="button" className="icon-button icon-button--danger" onClick={() => setDeleting(cat)} aria-label={`Excluir ${cat.name}`} title="Excluir">
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing && (
        <CategoryDialog
          open
          uid={user.uid}
          category={editing === 'new' ? null : editing}
          existingNames={categories.map((c) => c.name)}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Excluir categoria"
        message={deleting ? `A categoria "${deleting.name}" será excluída. ${countFor(deleting.id)} certificado(s) ficarão sem categoria — nenhum arquivo será apagado.` : ''}
        confirmLabel="Excluir"
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
