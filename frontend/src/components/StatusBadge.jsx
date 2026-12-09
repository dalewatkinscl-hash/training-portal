import { statusTone } from '../lib/training';

export default function StatusBadge({ status, children }) {
  return (
    <span className="cl-badge">
      <span className={`cl-status-dot ${statusTone(status)}`} aria-hidden="true" />
      {children}
    </span>
  );
}
