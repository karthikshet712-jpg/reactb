const STATUS_CLASS_MAP = {
  Pending: 'status-pending',
  Assigned: 'status-assigned',
  'In Progress': 'status-in-progress',
  Resolved: 'status-resolved',
  Rejected: 'status-rejected',
};

const StatusBadge = ({ status }) => {
  const cls = STATUS_CLASS_MAP[status] || 'status-pending';
  return (
    <span className={`badge ${cls}`}>
      <span className="badge-dot" aria-hidden="true" />
      {status}
    </span>
  );
};

export default StatusBadge;
