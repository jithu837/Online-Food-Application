import { useEffect, useState } from 'react';
import { absoluteTime, clockTime } from '../lib/format';

const TITLES = {
  orders: 'Live orders',
  restaurants: 'Restaurants',
  'restaurant-detail': 'Restaurant details',
  menu: 'Menu manager',
  reports: 'Reports',
  settings: 'Settings'
};

export default function TopBar({
  page,
  restaurants,
  selectedRestaurantId,
  onRestaurantChange,
  connected,
  lastUpdated,
  newCount,
  onClearNew
}) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="topbar">
      <div className="topbar-title-wrap">
        <p className="topbar-kicker">FOODEXPRESS OPERATIONS</p>
        <h1 className="topbar-title">{TITLES[page] || 'Dashboard'}</h1>
      </div>
      <div className="topbar-controls">
        {newCount > 0 && (
          <button className="new-since-button" onClick={onClearNew}>
            {newCount} new since you looked
          </button>
        )}
        {page !== 'settings' && (
          <label className="restaurant-filter-label">
            <span className="visually-hidden">Filter by restaurant</span>
            <select
              className="restaurant-filter"
              value={selectedRestaurantId}
              onChange={event => onRestaurantChange(event.target.value)}
            >
              <option value="all">All restaurants</option>
              {restaurants.map(restaurant => (
                <option key={restaurant._id} value={restaurant._id}>{restaurant.name}</option>
              ))}
            </select>
          </label>
        )}
        <time className="topbar-clock mono" dateTime={now.toISOString()}>{clockTime(now)}</time>
        <span className={`connection-pill ${connected ? 'is-connected' : 'is-disconnected'}`} aria-live="polite">
          <span className="connection-dot" />
          {connected ? 'Connected' : 'Connection lost, retrying'}
        </span>
        {lastUpdated && <span className="last-updated-time" title={absoluteTime(lastUpdated)}>Updated {absoluteTime(lastUpdated)}</span>}
      </div>
    </header>
  );
}
