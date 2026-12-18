import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export default function AlertBanner({ type = 'info', message, onDismiss }) {
  if (!message) return null;

  const iconMap = {
    success: <CheckCircle2 size={18} aria-hidden="true" />,
    error: <AlertCircle size={18} aria-hidden="true" />,
    warning: <AlertCircle size={18} aria-hidden="true" />,
    info: <Info size={18} aria-hidden="true" />,
  };

  return (
    <div
      className={`alert alert-${type}`}
      role={type === 'error' ? 'alert' : 'status'}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
    >
      <div className="alert-content">
        {iconMap[type] || iconMap.info}
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="alert-dismiss"
          onClick={onDismiss}
          aria-label="Dismiss message"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
