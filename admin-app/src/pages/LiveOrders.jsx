import { useMemo, useState } from 'react';
import OrdersTable from './OrdersTable';
import { dailyOrderStats, ORDER_FILTERS, matchesStatus } from '../lib/orders';

export default function LiveOrders({
  orders,
  setOrders,
  restaurantId,
  request,
  notify,
  now,
  loading,
}) {
  const [filter, setFilter] = useState('all');
  const [pendingIds, setPendingIds] = useState({});
  const summary = dailyOrderStats(orders, new Date(now));
  const visibleOrders = useMemo(
    () =>
      orders.filter(
        (order) =>
          (restaurantId === 'all' || order.restaurant === restaurantId) &&
          matchesStatus(order, filter)
      ),
    [filter, orders, restaurantId]
  );

  async function updateStatus(order, status) {
    const previousStatus = order.status;
    setPendingIds((current) => ({ ...current, [order._id]: true }));
    setOrders((current) =>
      current.map((item) => (item._id === order._id ? { ...item, status } : item))
    );
    try {
      await request(`/orders/${order._id}/status`, {
        method: 'PATCH',
        body: { status },
      });
      notify(`Order updated to ${status.replaceAll('_', ' ').toLowerCase()}.`);
    } catch (error) {
      setOrders((current) =>
        current.map((item) =>
          item._id === order._id ? { ...item, status: previousStatus } : item
        )
      );
      if (error.status !== 401)
        notify(error.message || 'Could not update order status.');
    } finally {
      setPendingIds((current) => {
        const next = { ...current };
        delete next[order._id];
        return next;
      });
    }
  }

  const cards = [
    { label: 'New Orders', caption: 'Awaiting acceptance', value: summary.new, tone: 'new' },
    { label: 'In Kitchen', caption: 'Preparing fresh', value: summary.kitchen, tone: 'kitchen' },
    { label: 'En Route', caption: 'With courier', value: summary.onTheWay, tone: 'delivery' },
    { label: 'Closed Today', caption: 'Delivered & settled', value: summary.closed, tone: 'closed' },
  ];

  return (
    <section className="page-content">
      <div className="summary-strip">
        {cards.map((card) => (
          <article className={`summary-card summary-${card.tone}`} key={card.label}>
            <div className="summary-copy">
              <span className="summary-label">{card.label}</span>
              <span className="summary-caption">{card.caption}</span>
            </div>
            <strong className="summary-value">{String(card.value).padStart(2, '0')}</strong>
          </article>
        ))}
      </div>

      <div className="filter-toolbar">
        <div className="status-filters" role="tablist" aria-label="Filter orders by status">
          {ORDER_FILTERS.map((item) => (
            <button
              type="button"
              className={`filter-chip ${filter === item.id ? 'is-selected' : ''}`}
              key={item.id}
              onClick={() => setFilter(item.id)}
              role="tab"
              aria-selected={filter === item.id}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="toolbar-count">
          {loading && orders.length === 0
            ? 'Syncing orders…'
            : `${visibleOrders.length} ${visibleOrders.length === 1 ? 'order' : 'orders'}`}
        </span>
      </div>

      <OrdersTable
        orders={visibleOrders}
        now={now}
        pendingIds={pendingIds}
        onStatusChange={updateStatus}
      />
    </section>
  );
}
