import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Timer,
} from 'lucide-react';
import api from '../api/axios';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import PriorityBadge from '../components/PriorityBadge';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/constants';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

const AdminDashboard = () => {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/complaints/stats/summary');
        setStats(data.stats);
      } catch (err) {
        showToast(
          err.response?.data?.message || 'Failed to load dashboard statistics',
          'error'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [showToast]);

  if (loading || !stats) {
    return <Loader text="Loading warden analytics..." />;
  }

  const statusLabels = Object.keys(stats.byStatus);
  const statusValues = Object.values(stats.byStatus);

  const statusChartData = {
    labels: statusLabels,
    datasets: [
      {
        data: statusValues,
        backgroundColor: [
          '#f59e0b', // Pending
          '#3b82f6', // Assigned
          '#8b5cf6', // In Progress
          '#22c55e', // Resolved
          '#ef4444', // Rejected
        ],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const categoryChartData = {
    labels: stats.byCategory.map((item) => item.category),
    datasets: [
      {
        label: 'Complaints',
        data: stats.byCategory.map((item) => item.count),
        backgroundColor: '#4f46e5',
        borderRadius: 6,
      },
    ],
  };

  const activeCount =
    (stats.byStatus.Assigned || 0) + (stats.byStatus['In Progress'] || 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Warden Dashboard</h1>
          <p className="page-subtitle">
            Real-time overview of hostel maintenance tickets, resolution speed, and urgent alerts.
          </p>
        </div>
        <Link to="/admin/complaints" className="btn btn-primary">
          Manage All Complaints
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Complaints"
          value={stats.total}
          subtext="Across all hostel blocks"
          icon={ClipboardList}
          tone="indigo"
        />
        <StatCard
          title="Pending Review"
          value={stats.byStatus.Pending || 0}
          subtext={`${activeCount} assigned / in progress`}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Resolved"
          value={stats.byStatus.Resolved || 0}
          subtext={`${stats.byStatus.Rejected || 0} rejected`}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Avg Resolution"
          value={`${stats.avgResolutionHours}h`}
          subtext="Mean turnaround time"
          icon={Timer}
          tone="teal"
        />
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Complaints by Status</h2>
          </div>
          <div className="chart-box">
            <Doughnut
              data={statusChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'bottom' },
                },
              }}
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Complaints by Category</h2>
          </div>
          <div className="chart-box">
            <Bar
              data={categoryChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: { precision: 0 },
                  },
                },
              }}
            />
          </div>
        </div>
      </div>

      <div className="charts-grid">
        {/* Urgent & High Priority Open Complaints */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <AlertTriangle size={18} color="#be123c" />
              <span>Urgent & High Priority Open</span>
            </h2>
            <Link to="/admin/complaints" className="btn btn-ghost btn-sm">
              View All
            </Link>
          </div>
          {stats.urgentComplaints.length === 0 ? (
            <EmptyState
              title="No open high-priority tickets"
              description="All urgent and high-priority complaints have been handled."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {stats.urgentComplaints.map((c) => (
                <Link
                  key={c._id}
                  to={`/complaints/${c._id}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{c.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {c.hostelBlock} • Room {c.roomNumber} • {c.student?.name}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                    <PriorityBadge priority={c.priority} />
                    <StatusBadge status={c.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Latest Complaints */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Latest Complaints</h2>
            <Link to="/admin/complaints" className="btn btn-ghost btn-sm">
              Manage
            </Link>
          </div>
          {stats.recentComplaints.length === 0 ? (
            <EmptyState
              title="No complaints yet"
              description="Submitted student complaints will appear here."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {stats.recentComplaints.map((c) => (
                <Link
                  key={c._id}
                  to={`/complaints/${c._id}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{c.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {c.category} • {c.hostelBlock} ({formatDate(c.createdAt)})
                    </div>
                  </div>
                  <StatusBadge status={c.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
