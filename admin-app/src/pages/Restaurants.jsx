import { useState } from 'react';
import ConfirmInline from '../components/ConfirmInline';
import Drawer from '../components/Drawer';
import ImageUpload from '../components/ImageUpload';
import InitialsTile from '../components/InitialsTile';
import Toggle from '../components/Toggle';
import { money } from '../lib/format';

const EMPTY_FORM = {
  name: '', cuisine: '', address: '', image: '', rating: '', deliveryMinutes: '', costForTwo: '', offerText: '', isPureVeg: false
};

function RestaurantForm({ onSave, onClose, upload, busy }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);
  const [imagePending, setImagePending] = useState(false);

  function setField(name, value) {
    setForm(current => ({ ...current, [name]: value }));
    setErrors(current => ({ ...current, [name]: '' }));
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Restaurant name is required.';
    if (form.rating !== '' && (Number(form.rating) < 0 || Number(form.rating) > 5)) nextErrors.rating = 'Rating must be between 0 and 5.';
    if (form.deliveryMinutes !== '' && (!Number.isFinite(Number(form.deliveryMinutes)) || Number(form.deliveryMinutes) <= 0)) nextErrors.deliveryMinutes = 'Enter a positive delivery time.';
    if (form.costForTwo !== '' && (!Number.isFinite(Number(form.costForTwo)) || Number(form.costForTwo) < 0)) nextErrors.costForTwo = 'Enter a valid non-negative cost.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setPending(true);
    try {
      await onSave({
        ...form,
        name: form.name.trim(),
        rating: form.rating === '' ? undefined : Number(form.rating),
        deliveryMinutes: form.deliveryMinutes === '' ? undefined : Number(form.deliveryMinutes),
        costForTwo: form.costForTwo === '' ? undefined : Number(form.costForTwo)
      });
    } catch {
      // The parent displays request failures in the shared toast.
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="drawer-form" onSubmit={submit}>
      <label className="form-label">Restaurant name
        <input className="form-input" value={form.name} onChange={event => setField('name', event.target.value)} />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </label>
      <label className="form-label">Cuisine
        <input className="form-input" value={form.cuisine} onChange={event => setField('cuisine', event.target.value)} />
      </label>
      <label className="form-label">Address
        <input className="form-input" value={form.address} onChange={event => setField('address', event.target.value)} />
      </label>
      <ImageUpload value={form.image} onChange={image => setField('image', image)} upload={upload} label="Restaurant image" onPendingChange={setImagePending} />
      <div className="form-grid-two">
        <label className="form-label">Rating (0–5)
          <input className="form-input" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={event => setField('rating', event.target.value)} />
          {errors.rating && <span className="field-error">{errors.rating}</span>}
        </label>
        <label className="form-label">Delivery minutes
          <input className="form-input" type="number" min="1" value={form.deliveryMinutes} onChange={event => setField('deliveryMinutes', event.target.value)} />
          {errors.deliveryMinutes && <span className="field-error">{errors.deliveryMinutes}</span>}
        </label>
      </div>
      <label className="form-label">Cost for two (₹)
        <input className="form-input" type="number" min="0" value={form.costForTwo} onChange={event => setField('costForTwo', event.target.value)} />
        {errors.costForTwo && <span className="field-error">{errors.costForTwo}</span>}
      </label>
      <label className="form-label">Offer text
        <input className="form-input" value={form.offerText} onChange={event => setField('offerText', event.target.value)} />
      </label>
      <div className="pure-veg-toggle">
        <span>Pure vegetarian restaurant</span>
        <Toggle checked={form.isPureVeg} label="Pure vegetarian restaurant" onChange={value => setField('isPureVeg', value)} />
      </div>
      <div className="drawer-form-actions">
        <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="button button-primary" disabled={pending || busy || imagePending}>
          {pending ? 'Saving…' : 'Save restaurant'}
        </button>
      </div>
    </form>
  );
}

export default function Restaurants({ restaurants, setRestaurants, request, upload, notify, onSelectRestaurant, onDeleteRestaurant }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingId, setPendingId] = useState(null);
  const [savingNew, setSavingNew] = useState(false);
  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  const visibleRestaurants = restaurants.filter(restaurant => {
    if (vegOnly && !restaurant.isPureVeg) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (restaurant.name || '').toLowerCase().includes(q) ||
      (restaurant.cuisine || '').toLowerCase().includes(q) ||
      (restaurant.address || '').toLowerCase().includes(q)
    );
  });

  async function deleteRestaurant(restaurant) {
    setPendingId(restaurant._id);
    try {
      await request(`/restaurants/${restaurant._id}`, { method: 'DELETE' });
      onDeleteRestaurant?.(restaurant._id);
      if (!onDeleteRestaurant) {
        setRestaurants(current => current.filter(item => item._id !== restaurant._id));
      }
      notify(`${restaurant.name} deleted.`);
    } catch (error) {
      notify(error.message || 'Could not delete restaurant.');
    } finally {
      setPendingId(null);
    }
  }

  async function toggleRestaurant(restaurant) {
    const nextValue = !restaurant.isOpen;
    setPendingId(restaurant._id);
    setRestaurants(current => current.map(item => item._id === restaurant._id ? { ...item, isOpen: nextValue } : item));
    try {
      const saved = await request(`/restaurants/${restaurant._id}`, { method: 'PATCH', body: { isOpen: nextValue } });
      setRestaurants(current => current.map(item => item._id === saved._id ? { ...item, ...saved } : item));
      notify(`${saved.name} is now ${saved.isOpen ? 'online' : 'offline'}.`);
    } catch (error) {
      setRestaurants(current => current.map(item => item._id === restaurant._id ? { ...item, isOpen: restaurant.isOpen } : item));
      notify(error.message || 'Could not change restaurant status.');
    } finally {
      setPendingId(null);
    }
  }

  async function createRestaurant(body) {
    setSavingNew(true);
    try {
      const created = await request('/restaurants', { method: 'POST', body });
      setRestaurants(current => [created, ...current]);
      setDrawerOpen(false);
      notify('Restaurant added.');
    } catch (error) {
      notify(error.message || 'Could not create restaurant.');
      return null;
    } finally {
      setSavingNew(false);
    }
  }

  return (
    <section className="page-content">
      <div className="section-toolbar">
        <div className="search-pill-wrap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a8a29e" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            className="search-pill-input"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search kitchens, cuisines, or areas…"
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className={`filter-chip ${vegOnly ? 'is-veg-selected' : ''}`}
            onClick={() => setVegOnly(v => !v)}
          >
            {vegOnly ? '● Pure Veg Only' : 'Pure Veg'}
          </button>
          <button className="button button-primary" onClick={() => setDrawerOpen(true)}>+ Add Kitchen</button>
        </div>
      </div>
      {visibleRestaurants.length === 0
        ? <p className="empty-line">{restaurants.length === 0 ? 'No kitchens have been added yet.' : 'No kitchens match your current filter.'}</p>
        : <div className="restaurant-grid">
          {visibleRestaurants.map(restaurant => (
            <article key={restaurant._id} className="restaurant-card">
              <button className="restaurant-card-main" onClick={() => onSelectRestaurant(restaurant._id)}>
                <InitialsTile name={restaurant.name} image={restaurant.image} className="restaurant-card-image" />
                <span className="restaurant-card-details">
                  <strong>{restaurant.name}</strong>
                  <span>{restaurant.cuisine || 'Cuisine not specified'}</span>
                  <span className="restaurant-card-meta">
                    <span className="rating-star">{restaurant.rating == null ? 'New' : `★ ${Number(restaurant.rating).toFixed(1)}`}</span>
                    <span>{restaurant.deliveryMinutes ? `${restaurant.deliveryMinutes} min` : '— min'}</span>
                    <span>{restaurant.menu?.length || 0} dishes</span>
                  </span>
                  <span className="restaurant-card-cost">{restaurant.costForTwo == null ? 'Cost not set' : `${money(restaurant.costForTwo)} for two`}</span>
                </span>
              </button>
              <div className="restaurant-card-footer">
                <span className={`online-label ${restaurant.isOpen ? 'is-online' : 'is-offline'}`}>{restaurant.isOpen ? 'Online' : 'Offline'}</span>
                <Toggle checked={Boolean(restaurant.isOpen)} label={`${restaurant.name} online`} disabled={pendingId === restaurant._id} onChange={() => toggleRestaurant(restaurant)} />
                <button className="button button-secondary button-small detail-link" onClick={() => onSelectRestaurant(restaurant._id, true)}>Manage items</button>
                <ConfirmInline
                  label="Delete"
                  confirmLabel="Confirm?"
                  tone="danger"
                  disabled={pendingId === restaurant._id}
                  onConfirm={() => deleteRestaurant(restaurant)}
                />
              </div>
            </article>
          ))}
        </div>}
      {drawerOpen && (
        <Drawer title="Add restaurant" onClose={() => setDrawerOpen(false)}>
          <RestaurantForm upload={upload} busy={savingNew} onClose={() => setDrawerOpen(false)} onSave={createRestaurant} />
        </Drawer>
      )}
    </section>
  );
}
