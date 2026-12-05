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
  const [values, setValues] = useState({ email: '', password: '', remember: true });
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
      await loginWithGoogle({ remember: values.remember });
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(null);
    }
  };

  return (
    <>
      <h1 className="auth-title">Entrar</h1>
      {error && <Alert>{error}</Alert>}
      <form onSubmit={handleSubmit} className="form" noValidate>
        <Field label="E-mail" hideLabel>
          {(props) => <input {...props} type="email" autoComplete="email" placeholder="E-mail" value={values.email} onChange={update('email')} />}
        </Field>
        <Field label="Senha" hideLabel>
          {(props) => <input {...props} type="password" autoComplete="current-password" placeholder="Senha" value={values.password} onChange={update('password')} />}
        </Field>
        <div className="auth-options">
          <label className="checkbox">
            <input
              type="checkbox"
              checked={values.remember}
              onChange={(e) => setValues((v) => ({ ...v, remember: e.target.checked }))}
            />
            <span>Lembrar de mim</span>
          </label>
          <Link to="/recuperar-senha" className="link">Esqueceu a senha?</Link>
        </div>
        <Button type="submit" icon={LogIn} loading={busy === 'email'} disabled={Boolean(busy)} className="btn--block">
          Entrar
        </Button>
      </form>
      <div className="divider"><span>ou</span></div>
      <GoogleButton onClick={handleGoogle} loading={busy === 'google'} disabled={Boolean(busy)} />
      <p className="auth-footer">
        Não tem uma conta? <Link to="/cadastro" className="link">Cadastre-se</Link>
      </p>
    </>
  );
}
