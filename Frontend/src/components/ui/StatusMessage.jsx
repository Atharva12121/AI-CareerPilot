import { AlertCircle, CheckCircle2, Info, XCircle } from "lucide-react";

const ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
};

export default function StatusMessage({ type = "info", message, onClose, duration = 0 }) {
  if (!message) return null;
  const Icon = ICONS[type] || Info;
  const showProgress = duration > 0;

  return (
    <div className={`status-message ${type}`} role="status" aria-live="polite" aria-atomic="true">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div className="status-message-body">
          <Icon size={18} />
          <span>{message}</span>
        </div>
        {onClose ? (
          <button type="button" className="status-close" onClick={onClose} aria-label="Dismiss message">
            <XCircle size={18} />
          </button>
        ) : null}
      </div>
      {showProgress ? (
        <div
          className="flash-progress"
          style={{ animationDuration: `${duration}ms` }}
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}
