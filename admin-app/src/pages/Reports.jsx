import { useMemo, useState } from 'react';
import { money } from '../lib/format';
import { reportStats } from '../lib/orders';

export default function Reports({ orders, restaurantId }) {
  const [range, setRange] = useState('7days');
  const filtered = restaurantId === 'all' ? orders : orders.filter(order => order.restaurant === restaurantId);
  const stats = useMemo(() => reportStats(filtered, range), [filtered, range]);
  const maxOrders = Math.max(1, ...stats.perDay.map(day => day.count));

  return (
    <section className="page-content">
      <div className="reports-toolbar">
        <p className="section-intro">A quick read on order volume and delivered sales.</p>
        <label className="range-select-label">Date range
          <select className="form-input range-select" value={range} onChange={event => setRange(event.target.value)}>
            <option value="today">Today</option>
            <option value="7days">Last 7 days</option>
            <option value="30days">Last 30 days</option>
          </select>
        </label>
      </div>
      <div className="report-stat-grid">
        <article className="report-stat"><span>Total orders</span><strong className="mono">{stats.total}</strong></article>
        <article className="report-stat"><span>Delivered</span><strong className="mono">{stats.delivered}</strong></article>
        <article className="report-stat"><span>Cancelled</span><strong className="mono">{stats.cancelled}</strong></article>
        <article className="report-stat"><span>Delivered revenue</span><strong>{money(stats.revenue)}</strong></article>
        <article className="report-stat"><span>Average order value</span><strong>{money(stats.average)}</strong></article>
      </div>

      <div className="reports-grid">
        <section className="report-panel">
          <div className="section-heading"><div><h3>Orders per day</h3><p>All order statuses</p></div></div>
          <div className="bar-chart" aria-hidden="true">
            {stats.perDay.map(day => (
              <div className="bar-column" key={day.date.toISOString()}>
                <span className="bar-value mono">{day.count}</span>
                <div className="bar-track"><span className="bar-fill" style={{ height: `${Math.max(day.count ? 8 : 0, (day.count / maxOrders) * 100)}%` }} /></div>
                <span className="bar-label">{day.label}</span>
              </div>
            ))}
          </div>
          <table className="visually-hidden">
            <caption>Daily order count</caption>
            <thead><tr><th>Date</th><th>Orders</th></tr></thead>
            <tbody>{stats.perDay.map(day => <tr key={day.date.toISOString()}><td>{day.label}</td><td>{day.count}</td></tr>)}</tbody>
          </table>
        </section>
        <section className="report-panel">
          <div className="section-heading"><div><h3>Top items</h3><p>Delivered orders by quantity sold</p></div></div>
          {stats.topItems.length > 0 ? (
            <ol className="top-items-list">
              {stats.topItems.map((item, index) => (
                <li key={item.name}>
                  <span className="rank-number mono">{String(index + 1).padStart(2, '0')}</span>
                  <span className="top-item-name">{item.name}</span>
                  <span className="top-item-qty mono">{item.qty} sold</span>
                  <strong className="mono">{money(item.revenue)}</strong>
                </li>
              ))}
            </ol>
          ) : <p className="empty-line">No delivered items in this range.</p>}
        </section>
      </div>
    </section>
  );
}
