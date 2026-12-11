import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Search } from 'lucide-react';
import api from '../api/axios';
import ComplaintCard from '../components/ComplaintCard';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import { useToast } from '../context/ToastContext';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
} from '../utils/constants';

const MyComplaints = () => {
  const { showToast } = useToast();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [category, setCategory] = useState('All');
  const [priority, setPriority] = useState('All');

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (status !== 'All') params.status = status;
      if (category !== 'All') params.category = category;
      if (priority !== 'All') params.priority = priority;
      if (search.trim()) params.search = search.trim();

      const { data } = await api.get('/complaints/mine', { params });
      setComplaints(data.complaints || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load complaints', 'error');
    } finally {
      setLoading(false);
    }
  }, [status, category, priority, search, showToast]);

  useEffect(() => {
    const timer = setTimeout(fetchComplaints, 250);
    return () => clearTimeout(timer);
  }, [fetchComplaints]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Complaints</h1>
          <p className="page-subtitle">
            Track status updates, edit pending tickets, or leave feedback after resolution.
          </p>
        </div>
        <Link to="/student/new-complaint" className="btn btn-primary">
          <PlusCircle size={18} />
          <span>New Complaint</span>
        </Link>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search size={17} />
          <input
            type="search"
            className="form-control"
            placeholder="Search by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search my complaints"
          />
        </div>

        <select
          className="form-control"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          {COMPLAINT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          className="form-control"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          {COMPLAINT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          className="form-control"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="All">All Priorities</option>
          {COMPLAINT_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loader text="Fetching your complaints..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          title="No matching complaints"
          description="Try clearing your filters or raise a new complaint if you have an issue to report."
          action={
            <Link to="/student/new-complaint" className="btn btn-primary">
              Raise a Complaint
            </Link>
          }
        />
      ) : (
        <div className="complaints-grid">
          {complaints.map((complaint) => (
            <ComplaintCard key={complaint._id} complaint={complaint} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyComplaints;
