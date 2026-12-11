import { Calendar, MapPin, Tag, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatDate } from '../utils/constants';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';

const ComplaintCard = ({ complaint }) => {
  const navigate = useNavigate();

  const openDetails = () => {
    navigate(`/complaints/${complaint._id}`);
  };

  return (
    <article
      className="complaint-card"
      onClick={openDetails}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDetails();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View complaint: ${complaint.title}`}
    >
      <div className="complaint-card-top">
        <h3 className="complaint-card-title">{complaint.title}</h3>
        <StatusBadge status={complaint.status} />
      </div>

      <p className="complaint-card-desc">{complaint.description}</p>

      <div className="complaint-card-meta">
        <span className="meta-item">
          <Tag size={14} />
          {complaint.category}
        </span>
        <span className="meta-item">
          <MapPin size={14} />
          {complaint.hostelBlock} • Room {complaint.roomNumber}
        </span>
        <span className="meta-item">
          <Calendar size={14} />
          {formatDate(complaint.createdAt)}
        </span>
      </div>

      <div className="complaint-card-footer">
        <PriorityBadge priority={complaint.priority} />
        <span className="meta-item" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          <UserCheck size={14} />
          {complaint.assignedTo ? complaint.assignedTo.name : 'Unassigned'}
        </span>
      </div>
    </article>
  );
};

export default ComplaintCard;
