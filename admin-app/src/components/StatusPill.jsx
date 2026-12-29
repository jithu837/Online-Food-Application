const STATUS_LABELS = {
  PLACED: 'New',
  ACCEPTED: 'Accepted',
  PREPARING: 'Preparing',
  OUT_FOR_DELIVERY: 'On the way',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled'
};

export default function StatusPill({ status }) {
  return (
    <span className={`status-pill status-${String(status || '').toLowerCase()}`}>
      <span className="status-dot" aria-hidden="true" />
      {STATUS_LABELS[status] || status || 'Unknown'}
    </span>
  );
}
