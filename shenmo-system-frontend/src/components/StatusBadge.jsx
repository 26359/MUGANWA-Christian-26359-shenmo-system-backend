const STATUS_CLASS_MAP = {
  OPENED: 'badge badge-opened',
  IN_PROGRESS: 'badge badge-in-progress',
  RESOLVED: 'badge badge-resolved',
  CLOSED_UNRESOLVED: 'badge badge-closed-unresolved',
};

export default function StatusBadge({ status }) {
  const cls = STATUS_CLASS_MAP[status] || 'badge';
  return <span className={cls}>{status || 'UNKNOWN'}</span>;
}
