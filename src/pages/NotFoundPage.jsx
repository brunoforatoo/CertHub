import { FileQuestion } from 'lucide-react';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFoundPage({ embedded = false }) {
  useDocumentTitle('Página não encontrada');
  const content = (
    <EmptyState
      icon={FileQuestion}
      title="Não encontrado"
      description="A página ou o documento que você procura não existe ou foi removido."
      action={<Button to="/">Voltar ao início</Button>}
    />
  );
  return embedded ? content : <div className="standalone-page">{content}</div>;
}
