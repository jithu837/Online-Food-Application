export const ORDER_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'new', label: 'New' },
  { id: 'kitchen', label: 'In kitchen' },
  { id: 'on-the-way', label: 'On the way' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' }
];

export const STATUS_GROUPS = {
  new: ['PLACED'],
  kitchen: ['ACCEPTED', 'PREPARING'],
  'on-the-way': ['OUT_FOR_DELIVERY'],
  delivered: ['DELIVERED'],
  cancelled: ['CANCELLED']
};

export const NEXT_STATUS = {
  PLACED: { status: 'ACCEPTED', label: 'Accept' },
  ACCEPTED: { status: 'PREPARING', label: 'Start preparing' },
  PREPARING: { status: 'OUT_FOR_DELIVERY', label: 'Dispatch' },
  OUT_FOR_DELIVERY: { status: 'DELIVERED', label: 'Mark delivered' }
};

export function matchesStatus(order, filter) {
  return filter === 'all' || (STATUS_GROUPS[filter] || []).includes(order.status);
}

export function isDelayed(order, now = Date.now()) {
  if (!['PLACED', 'ACCEPTED'].includes(order.status)) return false;
  const createdAt = new Date(order.createdAt).getTime();
  return Number.isFinite(createdAt) && now - createdAt > 20 * 60 * 1000;
}

export function isToday(value, now = new Date()) {
  const date = new Date(value);
  return date.getFullYear() === now.getFullYear()
    && date.getMonth() === now.getMonth()
    && date.getDate() === now.getDate();
}

export function dailyOrderStats(orders, now = new Date()) {
  const today = orders.filter(order => isToday(order.createdAt, now));
  return {
    new: today.filter(order => order.status === 'PLACED').length,
    kitchen: today.filter(order => ['ACCEPTED', 'PREPARING'].includes(order.status)).length,
    onTheWay: today.filter(order => order.status === 'OUT_FOR_DELIVERY').length,
    closed: today.filter(order => ['DELIVERED', 'CANCELLED'].includes(order.status)).length
  };
}

export function reportStats(orders, range, now = new Date()) {
  const days = range === 'today' ? 1 : range === '7days' ? 7 : 30;
  const firstDay = new Date(now);
  firstDay.setHours(0, 0, 0, 0);
  firstDay.setDate(firstDay.getDate() - days + 1);
  const selected = orders.filter(order => new Date(order.createdAt) >= firstDay && new Date(order.createdAt) <= now);
  const delivered = selected.filter(order => order.status === 'DELIVERED');
  const cancelled = selected.filter(order => order.status === 'CANCELLED');
  const revenue = delivered.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
  const perDay = Array.from({ length: days }, (_, index) => {
    const date = new Date(firstDay);
    date.setDate(firstDay.getDate() + index);
    const dayOrders = selected.filter(order => {
      const created = new Date(order.createdAt);
      return created.getFullYear() === date.getFullYear()
        && created.getMonth() === date.getMonth()
        && created.getDate() === date.getDate();
    });
    return {
      date,
      count: dayOrders.length,
      label: new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date)
    };
  });
  const itemTotals = new Map();
  delivered.forEach(order => (order.items || []).forEach(item => {
    const record = itemTotals.get(item.name) || { name: item.name, qty: 0, revenue: 0 };
    record.qty += Number(item.qty) || 0;
    record.revenue += (Number(item.price) || 0) * (Number(item.qty) || 0);
    itemTotals.set(item.name, record);
  }));
  return {
    total: selected.length,
    delivered: delivered.length,
    cancelled: cancelled.length,
    revenue,
    average: delivered.length ? revenue / delivered.length : 0,
    perDay,
    topItems: [...itemTotals.values()].sort((a, b) => b.qty - a.qty).slice(0, 5)
  };
}
