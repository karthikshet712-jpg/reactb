import { Link, useNavigate } from 'react-router-dom';
import { Building2, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ onToggleSidebar, sidebarOpen, showSidebarToggle = true }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="top-navbar">
      <div className="navbar-left">
        {showSidebarToggle && (
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={sidebarOpen}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        )}

        <Link
          to={user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
          className="brand-logo"
        >
          <span className="brand-icon" aria-hidden="true">
            <Building2 size={18} />
          </span>
          <span>HostelHub</span>
        </Link>
      </div>

      {user && (
        <div className="navbar-right">
          <div className="user-pill">
            <span className="user-avatar" aria-hidden="true">
              {initials}
            </span>
            <div className="user-meta">
              <span className="user-name">{user.name}</span>
              <span className="user-role">
                {user.role === 'admin' ? 'Warden / Admin' : 'Student'}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleLogout}
            aria-label="Log out"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </header>
  );
};

export default Navbar;
