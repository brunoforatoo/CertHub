import { useState } from 'react';
import { KeyRound, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { updateDisplayName, resetPassword } from '../services/auth';
import { getErrorMessage } from '../utils/errors';
import { LIMITS } from '../utils/constants';
import PageHeader from '../components/ui/PageHeader';
import Field from '../components/ui/Field';
import Button from '../components/ui/Button';

export default function SettingsPage() {
  useDocumentTitle('Configurações');
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user.displayName || '');
  const [savingName, setSavingName] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const hasPassword = user.providerData.some((p) => p.providerId === 'password');

  const handleName = async (event) => {
    event.preventDefault();
    if (!name.trim()) return toast.error('Informe um nome.');
    setSavingName(true);
    try {
      await updateDisplayName(user, name);
      refreshUser();
      toast.success('Nome atualizado. Novos links usarão este nome.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingName(false);
    }
  };

  const handleReset = async () => {
    setSendingReset(true);
    try {
      await resetPassword(user.email);
      toast.success(`Enviamos um link de redefinição para ${user.email}.`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSendingReset(false);
    }
  };

  return (
    <div className="narrow">
      <PageHeader title="Configurações" description="Dados da sua conta." />

      <form className="card form" onSubmit={handleName} noValidate>
        <h2 className="section-title">Perfil</h2>
        <Field label="Nome exibido nos compartilhamentos">
          {(p) => <input {...p} maxLength={LIMITS.displayName} value={name} onChange={(e) => setName(e.target.value)} />}
        </Field>
        <Field label="E-mail">
          {(p) => <input {...p} value={user.email || ''} readOnly disabled />}
        </Field>
        <div className="form__actions">
          <Button type="submit" icon={Save} loading={savingName}>Salvar</Button>
        </div>
      </form>

      {hasPassword && (
        <section className="card">
          <h2 className="section-title">Senha</h2>
          <p className="muted">Enviaremos um link para {user.email} para você definir uma nova senha.</p>
          <Button variant="secondary" icon={KeyRound} onClick={handleReset} loading={sendingReset}>Redefinir senha</Button>
        </section>
      )}
    </div>
  );
}
