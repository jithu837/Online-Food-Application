import { useState } from 'react';

const NEXT_ACTION = {
  PLACED: { status: 'ACCEPTED', label: 'Accept' },
  ACCEPTED: { status: 'PREPARING', label: 'Start preparing' },
  PREPARING: { status: 'OUT_FOR_DELIVERY', label: 'Dispatch' },
  OUT_FOR_DELIVERY: { status: 'DELIVERED', label: 'Mark delivered' }
};

function elapsedMinutes(createdAt, now) {
  const timestamp = new Date(createdAt).getTime();
  if (!Number.isFinite(timestamp)) return 0;
  return Math.max(0, Math.floor((now - timestamp) / 60000));
}

function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(Number(value) || 0);
}

export default function Ticket({
  order,
  now,
  isNew,
  isOverdue,
  isMoving,
  pendingAction,
  onAdvance,
  onCancel
}) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const nextAction = NEXT_ACTION[order.status];
  const age = elapsedMinutes(order.createdAt, now);

  return (
    <article className={`ticket ${isNew ? 'ticket--new' : ''} ${isOverdue ? 'ticket--overdue' : ''} ${isMoving ? 'ticket--moving' : ''}`}>
      <div className="ticket-perforation" aria-hidden="true" />
      <div className="ticket-heading">
        <span className="ticket-number mono">#{String(order._id).slice(-4).toUpperCase()}</span>
        <span className="ticket-age mono">{age} min</span>
      </div>
      <div className="ticket-restaurant">{order.restaurantName || 'Restaurant'}</div>
      <div className="ticket-status-row">
        <span className="ticket-status">{order.status.replaceAll('_', ' ')}</span>
        {isNew && <span className="ticket-new-label">NEW</span>}
      </div>

      <ul className="ticket-items">
        {(order.items || []).map((item, index) => (
          <li className="ticket-item" key={`${item.name}-${index}`}>
            <span className="ticket-item-name"><span className="mono">{item.qty} ×</span> {item.name}</span>
            <span className="mono">{formatPrice((Number(item.price) || 0) * (Number(item.qty) || 0))}</span>
          </li>
        ))}
      </ul>

      <div className="ticket-total">
        <span>Total</span>
        <strong className="mono">₹{formatPrice(order.total)}</strong>
      </div>
      <div className="ticket-payment mono">{order.paymentMethod === 'ONLINE' ? 'PAID ONLINE' : 'CASH ON DELIVERY'}</div>
      <p className="ticket-address" title={order.address}>{order.address || 'No delivery address provided'}</p>

      {nextAction && (
        <div className="ticket-actions">
          <button
            className="button-primary ticket-primary"
            disabled={Boolean(pendingAction)}
            onClick={() => onAdvance(order, nextAction.status)}
          >
            {pendingAction === 'advance' ? 'Updating…' : nextAction.label}
          </button>
          {!confirmCancel ? (
            <button
              className="button-quiet ticket-cancel"
              disabled={Boolean(pendingAction)}
              onClick={() => setConfirmCancel(true)}
            >
              Cancel
            </button>
          ) : (
            <div className="cancel-confirm" role="group" aria-label="Confirm order cancellation">
              <span>Cancel this order?</span>
              <button className="button-quiet" onClick={() => setConfirmCancel(false)} disabled={Boolean(pendingAction)}>
                Keep
              </button>
              <button
                className="button-quiet cancel-confirm-action"
                onClick={() => onCancel(order, () => setConfirmCancel(false))}
                disabled={Boolean(pendingAction)}
              >
                {pendingAction === 'cancel' ? 'Canceling…' : 'Confirm'}
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
