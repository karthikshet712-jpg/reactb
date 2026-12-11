import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Login = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (!formData.password) {
      nextErrors.password = 'Password is required';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await login(formData);
      showToast(`Welcome back, ${user.name}!`, 'success');
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard', {
        replace: true,
      });
    } catch (err) {
      const message =
        err.response?.data?.message || 'Unable to log in. Please check your credentials.';
      setServerError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email, password) => {
    setFormData({ email, password });
    setErrors({});
    setServerError('');
  };

  return (
    <div className="auth-page">
      <nav className="landing-nav">
        <div className="container landing-nav-inner">
          <Link to="/" className="brand-logo">
            <span className="brand-icon" aria-hidden="true">
              <Building2 size={18} />
            </span>
            <span>HostelHub</span>
          </Link>
          <Link to="/register" className="btn btn-outline btn-sm">
            Create Student Account
          </Link>
        </div>
      </nav>

      <div className="auth-container">
        <div className="auth-card">
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>Sign in to HostelHub</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: '1.5rem' }}>
            Access your student or warden dashboard.
          </p>

          {serverError && (
            <div
              role="alert"
              style={{
                background: 'var(--status-rejected-bg)',
                color: 'var(--status-rejected-text)',
                border: '1px solid var(--status-rejected-border)',
                padding: '0.75rem 0.9rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                marginBottom: '1rem',
              }}
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                Email Address <span className="required-mark">*</span>
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                placeholder="you@hostelhub.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password <span className="required-mark">*</span>
              </label>
              <div className="password-input-wrap">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.5rem' }}
              disabled={submitting}
            >
              <LogIn size={18} />
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          <div className="demo-box">
            <strong>Quick Demo Credentials</strong>
            <div className="demo-box-actions">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fillDemo('student1@hostelhub.com', 'Student@123')}
              >
                Use Student Demo
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fillDemo('admin@hostelhub.com', 'Admin@123')}
              >
                Use Warden / Admin Demo
              </button>
            </div>
          </div>

          <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            New student at the hostel?{' '}
            <Link to="/register" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
