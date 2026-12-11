import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import api from '../api/axios';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  HOSTEL_BLOCKS,
  formatDate,
} from '../utils/constants';

const ManageComplaints = () => {
  const { showToast } = useToast();

  const [complaints, setComplaints] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & pagination
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [category, setCategory] = useState('All');
  const [priority, setPriority] = useState('All');
  const [block, setBlock] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 8 });

  // Action Modal state
  const [activeComplaint, setActiveComplaint] = useState(null);
  const [modalStaffId, setModalStaffId] = useState('');
  const [modalStatus, setModalStatus] = useState('');
  const [modalRemarks, setModalRemarks] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchStaff = useCallback(async () => {
    try {
      const { data } = await api.get('/staff');
      setStaffList(data.staff || []);
    } catch {
      // Non-fatal if empty
    }
  }, []);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 8 };
      if (status !== 'All') params.status = status;
      if (category !== 'All') params.category = category;
      if (priority !== 'All') params.priority = priority;
      if (block !== 'All') params.block = block;
      if (search.trim()) params.search = search.trim();

      const { data } = await api.get('/complaints', { params });
      setComplaints(data.complaints || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1, limit: 8 });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load complaints', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, status, category, priority, block, search, showToast]);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  useEffect(() => {
    const timer = setTimeout(fetchComplaints, 250);
    return () => clearTimeout(timer);
  }, [fetchComplaints]);

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  const openManageModal = (complaint) => {
    setActiveComplaint(complaint);
    setModalStaffId(complaint.assignedTo?._id || '');
    setModalStatus(complaint.status);
    setModalRemarks(complaint.adminRemarks || '');
  };

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    if (!activeComplaint) return;

    setSaving(true);
    try {
      let updated = activeComplaint;
      const currentStaffId = activeComplaint.assignedTo?._id || '';

      // 1. Assign staff if changed
      if (modalStaffId && modalStaffId !== currentStaffId) {
        const assignRes = await api.patch(`/complaints/${activeComplaint._id}/assign`, {
          staffId: modalStaffId,
        });
        updated = assignRes.data.complaint;
      }

      // 2. Update status or remarks if changed
      const statusChanged = modalStatus !== updated.status;
      const remarksChanged = modalRemarks.trim() !== (updated.adminRemarks || '').trim();
      if (statusChanged || remarksChanged) {
        const statusRes = await api.patch(`/complaints/${activeComplaint._id}/status`, {
          status: modalStatus,
          remarks: modalRemarks,
        });
        updated = statusRes.data.complaint;
      }

      setComplaints((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      setActiveComplaint(null);
      showToast('Complaint updated successfully', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save changes', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Complaints</h1>
          <p className="page-subtitle">
            Filter tickets, dispatch maintenance staff, and record resolution remarks.
          </p>
        </div>
      </div>

      <div className="filter-bar admin-filters">
        <div className="search-input-wrap">
          <Search size={17} />
          <input
            type="search"
            className="form-control"
            placeholder="Search title, room, student..."
            value={search}
            onChange={handleFilterChange(setSearch)}
            aria-label="Search complaints"
          />
        </div>

        <select
          className="form-control"
          value={status}
          onChange={handleFilterChange(setStatus)}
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
          onChange={handleFilterChange(setCategory)}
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
          onChange={handleFilterChange(setPriority)}
          aria-label="Filter by priority"
        >
          <option value="All">All Priorities</option>
          {COMPLAINT_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          className="form-control"
          value={block}
          onChange={handleFilterChange(setBlock)}
          aria-label="Filter by block"
        >
          <option value="All">All Blocks</option>
          {HOSTEL_BLOCKS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loader text="Loading complaints..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          title="No complaints match your filters"
          description="Try resetting one or more filters to view other hostel complaints."
        />
      ) : (
        <>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Complaint</th>
                  <th>Student & Location</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned Staff</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <div style={{ fontWeight: 600, maxWidth: '240px' }}>{c.title}</div>
                    </td>
                    <td>
                      <div>{c.student?.name || 'Student'}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {c.hostelBlock} • Room {c.roomNumber}
                      </div>
                    </td>
                    <td>{c.category}</td>
                    <td>
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td>
                      <StatusBadge status={c.status} />
                    </td>
                    <td>
                      {c.assignedTo ? (
                        <div>
                          <div style={{ fontWeight: 500 }}>{c.assignedTo.name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {c.assignedTo.specialization}
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>
                      )}
                    </td>
                    <td>{formatDate(c.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.45rem' }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => openManageModal(c)}
                        >
                          <SlidersHorizontal size={14} />
                          <span>Update</span>
                        </button>
                        <Link
                          to={`/complaints/${c._id}`}
                          className="btn btn-outline btn-sm"
                          aria-label={`View ${c.title}`}
                        >
                          <Eye size={14} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Showing page {pagination.page} of {pagination.pages} ({pagination.total} total)
            </span>
            <div className="pagination-controls">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={16} />
                <span>Previous</span>
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={pagination.page >= pagination.pages}
                onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}

      <Modal
        isOpen={Boolean(activeComplaint)}
        onClose={() => setActiveComplaint(null)}
        title="Assign Staff & Update Status"
      >
        {activeComplaint && (
          <form onSubmit={handleSaveChanges}>
            <div
              style={{
                background: 'var(--bg-subtle)',
                padding: '0.85rem',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1rem',
              }}
            >
              <div style={{ fontWeight: 600 }}>{activeComplaint.title}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {activeComplaint.student?.name} • {activeComplaint.hostelBlock} Room{' '}
                {activeComplaint.roomNumber}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="modal-staff" className="form-label">
                Assign Maintenance Staff
              </label>
              <select
                id="modal-staff"
                className="form-control"
                value={modalStaffId}
                onChange={(e) => {
                  setModalStaffId(e.target.value);
                  if (e.target.value && modalStatus === 'Pending') {
                    setModalStatus('Assigned');
                  }
                }}
                disabled={
                  activeComplaint.status === 'Resolved' ||
                  activeComplaint.status === 'Rejected'
                }
              >
                <option value="">-- Unassigned --</option>
                {staffList.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.specialization}){s.isAvailable ? '' : ' [Unavailable]'}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="modal-status" className="form-label">
                Complaint Status
              </label>
              <select
                id="modal-status"
                className="form-control"
                value={modalStatus}
                onChange={(e) => setModalStatus(e.target.value)}
              >
                {COMPLAINT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="modal-remarks" className="form-label">
                Warden Remarks
              </label>
              <textarea
                id="modal-remarks"
                className="form-control"
                placeholder="Add instructions or resolution notes..."
                value={modalRemarks}
                onChange={(e) => setModalRemarks(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setActiveComplaint(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Update'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default ManageComplaints;
