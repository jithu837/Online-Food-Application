import ConfirmInline from '../components/ConfirmInline';
import StatusPill from '../components/StatusPill';
import { absoluteTime, money, relativeTime } from '../lib/format';
import { isDelayed, NEXT_STATUS } from '../lib/orders';

function itemSummary(items = []) {
  if (!items.length) return '—';
  return `${items.slice(0, 2).map(item => item.name).join(', ')}${items.length > 2 ? ` +${items.length - 2} more` : ''}`;
}

export default function OrdersTable({ orders, now, pendingIds, onStatusChange }) {
  return (
    <div className="orders-table-wrap">
      <table className="orders-table">
        <thead>
          <tr>
            <th>Order ID</th><th>Time</th><th>Restaurant</th><th>Items</th><th>Customer address</th>
            <th>Payment</th><th className="align-right">Total</th><th>Status</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(order => {
            const action = NEXT_STATUS[order.status];
            const delayed = isDelayed(order, now);
            return (
              <tr className={`${delayed ? 'order-row-delayed' : ''} ${order.isFresh ? 'order-row-new' : ''}`} key={order._id}>
                <td className="mono order-id" title={order._id}>#{String(order._id).slice(-6).toUpperCase()}</td>
                <td><time className="relative-time" title={absoluteTime(order.createdAt)}>{relativeTime(order.createdAt, now)}</time>{delayed && <span className="delayed-tag">Delayed</span>}</td>
                <td className="restaurant-cell">{order.restaurantName || 'Restaurant'}</td>
                <td className="truncate-cell" title={(order.items || []).map(item => `${item.qty} × ${item.name}`).join(', ')}>{itemSummary(order.items)}</td>
                <td className="truncate-cell address-cell" title={order.address}>{order.address || '—'}</td>
                <td><span className="payment-tag">{order.paymentMethod || 'COD'}</span></td>
                <td className="mono align-right">{money(order.total)}</td>
                <td><StatusPill status={order.status} /></td>
                <td className="order-actions">
                  {action && (
                    <>
                      <button className="button button-small button-primary" disabled={pendingIds[order._id]} onClick={() => onStatusChange(order, action.status)}>
                        {pendingIds[order._id] ? 'Saving…' : action.label}
                      </button>
                      {order.status === 'PLACED' && (
                        <ConfirmInline label="Reject" confirmLabel="Confirm" onConfirm={() => onStatusChange(order, 'CANCELLED')} disabled={pendingIds[order._id]} />
                      )}
                    </>
                  )}
                  {pendingIds[order._id] && !action && <span className="field-hint">Saving…</span>}
                </td>
              </tr>
            );
          })}
          {orders.length === 0 && <tr><td className="table-empty" colSpan="9">No orders match this filter.</td></tr>}
        </tbody>
      </table>
      <div className="order-cards">
        {orders.map(order => {
          const action = NEXT_STATUS[order.status];
          const delayed = isDelayed(order, now);
          return (
            <article key={order._id} className={`order-card ${delayed ? 'order-row-delayed' : ''} ${order.isFresh ? 'order-row-new' : ''}`}>
              <div className="order-card-top">
                <span className="mono order-id">#{String(order._id).slice(-6).toUpperCase()}</span>
                <time title={absoluteTime(order.createdAt)}>{relativeTime(order.createdAt, now)}</time>
              </div>
              <div className="order-card-title"><strong>{order.restaurantName || 'Restaurant'}</strong><StatusPill status={order.status} /></div>
              {delayed && <span className="delayed-tag">Delayed</span>}
              <p className="order-card-items" title={(order.items || []).map(item => `${item.qty} × ${item.name}`).join(', ')}>{itemSummary(order.items)}</p>
              <p className="order-card-address" title={order.address}>{order.address || '—'}</p>
              <div className="order-card-bottom"><span>{order.paymentMethod || 'COD'}</span><strong className="mono">{money(order.total)}</strong></div>
              {action && (
                <div className="order-card-actions">
                  <button className="button button-small button-primary" disabled={pendingIds[order._id]} onClick={() => onStatusChange(order, action.status)}>
                    {pendingIds[order._id] ? 'Saving…' : action.label}
                  </button>
                  {order.status === 'PLACED' && <ConfirmInline label="Reject" confirmLabel="Confirm" onConfirm={() => onStatusChange(order, 'CANCELLED')} disabled={pendingIds[order._id]} />}
                </div>
              )}
            </article>
          );
        })}
        {orders.length === 0 && <p className="table-empty">No orders match this filter.</p>}
      </div>
    </div>
  );
}
