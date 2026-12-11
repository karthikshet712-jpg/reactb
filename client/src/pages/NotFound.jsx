import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NotFound = () => {
  const { isAuthenticated, user } = useAuth();
  const homePath = !isAuthenticated
    ? '/'
    : user?.role === 'admin'
      ? '/admin/dashboard'
      : '/student/dashboard';

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '2rem',
        textAlign: 'center',
      }}
    >
      <div className="card" style={{ maxWidth: '460px', padding: '2.5rem' }}>
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '4rem',
            fontWeight: 700,
            color: 'var(--color-primary)',
            lineHeight: 1,
            marginBottom: '0.75rem',
          }}
        >
          404
        </div>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Page Not Found</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to={homePath} className="btn btn-primary">
          <Home size={18} />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
