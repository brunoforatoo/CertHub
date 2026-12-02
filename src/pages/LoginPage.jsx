import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { login, loginWithGoogle } from '../services/auth';
import { getErrorMessage } from '../utils/errors';
import { validateEmail } from '../utils/validation';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import Field from '../components/ui/Field';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import GoogleButton from '../components/layout/GoogleButton';

export default function LoginPage() {
  useDocumentTitle('Entrar');
  const [values, setValues] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(null);

  const update = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!validateEmail(values.email)) return setError('Informe um e-mail válido.');
    if (!values.password) return setError('Informe sua senha.');
    setBusy('email');
    try {
      await login(values);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(null);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setBusy('google');
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(null);
    }
  };

  return (
    <>
      <h1 className="auth-title">Entrar</h1>
      <p className="muted auth-subtitle">Acesse sua coleção de certificados.</p>
      {error && <Alert>{error}</Alert>}
      <form onSubmit={handleSubmit} className="form" noValidate>
        <Field label="E-mail">
          {(props) => <input {...props} type="email" autoComplete="email" value={values.email} onChange={update('email')} />}
        </Field>
        <Field label="Senha">
          {(props) => <input {...props} type="password" autoComplete="current-password" value={values.password} onChange={update('password')} />}
        </Field>
        <div className="form__row-end">
          <Link to="/recuperar-senha" className="link">Esqueci minha senha</Link>
        </div>
        <Button type="submit" icon={LogIn} loading={busy === 'email'} disabled={Boolean(busy)} className="btn--block">
          Entrar
        </Button>
      </form>
      <div className="divider"><span>ou</span></div>
      <GoogleButton onClick={handleGoogle} loading={busy === 'google'} disabled={Boolean(busy)} />
      <p className="auth-footer">
        Não tem conta? <Link to="/cadastro" className="link">Criar conta</Link>
      </p>
    </>
  );
}
