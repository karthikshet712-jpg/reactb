const Loader = ({ text = 'Loading...', fullScreen = false }) => {
  return (
    <div className={`loader-wrap ${fullScreen ? 'full-screen' : ''}`} role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
};

export default Loader;
