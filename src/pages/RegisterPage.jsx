import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { register, loginWithGoogle } from '../services/auth';
import { getErrorMessage } from '../utils/errors';
import { validateEmail, validatePassword } from '../utils/validation';
import { LIMITS } from '../utils/constants';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import Field from '../components/ui/Field';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import GoogleButton from '../components/layout/GoogleButton';

export default function RegisterPage() {
  useDocumentTitle('Criar conta');
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(null);
  const { refreshUser } = useAuth();

  const update = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const validate = () => {
    const next = {};
    if (!values.name.trim()) next.name = 'Informe seu nome.';
    if (!validateEmail(values.email)) next.email = 'Informe um e-mail válido.';
    const passwordError = validatePassword(values.password);
    if (passwordError) next.password = passwordError;
    if (values.confirm !== values.password) next.confirm = 'As senhas não conferem.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    if (!validate()) return;
    setBusy('email');
    try {
      await register(values);
      refreshUser(); // reflete o nome definido após a criação da conta
    } catch (err) {
      setFormError(getErrorMessage(err));
      setBusy(null);
    }
  };

  const handleGoogle = async () => {
    setFormError('');
    setBusy('google');
    try {
      await loginWithGoogle();
    } catch (err) {
      setFormError(getErrorMessage(err));
      setBusy(null);
    }
  };

  return (
    <>
      <h1 className="auth-title">Criar conta</h1>
      {formError && <Alert>{formError}</Alert>}
      <form onSubmit={handleSubmit} className="form" noValidate>
        <Field label="Nome" error={errors.name} required hideLabel>
          {(props) => <input {...props} autoComplete="name" placeholder="Nome" maxLength={LIMITS.displayName} value={values.name} onChange={update('name')} />}
        </Field>
        <Field label="E-mail" error={errors.email} required hideLabel>
          {(props) => <input {...props} type="email" autoComplete="email" placeholder="E-mail" value={values.email} onChange={update('email')} />}
        </Field>
        <Field label="Senha" error={errors.password} hint="Mínimo de 8 caracteres, com letras e números." required hideLabel>
          {(props) => <input {...props} type="password" autoComplete="new-password" placeholder="Senha" value={values.password} onChange={update('password')} />}
        </Field>
        <Field label="Confirmar senha" error={errors.confirm} required hideLabel>
          {(props) => <input {...props} type="password" autoComplete="new-password" placeholder="Confirmar senha" value={values.confirm} onChange={update('confirm')} />}
        </Field>
        <Button type="submit" icon={UserPlus} loading={busy === 'email'} disabled={Boolean(busy)} className="btn--block">
          Criar conta
        </Button>
      </form>
      <div className="divider"><span>ou</span></div>
      <GoogleButton onClick={handleGoogle} loading={busy === 'google'} disabled={Boolean(busy)} />
      <p className="auth-footer">
        Já tem uma conta? <Link to="/login" className="link">Entrar</Link>
      </p>
    </>
  );
}
