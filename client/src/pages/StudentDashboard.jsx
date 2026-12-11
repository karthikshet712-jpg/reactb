import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  PlusCircle,
  Wrench,
} from 'lucide-react';
import api from '../api/axios';
import ComplaintCard from '../components/ComplaintCard';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const StudentDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const { data } = await api.get('/complaints/mine');
        setComplaints(data.complaints || []);
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to load dashboard', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchComplaints();
  }, [showToast]);

  const total = complaints.length;
  const pending = complaints.filter((c) => c.status === 'Pending').length;
  const inProgress = complaints.filter(
    (c) => c.status === 'In Progress' || c.status === 'Assigned'
  ).length;
  const resolved = complaints.filter((c) => c.status === 'Resolved').length;

  const recentComplaints = complaints.slice(0, 6);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name}</h1>
          <p className="page-subtitle">
            {user?.hostelBlock || 'Hostel'} • Room {user?.roomNumber || '—'}
            {user?.rollNumber ? ` • Roll ${user.rollNumber}` : ''}
          </p>
        </div>
        <Link to="/student/new-complaint" className="btn btn-primary">
          <PlusCircle size={18} />
          <span>Raise a Complaint</span>
        </Link>
      </div>

      {loading ? (
        <Loader text="Loading your complaints..." />
      ) : (
        <>
          <div className="stats-grid">
            <StatCard
              title="Total"
              value={total}
              subtext="All submitted tickets"
              icon={ClipboardList}
              tone="indigo"
            />
            <StatCard
              title="Pending"
              value={pending}
              subtext="Awaiting warden review"
              icon={Clock}
              tone="amber"
            />
            <StatCard
              title="In Progress"
              value={inProgress}
              subtext="Assigned or being fixed"
              icon={Wrench}
              tone="purple"
            />
            <StatCard
              title="Resolved"
              value={resolved}
              subtext="Completed tickets"
              icon={CheckCircle2}
              tone="green"
            />
          </div>

          <div className="card-header">
            <h2 style={{ fontSize: '1.15rem' }}>Recent Complaints</h2>
            <Link to="/student/complaints" className="btn btn-outline btn-sm">
              View All ({total})
            </Link>
          </div>

          {recentComplaints.length === 0 ? (
            <EmptyState
              title="No complaints submitted yet"
              description="Experiencing a maintenance issue in your room or block? Raise your first complaint and track its progress live."
              action={
                <Link to="/student/new-complaint" className="btn btn-primary">
                  <PlusCircle size={18} />
                  <span>Raise a Complaint</span>
                </Link>
              }
            />
          ) : (
            <div className="complaints-grid">
              {recentComplaints.map((complaint) => (
                <ComplaintCard key={complaint._id} complaint={complaint} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StudentDashboard;
