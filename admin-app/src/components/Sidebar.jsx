const ITEMS = [
  { id: 'orders', label: 'Live orders', icon: 'OD' },
  { id: 'restaurants', label: 'Restaurants', icon: 'RS' },
  { id: 'menu', label: 'Menu', icon: 'MN' },
  { id: 'reports', label: 'Reports', icon: 'RP' },
  { id: 'settings', label: 'Settings', icon: 'ST' }
];

export default function Sidebar({ page, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-brand-mark">F</span>
        <span className="sidebar-brand-name">FoodExpress</span>
      </div>
      <nav className="sidebar-nav" aria-label="Dashboard">
        {ITEMS.map(item => (
          <button
            type="button"
            key={item.id}
            className={`sidebar-link ${page === item.id || (page === 'restaurant-detail' && item.id === 'restaurants') ? 'is-active' : ''}`}
            onClick={() => onNavigate(item.id)}
            aria-current={page === item.id ? 'page' : undefined}
            title={item.label}
          >
            <span className="sidebar-icon" aria-hidden="true">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <span className="sidebar-footer-dot" />
        <span className="sidebar-footer-label">Operations console</span>
      </div>
    </aside>
  );
}
