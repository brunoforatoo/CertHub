import { Outlet } from 'react-router-dom';
import Logo from './Logo';

export default function AuthLayout() {
  return (
    <div className="auth-layout">
      <div className="auth-card">
        <div className="auth-card__logo"><Logo /></div>
        <Outlet />
      </div>
      <p className="auth-layout__tagline muted">Seus certificados, diplomas e documentos em um só lugar.</p>
    </div>
  );
}
