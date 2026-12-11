import { useCallback, useEffect, useState } from 'react';
import { Edit3, Phone, Plus, Trash2, UserCheck, UserX } from 'lucide-react';
import api from '../api/axios';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import { useToast } from '../context/ToastContext';
import { STAFF_SPECIALIZATIONS } from '../utils/constants';

const initialForm = {
  name: '',
  phone: '',
  specialization: 'Electrician',
  isAvailable: true,
};

const ManageStaff = () => {
  const { showToast } = useToast();
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/staff');
      setStaffList(data.staff || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load staff list', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const openAddModal = () => {
    setEditingStaff(null);
    setFormData(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (member) => {
    setEditingStaff(member);
    setFormData({
      name: member.name,
      phone: member.phone,
      specialization: member.specialization,
      isAvailable: member.isAvailable,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingStaff) {
        const { data } = await api.put(`/staff/${editingStaff._id}`, formData);
        setStaffList((prev) =>
          prev.map((s) => (s._id === editingStaff._id ? data.staff : s))
        );
        showToast('Staff member updated', 'success');
      } else {
        const { data } = await api.post('/staff', formData);
        setStaffList((prev) => [data.staff, ...prev]);
        showToast('Staff member added', 'success');
      }
      setModalOpen(false);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save staff member', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (member) => {
    try {
      const { data } = await api.put(`/staff/${member._id}`, {
        isAvailable: !member.isAvailable,
      });
      setStaffList((prev) =>
        prev.map((s) => (s._id === member._id ? data.staff : s))
      );
      showToast(
        `${member.name} marked as ${data.staff.isAvailable ? 'Available' : 'Busy'}`,
        'info'
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update availability', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/staff/${deleteTarget._id}`);
      setStaffList((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      showToast('Staff member removed', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete staff member', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Maintenance Staff</h1>
          <p className="page-subtitle">
            Add technicians, update contact numbers, and toggle real-time availability.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} />
          <span>Add Staff Member</span>
        </button>
      </div>

      {loading ? (
        <Loader text="Loading maintenance staff..." />
      ) : staffList.length === 0 ? (
        <EmptyState
          title="No staff members added"
          description="Add electricians, plumbers, carpenters, and technicians so you can assign them to complaints."
          action={
            <button type="button" className="btn btn-primary" onClick={openAddModal}>
              Add First Staff Member
            </button>
          }
        />
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Specialization</th>
                <th>Phone</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {staffList.map((member) => (
                <tr key={member._id}>
                  <td style={{ fontWeight: 600 }}>{member.name}</td>
                  <td>{member.specialization}</td>
                  <td>
                    <span className="meta-item">
                      <Phone size={14} />
                      {member.phone}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`badge ${
                        member.isAvailable ? 'status-resolved' : 'status-pending'
                      }`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => toggleAvailability(member)}
                      title="Click to toggle availability"
                    >
                      {member.isAvailable ? (
                        <>
                          <UserCheck size={13} />
                          <span>Available</span>
                        </>
                      ) : (
                        <>
                          <UserX size={13} />
                          <span>Busy</span>
                        </>
                      )}
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => openEditModal(member)}
                      >
                        <Edit3 size={14} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setDeleteTarget(member)}
                        aria-label={`Delete ${member.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Staff Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStaff ? 'Edit Staff Member' : 'Add Staff Member'}
      >
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label htmlFor="staff-name" className="form-label">
              Full Name <span className="required-mark">*</span>
            </label>
            <input
              id="staff-name"
              className="form-control"
              placeholder="e.g. Suresh Kumar"
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              required
              minLength={2}
            />
          </div>

          <div className="form-group">
            <label htmlFor="staff-phone" className="form-label">
              Phone Number <span className="required-mark">*</span>
            </label>
            <input
              id="staff-phone"
              className="form-control"
              placeholder="+91 98111 22001"
              value={formData.phone}
              onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="staff-spec" className="form-label">
              Specialization <span className="required-mark">*</span>
            </label>
            <select
              id="staff-spec"
              className="form-control"
              value={formData.specialization}
              onChange={(e) =>
                setFormData((p) => ({ ...p, specialization: e.target.value }))
              }
            >
              {STAFF_SPECIALIZATIONS.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.isAvailable}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, isAvailable: e.target.checked }))
                }
              />
              <span className="form-label" style={{ margin: 0 }}>
                Currently available for assignments
              </span>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingStaff ? 'Update Staff' : 'Add Staff'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Staff Confirmation */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove Staff Member"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Removing...' : 'Remove'}
            </button>
          </>
        }
      >
        <p style={{ color: 'var(--text-secondary)' }}>
          Remove <strong>{deleteTarget?.name}</strong> from the maintenance roster? Any
          currently linked complaints will become unassigned.
        </p>
      </Modal>
    </div>
  );
};

export default ManageStaff;
