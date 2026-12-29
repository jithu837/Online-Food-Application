export function formatPrice(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatEta(min: number, max: number): string {
  return `${min}–${max} min`;
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatShortOrderDate(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function buildCartKey(
  dishId: string,
  portionId?: string,
  addOnIds: string[] = [],
  chefNote = ''
): string {
  const sortedAddOns = [...addOnIds].sort().join(',');
  return `${dishId}::${portionId ?? 'std'}::${sortedAddOns}::${chefNote.trim().toLowerCase()}`;
}
