import { Link, Outlet } from 'react-router-dom';
import Logo from './Logo';

export default function AuthLayout() {
  return (
    <div className="auth-layout">
      <Link to="/login" className="auth-layout__logo" aria-label="CertHub"><Logo /></Link>
      <div className="auth-card">
        <Outlet />
      </div>
      <p className="auth-layout__tagline muted">Seus certificados, diplomas e documentos em um só lugar.</p>
    </div>
  );
}
