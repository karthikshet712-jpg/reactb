import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { HOSTEL_BLOCKS } from '../utils/constants';

const Register = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    rollNumber: '',
    hostelBlock: 'Block A',
    roomNumber: '',
    phone: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (formData.name.trim().length < 2) next.name = 'Full name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) next.email = 'Valid email is required';
    if (formData.password.length < 6) next.password = 'Password must be at least 6 characters';
    if (formData.confirmPassword !== formData.password) {
      next.confirmPassword = 'Passwords do not match';
    }
    if (!formData.rollNumber.trim()) next.rollNumber = 'Roll number is required';
    if (!formData.hostelBlock.trim()) next.hostelBlock = 'Hostel block is required';
    if (!formData.roomNumber.trim()) next.roomNumber = 'Room number is required';
    setErrors(next);
    return Object.keys(next).length === 0;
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
      const { confirmPassword, ...payload } = formData;
      const user = await register(payload);
      showToast(`Account created! Welcome, ${user.name}.`, 'success');
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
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
          <Link to="/login" className="btn btn-outline btn-sm">
            Already Registered? Sign In
          </Link>
        </div>
      </nav>

      <div className="auth-container">
        <div className="auth-card wide">
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>Student Registration</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: '1.5rem' }}>
            Create your HostelHub account to submit and track room or hostel issues.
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
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-name" className="form-label">
                  Full Name <span className="required-mark">*</span>
                </label>
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                  placeholder="e.g. Aarav Sharma"
                  value={formData.name}
                  onChange={handleChange}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="reg-email" className="form-label">
                  Email Address <span className="required-mark">*</span>
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                  placeholder="student@college.edu"
                  value={formData.email}
                  onChange={handleChange}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-roll" className="form-label">
                  Roll Number <span className="required-mark">*</span>
                </label>
                <input
                  id="reg-roll"
                  name="rollNumber"
                  type="text"
                  className={`form-control ${errors.rollNumber ? 'is-invalid' : ''}`}
                  placeholder="e.g. CS23B014"
                  value={formData.rollNumber}
                  onChange={handleChange}
                />
                {errors.rollNumber && <span className="form-error">{errors.rollNumber}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="reg-phone" className="form-label">
                  Phone Number
                </label>
                <input
                  id="reg-phone"
                  name="phone"
                  type="tel"
                  className="form-control"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-block" className="form-label">
                  Hostel Block <span className="required-mark">*</span>
                </label>
                <select
                  id="reg-block"
                  name="hostelBlock"
                  className={`form-control ${errors.hostelBlock ? 'is-invalid' : ''}`}
                  value={formData.hostelBlock}
                  onChange={handleChange}
                >
                  {HOSTEL_BLOCKS.map((block) => (
                    <option key={block} value={block}>
                      {block}
                    </option>
                  ))}
                </select>
                {errors.hostelBlock && <span className="form-error">{errors.hostelBlock}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="reg-room" className="form-label">
                  Room Number <span className="required-mark">*</span>
                </label>
                <input
                  id="reg-room"
                  name="roomNumber"
                  type="text"
                  className={`form-control ${errors.roomNumber ? 'is-invalid' : ''}`}
                  placeholder="e.g. 204"
                  value={formData.roomNumber}
                  onChange={handleChange}
                />
                {errors.roomNumber && <span className="form-error">{errors.roomNumber}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-password" className="form-label">
                  Password <span className="required-mark">*</span>
                </label>
                <div className="password-input-wrap">
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                    placeholder="Min. 6 characters"
                    value={formData.password}
                    onChange={handleChange}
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

              <div className="form-group">
                <label htmlFor="reg-confirm" className="form-label">
                  Confirm Password <span className="required-mark">*</span>
                </label>
                <input
                  id="reg-confirm"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
                {errors.confirmPassword && (
                  <span className="form-error">{errors.confirmPassword}</span>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.5rem' }}
              disabled={submitting}
            >
              <UserPlus size={18} />
              <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
