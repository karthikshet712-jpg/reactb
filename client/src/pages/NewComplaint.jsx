import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, Send, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  HOSTEL_BLOCKS,
} from '../utils/constants';

const NewComplaint = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    category: 'Electrical',
    priority: 'Medium',
    description: '',
    hostelBlock: user?.hostelBlock || 'Block A',
    roomNumber: user?.roomNumber || '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (formData.title.trim().length < 4) {
      next.title = 'Title must be at least 4 characters';
    }
    if (formData.description.trim().length < 10) {
      next.description = 'Please describe the issue in at least 10 characters';
    }
    if (!formData.hostelBlock.trim()) {
      next.hostelBlock = 'Hostel block is required';
    }
    if (!formData.roomNumber.trim()) {
      next.roomNumber = 'Room or location is required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be 5 MB or smaller', 'error');
      return;
    }
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('title', formData.title.trim());
      payload.append('category', formData.category);
      payload.append('priority', formData.priority);
      payload.append('description', formData.description.trim());
      payload.append('hostelBlock', formData.hostelBlock.trim());
      payload.append('roomNumber', formData.roomNumber.trim());
      if (imageFile) {
        payload.append('image', imageFile);
      }

      const { data } = await api.post('/complaints', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      showToast('Complaint submitted successfully!', 'success');
      navigate(`/complaints/${data.complaint._id}`);
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to submit complaint',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '760px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Raise a New Complaint</h1>
          <p className="page-subtitle">
            Provide clear details so maintenance staff can resolve the problem quickly.
          </p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="complaint-title" className="form-label">
              Complaint Title <span className="required-mark">*</span>
            </label>
            <input
              id="complaint-title"
              name="title"
              type="text"
              className={`form-control ${errors.title ? 'is-invalid' : ''}`}
              placeholder="e.g. Ceiling fan not rotating in Room 204"
              value={formData.title}
              onChange={handleChange}
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="complaint-category" className="form-label">
                Category <span className="required-mark">*</span>
              </label>
              <select
                id="complaint-category"
                name="category"
                className="form-control"
                value={formData.category}
                onChange={handleChange}
              >
                {COMPLAINT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="complaint-priority" className="form-label">
                Priority <span className="required-mark">*</span>
              </label>
              <select
                id="complaint-priority"
                name="priority"
                className="form-control"
                value={formData.priority}
                onChange={handleChange}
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
              <label htmlFor="complaint-block" className="form-label">
                Hostel Block <span className="required-mark">*</span>
              </label>
              <select
                id="complaint-block"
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
              {errors.hostelBlock && (
                <span className="form-error">{errors.hostelBlock}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="complaint-room" className="form-label">
                Room Number / Area <span className="required-mark">*</span>
              </label>
              <input
                id="complaint-room"
                name="roomNumber"
                type="text"
                className={`form-control ${errors.roomNumber ? 'is-invalid' : ''}`}
                placeholder="e.g. 204 or Floor 2 Washroom"
                value={formData.roomNumber}
                onChange={handleChange}
              />
              {errors.roomNumber && (
                <span className="form-error">{errors.roomNumber}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="complaint-desc" className="form-label">
              Description <span className="required-mark">*</span>
            </label>
            <textarea
              id="complaint-desc"
              name="description"
              className={`form-control ${errors.description ? 'is-invalid' : ''}`}
              placeholder="Describe what happened, when it started, and any relevant details..."
              value={formData.description}
              onChange={handleChange}
            />
            {errors.description && (
              <span className="form-error">{errors.description}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="complaint-image" className="form-label">
              Photo Attachment (Optional)
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <label
                htmlFor="complaint-image"
                className="btn btn-outline btn-sm"
                style={{ cursor: 'pointer' }}
              >
                <ImagePlus size={16} />
                <span>{imageFile ? 'Change Photo' : 'Upload Photo'}</span>
              </label>
              <input
                id="complaint-image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="sr-only"
              />
              {imageFile && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={clearImage}
                >
                  <Trash2 size={15} />
                  <span>Remove ({imageFile.name})</span>
                </button>
              )}
            </div>
            <span className="form-hint">JPG, PNG, WEBP or GIF up to 5 MB.</span>
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Selected complaint preview"
                className="complaint-image-preview"
              />
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              <Send size={16} />
              <span>{submitting ? 'Submitting...' : 'Submit Complaint'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewComplaint;
