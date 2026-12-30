import { useEffect, useState } from 'react';
import MenuManager from './MenuManager';
import ConfirmInline from '../components/ConfirmInline';
import Toggle from '../components/Toggle';
import InitialsTile from '../components/InitialsTile';
import { money } from '../lib/format';

const EDIT_FIELDS = ['name', 'cuisine', 'address', 'offerText', 'deliveryMinutes', 'costForTwo', 'isPureVeg'];

export default function RestaurantDetail({ restaurant, onBack, onUpdate, onDelete, request, upload, notify, focusMenu = false }) {
  const [form, setForm] = useState({});
  const [pending, setPending] = useState(false);
  const [togglePending, setTogglePending] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!focusMenu) return;
    const timer = window.setTimeout(() => {
      document.getElementById('menu-items-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [focusMenu, restaurant._id]);

  async function handleDelete() {
    setDeleting(true);
    try {
      await request(`/restaurants/${restaurant._id}`, { method: 'DELETE' });
      notify(`${restaurant.name} deleted.`);
      onDelete?.(restaurant._id);
    } catch (error) {
      notify(error.message || 'Could not delete restaurant.');
    } finally {
      setDeleting(false);
    }
  }

  useEffect(() => {
    setForm(Object.fromEntries(EDIT_FIELDS.map(field => [field, restaurant[field] ?? (field === 'isPureVeg' ? false : '')])));
  }, [restaurant]);

  const dirty = EDIT_FIELDS.some(field => String(form[field] ?? '') !== String(restaurant[field] ?? (field === 'isPureVeg' ? false : '')));

  async function saveDetails(event) {
    event.preventDefault();
    if (!dirty) return;
    setPending(true);
    const payload = { ...form };
    ['deliveryMinutes', 'costForTwo'].forEach(field => {
      payload[field] = payload[field] === '' ? undefined : Number(payload[field]);
    });
    try {
      const saved = await request(`/restaurants/${restaurant._id}`, { method: 'PATCH', body: payload });
      onUpdate(saved);
      notify('Restaurant details saved.');
    } catch (error) {
      notify(error.message || 'Could not save restaurant details.');
    } finally {
      setPending(false);
    }
  }

  async function setOnline(isOpen) {
    setTogglePending(true);
    onUpdate({ ...restaurant, isOpen });
    try {
      const updated = await request(`/restaurants/${restaurant._id}`, { method: 'PATCH', body: { isOpen } });
      onUpdate(updated);
    } catch (error) {
      onUpdate({ ...restaurant, isOpen: restaurant.isOpen });
      notify(error.message || 'Could not update restaurant availability.');
    } finally {
      setTogglePending(false);
    }
  }

  return (
    <section className="page-content">
      <button className="button-text back-link" onClick={onBack}>← All restaurants</button>
      <div className="detail-hero">
        <InitialsTile name={restaurant.name} image={restaurant.image} className="detail-image" />
        <div className="detail-title">
          <span className="eyebrow">{restaurant.cuisine || 'Restaurant'}</span>
          <h2>{restaurant.name}</h2>
          <p>{restaurant.address || 'Address not set'}</p>
          <div className="detail-meta">
            <span>{restaurant.rating == null ? 'New rating' : `★ ${Number(restaurant.rating).toFixed(1)}`}</span>
            <span>{restaurant.deliveryMinutes ? `${restaurant.deliveryMinutes} min delivery` : 'Delivery time not set'}</span>
            <span>{restaurant.costForTwo == null ? 'Cost not set' : `${money(restaurant.costForTwo)} for two`}</span>
          </div>
        </div>
        <div className="detail-online">
          <button
            type="button"
            className="button button-secondary button-small"
            onClick={() => document.getElementById('menu-items-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          >
            Manage items ({restaurant.menu?.length || 0})
          </button>
          <span>{restaurant.isOpen ? 'Online' : 'Offline'}</span>
          <Toggle checked={Boolean(restaurant.isOpen)} label={`${restaurant.name} online`} disabled={togglePending} onChange={setOnline} />
        </div>
      </div>

      <form className="detail-edit-form" onSubmit={saveDetails}>
        <div className="section-heading"><div><h3>Restaurant information</h3><p>Keep customer-facing details up to date.</p></div></div>
        <div className="detail-form-grid">
          <label className="form-label">Name<input className="form-input" value={form.name || ''} onChange={event => setForm(current => ({ ...current, name: event.target.value }))} /></label>
          <label className="form-label">Cuisine<input className="form-input" value={form.cuisine || ''} onChange={event => setForm(current => ({ ...current, cuisine: event.target.value }))} /></label>
          <label className="form-label">Address<input className="form-input" value={form.address || ''} onChange={event => setForm(current => ({ ...current, address: event.target.value }))} /></label>
          <label className="form-label">Offer text<input className="form-input" value={form.offerText || ''} onChange={event => setForm(current => ({ ...current, offerText: event.target.value }))} /></label>
          <label className="form-label">Delivery minutes<input className="form-input" type="number" min="1" value={form.deliveryMinutes ?? ''} onChange={event => setForm(current => ({ ...current, deliveryMinutes: event.target.value }))} /></label>
          <label className="form-label">Cost for two (₹)<input className="form-input" type="number" min="0" value={form.costForTwo ?? ''} onChange={event => setForm(current => ({ ...current, costForTwo: event.target.value }))} /></label>
          <div className="pure-veg-toggle">
            <span>Pure vegetarian restaurant</span>
            <Toggle checked={Boolean(form.isPureVeg)} label="Pure vegetarian restaurant" onChange={value => setForm(current => ({ ...current, isPureVeg: value }))} />
          </div>
        </div>
        <div className="drawer-form-actions">
          <button className="button button-primary" type="submit" disabled={!dirty || pending}>{pending ? 'Saving…' : 'Save changes'}</button>
          <ConfirmInline
            label={deleting ? 'Deleting…' : 'Delete restaurant'}
            confirmLabel="Confirm delete"
            disabled={deleting || pending}
            onConfirm={handleDelete}
          />
        </div>
      </form>

      <MenuManager restaurant={restaurant} request={request} upload={upload} notify={notify} onRestaurantUpdate={onUpdate} />
    </section>
  );
}
