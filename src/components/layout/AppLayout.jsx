import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileBadge, FolderOpen, Share2, Settings, LogOut, Menu, X, Plus } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { logout } from '../../services/auth';
import Logo from './Logo';
import Button from '../ui/Button';

const NAV_ITEMS = [
  { to: '/', label: 'Painel', icon: LayoutDashboard, end: true },
  { to: '/certificados', label: 'Certificados', icon: FileBadge },
  { to: '/categorias', label: 'Categorias', icon: FolderOpen },
  { to: '/compartilhamentos', label: 'Compartilhamentos', icon: Share2 },
  { to: '/configuracoes', label: 'Configurações', icon: Settings },
];

export default function AppLayout() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch {
      toast.error('Não foi possível sair. Tente novamente.');
    }
  };

  const name = user?.displayName || user?.email || 'Usuário';

  return (
    <div className="app-shell">
      <header className="topbar">
        <button
          type="button"
          className="icon-button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuOpen}
          aria-controls="sidebar"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <Logo />
        <Button to="/certificados/novo" size="sm" icon={Plus} aria-label="Novo certificado" />
      </header>

      {menuOpen && <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} />}

      <aside id="sidebar" className={`sidebar ${menuOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__brand"><Logo /></div>
        <Button to="/certificados/novo" icon={Plus} className="sidebar__cta">Novo certificado</Button>
        <nav aria-label="Navegação principal">
          <ul className="nav-list">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}>
                  <Icon size={18} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="sidebar__footer">
          <div className="user-chip" title={user?.email || ''}>
            <span className="avatar" aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
            <span className="user-chip__name">{name}</span>
          </div>
          <button type="button" className="nav-link" onClick={handleLogout}>
            <LogOut size={18} aria-hidden="true" />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      <main className="main-content" id="conteudo">
        <div className="main-content__inner">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
