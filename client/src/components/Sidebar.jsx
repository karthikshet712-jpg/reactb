import { NavLink } from 'react-router-dom';
import {
  ClipboardList,
  LayoutDashboard,
  PlusCircle,
  Users,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  const studentLinks = [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/new-complaint', label: 'New Complaint', icon: PlusCircle },
    { to: '/student/complaints', label: 'My Complaints', icon: ClipboardList },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/complaints', label: 'Manage Complaints', icon: Wrench },
    { to: '/admin/staff', label: 'Manage Staff', icon: Users },
  ];

  const links = user?.role === 'admin' ? adminLinks : studentLinks;

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Sidebar Navigation">
        <div>
          <p className="sidebar-section-label">
            {user?.role === 'admin' ? 'Administration' : 'Student Portal'}
          </p>
          <nav className="sidebar-nav">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-profile-card">
            <strong>{user?.name}</strong>
            <div>{user?.email}</div>
            {user?.role === 'student' && (user?.hostelBlock || user?.roomNumber) && (
              <div style={{ marginTop: '0.25rem', color: '#99f6e4' }}>
                {user.hostelBlock || 'Block —'} • Room {user.roomNumber || '—'}
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
