const StatCard = ({ title, value, subtext, icon: Icon, tone = 'indigo' }) => {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{title}</div>
        <div className="stat-value">{value}</div>
        {subtext && <div className="stat-subtext">{subtext}</div>}
      </div>
      {Icon && (
        <div className={`stat-icon ${tone}`} aria-hidden="true">
          <Icon size={24} />
        </div>
      )}
    </div>
  );
};

export default StatCard;
