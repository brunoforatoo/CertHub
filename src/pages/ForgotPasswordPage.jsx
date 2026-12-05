import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { resetPassword } from '../services/auth';
import { getErrorMessage } from '../utils/errors';
import { validateEmail } from '../utils/validation';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import Field from '../components/ui/Field';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';

export default function ForgotPasswordPage() {
  useDocumentTitle('Recuperar senha');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!validateEmail(email)) return setError('Informe um e-mail válido.');
    setBusy(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      // Não revela se o e-mail existe ou não.
      if (err.code === 'auth/user-not-found') setSent(true);
      else setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1 className="auth-title">Recuperar senha</h1>
      {sent ? (
        <Alert tone="success">
          Se existir uma conta para <strong>{email}</strong>, você receberá um e-mail com instruções para redefinir a senha.
        </Alert>
      ) : (
        <>
          <p className="muted auth-subtitle">Enviaremos um link de redefinição para seu e-mail.</p>
          {error && <Alert>{error}</Alert>}
          <form onSubmit={handleSubmit} className="form" noValidate>
            <Field label="E-mail" hideLabel>
              {(props) => <input {...props} type="email" autoComplete="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />}
            </Field>
            <Button type="submit" icon={Mail} loading={busy} className="btn--block">Enviar link</Button>
          </form>
        </>
      )}
      <p className="auth-footer"><Link to="/login" className="link">Voltar para o login</Link></p>
    </>
  );
}
