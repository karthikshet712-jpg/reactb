const PRIORITY_CLASS_MAP = {
  Low: 'priority-low',
  Medium: 'priority-medium',
  High: 'priority-high',
  Urgent: 'priority-urgent',
};

const PriorityBadge = ({ priority }) => {
  const cls = PRIORITY_CLASS_MAP[priority] || 'priority-medium';
  return <span className={`badge ${cls}`}>{priority}</span>;
};

export default PriorityBadge;
