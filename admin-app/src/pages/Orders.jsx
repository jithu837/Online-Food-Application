import { useCallback, useEffect, useRef, useState } from 'react';
import Ticket from '../components/Ticket';

const COLUMNS = [
  { id: 'new', title: 'New', statuses: ['PLACED'], empty: 'No new orders.' },
  { id: 'kitchen', title: 'Kitchen', statuses: ['ACCEPTED', 'PREPARING'], empty: 'Nothing in the kitchen.' },
  { id: 'on-the-way', title: 'On the way', statuses: ['OUT_FOR_DELIVERY'], empty: 'No deliveries on the way.' },
  { id: 'closed', title: 'Closed', statuses: ['DELIVERED', 'CANCELLED'], empty: 'No closed orders.' }
];

export default function Orders({ request, notify, isActive, onNewOrders }) {
  const [orders, setOrders] = useState([]);
  const [isLive, setIsLive] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [mobileColumn, setMobileColumn] = useState('new');
  const [pendingActions, setPendingActions] = useState({});
  const [movingIds, setMovingIds] = useState(() => new Set());
  const [freshIds, setFreshIds] = useState(() => new Set());
  const knownIds = useRef(null);
  const deferredFreshIds = useRef(new Set());
  const activeRef = useRef(isActive);
  const onNewOrdersRef = useRef(onNewOrders);
  const pollErrorShown = useRef(false);
  const freshTimers = useRef(new Map());

  activeRef.current = isActive;
  onNewOrdersRef.current = onNewOrders;

  const flashOrders = useCallback(ids => {
    setFreshIds(current => new Set([...current, ...ids]));
    ids.forEach(id => {
      const previousTimer = freshTimers.current.get(id);
      if (previousTimer) window.clearTimeout(previousTimer);
      const timer = window.setTimeout(() => {
        setFreshIds(current => {
          const next = new Set(current);
          next.delete(id);
          return next;
        });
        freshTimers.current.delete(id);
      }, 1200);
      freshTimers.current.set(id, timer);
    });
  }, []);

  useEffect(() => {
    if (!isActive || deferredFreshIds.current.size === 0) return;
    const ids = [...deferredFreshIds.current];
    deferredFreshIds.current.clear();
    flashOrders(ids);
  }, [isActive, flashOrders]);

  useEffect(() => {
    let mounted = true;

    async function poll() {
      try {
        const data = await request('/orders');
        if (!mounted) return;
        const ids = new Set(data.map(order => order._id));
        if (knownIds.current) {
          const arrivals = data.filter(order => !knownIds.current.has(order._id)).map(order => order._id);
          if (arrivals.length > 0) {
            if (activeRef.current) {
              flashOrders(arrivals);
            } else {
              arrivals.forEach(id => deferredFreshIds.current.add(id));
              onNewOrdersRef.current(arrivals.length);
            }
          }
        }
        knownIds.current = ids;
        setOrders(data);
        setLastUpdated(new Date());
        setIsLive(true);
        pollErrorShown.current = false;
      } catch (error) {
        if (!mounted) return;
        setIsLive(false);
        if (error.status !== 401 && !pollErrorShown.current) {
          notify('Unable to refresh orders. Check your connection and try again.');
          pollErrorShown.current = true;
        }
      }
    }

    poll();
    const interval = window.setInterval(poll, 10000);
    const clock = window.setInterval(() => setNow(Date.now()), 60000);
    return () => {
      mounted = false;
      window.clearInterval(interval);
      window.clearInterval(clock);
    };
  }, [flashOrders, notify, request]);

  useEffect(() => () => {
    freshTimers.current.forEach(timer => window.clearTimeout(timer));
    freshTimers.current.clear();
  }, []);

  async function updateStatus(order, status, action) {
    setPendingActions(current => ({ ...current, [order._id]: action }));
    try {
      await request(`/orders/${order._id}/status`, { method: 'PATCH', body: { status } });
      setOrders(current => current.map(item => item._id === order._id ? { ...item, status } : item));
      setMovingIds(current => new Set([...current, order._id]));
      window.setTimeout(() => {
        setMovingIds(current => {
          const next = new Set(current);
          next.delete(order._id);
          return next;
        });
      }, 360);
      return true;
    } catch (error) {
      if (error.status !== 401) notify(error.message || 'Unable to update this order.');
      return false;
    } finally {
      setPendingActions(current => {
        const next = { ...current };
        delete next[order._id];
        return next;
      });
    }
  }

  const visibleCount = orders.filter(order => !['DELIVERED', 'CANCELLED'].includes(order.status)).length;
  const updatedLabel = lastUpdated
    ? lastUpdated.toLocaleTimeString('en-GB', { hour12: false })
    : 'Waiting for first update';

  return (
    <section className="orders-page">
      <div className="page-heading orders-heading">
        <div>
          <p className="eyebrow">LIVE SHIFT</p>
          <h1>Order rail</h1>
        </div>
        <div className="board-meta">
          <span className={`live-indicator ${isLive ? 'is-live' : ''}`}>
            <span className="live-dot" />
            {isLive ? 'Live' : 'Connection lost'}
          </span>
          <span className="last-updated mono">Last updated {updatedLabel}</span>
          <span className="active-order-count mono">{visibleCount} ACTIVE</span>
        </div>
      </div>

      <div className="mobile-column-tabs" role="tablist" aria-label="Order status">
        {COLUMNS.map(column => (
          <button
            key={column.id}
            className={`mobile-column-tab ${mobileColumn === column.id ? 'is-selected' : ''}`}
            onClick={() => setMobileColumn(column.id)}
            role="tab"
            aria-selected={mobileColumn === column.id}
          >
            {column.title}
            <span className="mono">{orders.filter(order => column.statuses.includes(order.status)).length}</span>
          </button>
        ))}
      </div>

      <div className="orders-columns">
        {COLUMNS.map(column => {
          const columnOrders = orders.filter(order => column.statuses.includes(order.status));
          return (
            <section
              className={`board-column ${mobileColumn === column.id ? 'mobile-column-selected' : ''}`}
              key={column.id}
              aria-label={`${column.title} orders`}
            >
              <header className="column-heading">
                <h2>{column.title}</h2>
                <span className="column-count mono">{String(columnOrders.length).padStart(2, '0')}</span>
              </header>
              <div className="column-tickets">
                {columnOrders.map(order => {
                  const age = Math.max(0, Math.floor((now - new Date(order.createdAt).getTime()) / 60000));
                  const isOverdue = age > 20 && ['PLACED', 'ACCEPTED', 'PREPARING'].includes(order.status);
                  return (
                    <Ticket
                      key={order._id}
                      order={order}
                      now={now}
                      isNew={freshIds.has(order._id)}
                      isOverdue={isOverdue}
                      isMoving={movingIds.has(order._id)}
                      pendingAction={pendingActions[order._id]}
                      onAdvance={(ticket, status) => updateStatus(ticket, status, 'advance')}
                      onCancel={async (ticket, closeConfirmation) => {
                        const updated = await updateStatus(ticket, 'CANCELLED', 'cancel');
                        if (updated) closeConfirmation();
                      }}
                    />
                  );
                })}
                {columnOrders.length === 0 && <p className="column-empty">{column.empty}</p>}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
