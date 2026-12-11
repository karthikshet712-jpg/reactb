import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Edit3,
  MapPin,
  MessageSquare,
  Phone,
  Star,
  Tag,
  Trash2,
  User,
  UserCheck,
} from 'lucide-react';
import api from '../api/axios';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  API_ORIGIN,
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  HOSTEL_BLOCKS,
  formatDateTime,
} from '../utils/constants';

const ComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [complaint, setComplaint] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit modal (Student, Pending)
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    category: '',
    priority: '',
    hostelBlock: '',
    roomNumber: '',
    description: '',
  });
  const [editSaving, setEditSaving] = useState(false);

  // Delete modal (Student, Pending)
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Feedback form (Student, Resolved)
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [feedbackSaving, setFeedbackSaving] = useState(false);

  // Admin quick controls
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [nextStatus, setNextStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [adminUpdating, setAdminUpdating] = useState(false);

  const fetchComplaint = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/complaints/${id}`);
      const c = data.complaint;
      setComplaint(c);
      setEditForm({
        title: c.title,
        category: c.category,
        priority: c.priority,
        hostelBlock: c.hostelBlock,
        roomNumber: c.roomNumber,
        description: c.description,
      });
      setRating(c.rating || 5);
      setFeedback(c.feedback || '');
      setSelectedStaffId(c.assignedTo?._id || '');
      setNextStatus(c.status);
      setRemarks(c.adminRemarks || '');

      if (user?.role === 'admin') {
        const staffRes = await api.get('/staff');
        setStaffList(staffRes.data.staff || []);
      }
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Unable to load complaint details',
        'error'
      );
      navigate(-1);
    } finally {
      setLoading(false);
    }
  }, [id, navigate, showToast, user?.role]);

  useEffect(() => {
    fetchComplaint();
  }, [fetchComplaint]);

  const handleEditSave = async (e) => {
    e.preventDefault();
    setEditSaving(true);
    try {
      const { data } = await api.put(`/complaints/${id}`, editForm);
      setComplaint(data.complaint);
      setEditOpen(false);
      showToast('Complaint updated successfully', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update complaint', 'error');
    } finally {
      setEditSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/complaints/${id}`);
      showToast('Complaint deleted', 'success');
      navigate('/student/complaints', { replace: true });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete complaint', 'error');
      setDeleting(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setFeedbackSaving(true);
    try {
      const { data } = await api.post(`/complaints/${id}/feedback`, {
        rating,
        feedback,
      });
      setComplaint(data.complaint);
      showToast('Thank you for your feedback!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit feedback', 'error');
    } finally {
      setFeedbackSaving(false);
    }
  };

  const handleAssignStaff = async () => {
    if (!selectedStaffId) {
      showToast('Please select a staff member', 'error');
      return;
    }
    setAdminUpdating(true);
    try {
      const { data } = await api.patch(`/complaints/${id}/assign`, {
        staffId: selectedStaffId,
      });
      setComplaint(data.complaint);
      setNextStatus(data.complaint.status);
      showToast('Staff assigned successfully', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to assign staff', 'error');
    } finally {
      setAdminUpdating(false);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setAdminUpdating(true);
    try {
      const { data } = await api.patch(`/complaints/${id}/status`, {
        status: nextStatus,
        remarks,
      });
      setComplaint(data.complaint);
      showToast(`Status updated to ${nextStatus}`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update status', 'error');
    } finally {
      setAdminUpdating(false);
    }
  };

  if (loading || !complaint) {
    return <Loader text="Loading complaint details..." />;
  }

  const isStudentOwner =
    user?.role === 'student' &&
    complaint.student?._id === user?._id;
  const canEditOrDelete = isStudentOwner && complaint.status === 'Pending';

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
          <div>
            <h1 className="page-title">{complaint.title}</h1>
            <p className="page-subtitle">
              Ticket #{complaint._id.slice(-6).toUpperCase()} • Submitted{' '}
              {formatDateTime(complaint.createdAt)}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <PriorityBadge priority={complaint.priority} />
          <StatusBadge status={complaint.status} />
          {canEditOrDelete && (
            <>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setEditOpen(true)}
              >
                <Edit3 size={15} />
                <span>Edit</span>
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 size={15} />
                <span>Delete</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="details-grid">
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: '0.75rem' }}>
              Issue Description
            </h2>
            <p style={{ color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
              {complaint.description}
            </p>

            <div className="complaint-card-meta" style={{ marginTop: '1.15rem' }}>
              <span className="meta-item">
                <Tag size={15} />
                {complaint.category}
              </span>
              <span className="meta-item">
                <MapPin size={15} />
                {complaint.hostelBlock} • Room {complaint.roomNumber}
              </span>
              <span className="meta-item">
                <Calendar size={15} />
                Updated {formatDateTime(complaint.updatedAt)}
              </span>
            </div>

            {complaint.image && (
              <div style={{ marginTop: '1.25rem' }}>
                <div className="form-label" style={{ marginBottom: '0.4rem' }}>
                  Attached Photo
                </div>
                <img
                  src={`${API_ORIGIN}${complaint.image}`}
                  alt="Complaint evidence"
                  className="complaint-image-preview"
                />
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="card-title" style={{ marginBottom: '1rem' }}>
              Status Timeline
            </h2>
            <div className="timeline">
              {(complaint.statusHistory || []).map((entry, idx) => {
                const dotClass =
                  entry.status === 'Resolved'
                    ? 'resolved'
                    : entry.status === 'Rejected'
                      ? 'rejected'
                      : '';
                return (
                  <div key={`${entry.status}-${idx}`} className="timeline-item">
                    <span className={`timeline-dot ${dotClass}`} aria-hidden="true" />
                    <div className="timeline-header">
                      <StatusBadge status={entry.status} />
                      <span className="timeline-time">
                        {formatDateTime(entry.changedAt)}
                      </span>
                    </div>
                    {entry.note && <p className="timeline-note">{entry.note}</p>}
                  </div>
                );
              })}
            </div>
          </div>

          {isStudentOwner && complaint.status === 'Resolved' && (
            <div className="card">
              <h2 className="card-title" style={{ marginBottom: '0.35rem' }}>
                Resolution Feedback & Rating
              </h2>
              <p className="page-subtitle" style={{ marginBottom: '1rem' }}>
                {complaint.rating
                  ? 'You can update your feedback below if needed.'
                  : 'Let the warden know how satisfied you are with the resolution.'}
              </p>

              <form onSubmit={handleFeedbackSubmit}>
                <div className="form-group">
                  <span className="form-label">Service Rating</span>
                  <div className="star-rating" role="radiogroup" aria-label="Rating out of 5">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        className={`star-btn ${num <= rating ? 'active' : ''}`}
                        onClick={() => setRating(num)}
                        aria-label={`Rate ${num} star${num > 1 ? 's' : ''}`}
                      >
                        <Star
                          size={26}
                          fill={num <= rating ? 'currentColor' : 'none'}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="feedback-text" className="form-label">
                    Comments (Optional)
                  </label>
                  <textarea
                    id="feedback-text"
                    className="form-control"
                    placeholder="Share your experience with the repair quality and timeliness..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-accent"
                  disabled={feedbackSaving}
                >
                  {feedbackSaving
                    ? 'Submitting...'
                    : complaint.rating
                      ? 'Update Feedback'
                      : 'Submit Feedback'}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: '0.85rem' }}>
              Student Information
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
              <div className="meta-item">
                <User size={16} />
                <strong>{complaint.student?.name}</strong>
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>
                Email: {complaint.student?.email}
              </div>
              {complaint.student?.rollNumber && (
                <div style={{ color: 'var(--text-secondary)' }}>
                  Roll No: {complaint.student.rollNumber}
                </div>
              )}
              {complaint.student?.phone && (
                <div style={{ color: 'var(--text-secondary)' }}>
                  Phone: {complaint.student.phone}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <h2 className="card-title" style={{ marginBottom: '0.85rem' }}>
              Assigned Maintenance Staff
            </h2>
            {complaint.assignedTo ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
                <div className="meta-item">
                  <UserCheck size={16} color="var(--color-accent-dark)" />
                  <strong>{complaint.assignedTo.name}</strong>
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  Specialization: {complaint.assignedTo.specialization}
                </div>
                <div className="meta-item" style={{ color: 'var(--text-secondary)' }}>
                  <Phone size={14} />
                  {complaint.assignedTo.phone}
                </div>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No maintenance staff assigned yet.
              </p>
            )}
          </div>

          <div className="card">
            <h2 className="card-title" style={{ marginBottom: '0.65rem' }}>
              Warden Remarks
            </h2>
            {complaint.adminRemarks ? (
              <div style={{ display: 'flex', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                <MessageSquare size={18} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--color-primary)' }} />
                <span>{complaint.adminRemarks}</span>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No remarks added yet.
              </p>
            )}
          </div>

          {user?.role === 'admin' && (
            <div className="card">
              <h2 className="card-title" style={{ marginBottom: '1rem' }}>
                Warden Actions
              </h2>

              <div className="form-group">
                <label htmlFor="detail-assign-staff" className="form-label">
                  Assign Maintenance Staff
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <select
                    id="detail-assign-staff"
                    className="form-control"
                    value={selectedStaffId}
                    onChange={(e) => setSelectedStaffId(e.target.value)}
                    disabled={
                      complaint.status === 'Resolved' ||
                      complaint.status === 'Rejected'
                    }
                  >
                    <option value="">Select staff member...</option>
                    {staffList.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name} ({s.specialization}){s.isAvailable ? '' : ' [Busy]'}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={handleAssignStaff}
                    disabled={
                      adminUpdating ||
                      complaint.status === 'Resolved' ||
                      complaint.status === 'Rejected'
                    }
                  >
                    Assign
                  </button>
                </div>
              </div>

              <form onSubmit={handleStatusUpdate}>
                <div className="form-group">
                  <label htmlFor="detail-status" className="form-label">
                    Update Status
                  </label>
                  <select
                    id="detail-status"
                    className="form-control"
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                  >
                    {COMPLAINT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="detail-remarks" className="form-label">
                    Remarks / Progress Note
                  </label>
                  <textarea
                    id="detail-remarks"
                    className="form-control"
                    placeholder="Add status note for the student..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  disabled={adminUpdating}
                >
                  {adminUpdating ? 'Saving...' : 'Update Status'}
                </button>
              </form>
            </div>
          )}

          {user?.role === 'admin' && complaint.rating && (
            <div className="card">
              <h2 className="card-title" style={{ marginBottom: '0.5rem' }}>
                Student Rating
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#f59e0b', marginBottom: '0.4rem' }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={18}
                    fill={n <= complaint.rating ? 'currentColor' : 'none'}
                  />
                ))}
                <span style={{ color: 'var(--text-primary)', fontWeight: 600, marginLeft: '0.4rem' }}>
                  {complaint.rating}/5
                </span>
              </div>
              {complaint.feedback && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  “{complaint.feedback}”
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Edit Pending Complaint Modal */}
      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Pending Complaint"
      >
        <form onSubmit={handleEditSave}>
          <div className="form-group">
            <label htmlFor="edit-title" className="form-label">
              Title
            </label>
            <input
              id="edit-title"
              className="form-control"
              value={editForm.title}
              onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
              required
              minLength={4}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="edit-category" className="form-label">
                Category
              </label>
              <select
                id="edit-category"
                className="form-control"
                value={editForm.category}
                onChange={(e) => setEditForm((p) => ({ ...p, category: e.target.value }))}
              >
                {COMPLAINT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="edit-priority" className="form-label">
                Priority
              </label>
              <select
                id="edit-priority"
                className="form-control"
                value={editForm.priority}
                onChange={(e) => setEditForm((p) => ({ ...p, priority: e.target.value }))}
              >
                {COMPLAINT_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="edit-block" className="form-label">
                Hostel Block
              </label>
              <select
                id="edit-block"
                className="form-control"
                value={editForm.hostelBlock}
                onChange={(e) => setEditForm((p) => ({ ...p, hostelBlock: e.target.value }))}
              >
                {HOSTEL_BLOCKS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="edit-room" className="form-label">
                Room Number
              </label>
              <input
                id="edit-room"
                className="form-control"
                value={editForm.roomNumber}
                onChange={(e) => setEditForm((p) => ({ ...p, roomNumber: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="edit-desc" className="form-label">
              Description
            </label>
            <textarea
              id="edit-desc"
              className="form-control"
              value={editForm.description}
              onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
              required
              minLength={10}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setEditOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={editSaving}>
              {editSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Complaint"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setDeleteOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete Complaint'}
            </button>
          </>
        }
      >
        <p style={{ color: 'var(--text-secondary)' }}>
          Are you sure you want to delete <strong>{complaint.title}</strong>? This action
          cannot be undone.
        </p>
      </Modal>
    </div>
  );
};

export default ComplaintDetails;
