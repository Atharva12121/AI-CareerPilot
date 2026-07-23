export default function LoadingOverlay({ message = "Loading..." }) {
  return (
    <div className="loading-overlay">
      <div className="loading-ring-card">
        <div className="loading-ring" />
        <span>{message}</span>
      </div>
    </div>
  );
}
