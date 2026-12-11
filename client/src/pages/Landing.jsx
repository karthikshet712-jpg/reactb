import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Landing = () => {
  const { isAuthenticated, user } = useAuth();
  const dashboardPath =
    user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard';

  return (
    <div>
      <nav className="landing-nav">
        <div className="container landing-nav-inner">
          <Link to="/" className="brand-logo">
            <span className="brand-icon" aria-hidden="true">
              <Building2 size={18} />
            </span>
            <span>HostelHub</span>
          </Link>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {isAuthenticated ? (
              <Link to={dashboardPath} className="btn btn-primary">
                Go to Dashboard
                <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="hero-badge">
              <ShieldCheck size={16} />
              Smart Hostel Complaint Management System
            </div>
            <h1 className="hero-title">
              Report hostel issues in seconds. Track fixes in real time.
            </h1>
            <p className="hero-subtitle">
              HostelHub connects hostel residents, wardens, and maintenance teams on one
              transparent platform—covering electrical, plumbing, Wi-Fi, furniture,
              cleaning, mess, and security requests.
            </p>
            <div className="hero-actions">
              {isAuthenticated ? (
                <Link to={dashboardPath} className="btn btn-accent btn-lg">
                  Open My Portal
                  <ArrowRight size={18} />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-accent btn-lg">
                    Get Started as Student
                    <ArrowRight size={18} />
                  </Link>
                  <Link
                    to="/login"
                    className="btn btn-outline btn-lg"
                    style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="hero-preview-card" aria-label="Live complaint status preview">
            <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: '#e0e7ff' }}>
              Live Ticket Workflow Preview
            </div>
            <div className="hero-preview-row">
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                  Ceiling fan sparking in Room 204
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  Electrical • Assigned to Suresh Kumar
                </div>
              </div>
              <span className="badge status-in-progress">In Progress</span>
            </div>
            <div className="hero-preview-row">
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                  Wi-Fi drops in Block B Wing
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  Wi-Fi/Internet • Rated 5/5 by Priya
                </div>
              </div>
              <span className="badge status-resolved">Resolved</span>
            </div>
            <div className="hero-preview-row">
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                  Leaking washbasin pipe on Floor 2
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  Plumbing • Priority: Urgent
                </div>
              </div>
              <span className="badge status-assigned">Assigned</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="section-heading">
            <h2>Built for Peaceful Campus Living</h2>
            <p>
              No more lost paper registers or unanswered phone calls—every complaint has a
              clear owner, priority, and timeline.
            </p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <ClipboardCheck size={22} />
              </div>
              <h3 style={{ marginBottom: '0.5rem' }}>Instant Complaint Logging</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                Students submit categorized tickets with room details, urgency level, and
                optional photo evidence in under a minute.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <Wrench size={22} />
              </div>
              <h3 style={{ marginBottom: '0.5rem' }}>Smart Staff Assignment</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                Wardens filter issues by block, priority, or category and assign the right
                available electrician, plumber, or technician.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <BellRing size={22} />
              </div>
              <h3 style={{ marginBottom: '0.5rem' }}>Transparent Timeline & Rating</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                Every status change is recorded with warden remarks. Once resolved, students
                rate the fix quality to keep standards high.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block alt">
        <div className="container">
          <div className="section-heading">
            <h2>How It Works in 3 Simple Steps</h2>
            <p>From raising an issue to verified resolution.</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="step-number">1</div>
              <h3 style={{ marginBottom: '0.45rem' }}>Raise a Complaint</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                Log in with your student account, choose a category & priority, and attach a
                photo if needed. Edit or withdraw while still Pending.
              </p>
            </div>
            <div className="feature-card">
              <div className="step-number">2</div>
              <h3 style={{ marginBottom: '0.45rem' }}>Warden Assigns Staff</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                The hostel warden reviews incoming tickets, dispatches maintenance staff,
                and updates progress notes along the way.
              </p>
            </div>
            <div className="feature-card">
              <div className="step-number">3</div>
              <h3 style={{ marginBottom: '0.45rem' }}>Resolved & Verified</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                Watch your status timeline turn green when fixed, then submit a 1–5 star
                rating and feedback on the service.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={16} color="var(--color-accent)" />
          <span>HostelHub – Smart Hostel Complaint Management System</span>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
