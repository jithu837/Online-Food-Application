import { useMemo, useState } from 'react';
import ConfirmInline from '../components/ConfirmInline';
import Drawer from '../components/Drawer';
import ImageUpload from '../components/ImageUpload';
import MenuItemRow from './MenuItemRow';

const EMPTY_ITEM = { name: '', description: '', price: '', isVeg: true, available: true, category: 'Recommended', image: '' };
const ITEM_FIELDS = ['name', 'description', 'price', 'isVeg', 'available', 'category', 'image'];

function ItemDrawer({ existing, categories, upload, onClose, onSave, onDelete }) {
  const [form, setForm] = useState(existing ? { ...EMPTY_ITEM, ...existing } : EMPTY_ITEM);
  const [newCategory, setNewCategory] = useState('');
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);
  const [imagePending, setImagePending] = useState(false);

  function update(field, value) {
    setForm(current => ({ ...current, [field]: value }));
    setErrors(current => ({ ...current, [field]: '' }));
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Item name is required.';
    if (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0) nextErrors.price = 'Enter a price greater than zero.';
    if (showNewCategory && !newCategory.trim()) nextErrors.category = 'Enter a category name.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      ...form,
      name: form.name.trim(),
      price: Number(form.price),
      category: showNewCategory ? newCategory.trim() : form.category
    };
    const changed = existing
      ? Object.fromEntries(ITEM_FIELDS.filter(key => String(payload[key] ?? '') !== String(existing[key] ?? '')).map(key => [key, payload[key]]))
      : payload;
    setPending(true);
    try {
      await onSave(changed);
    } catch {
      // The parent displays request failures in the shared toast.
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="drawer-form" onSubmit={submit}>
      <label className="form-label">Item name
        <input className="form-input" value={form.name} onChange={event => update('name', event.target.value)} />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </label>
      <label className="form-label">Description
        <textarea className="form-input form-textarea" rows="3" value={form.description || ''} onChange={event => update('description', event.target.value)} />
      </label>
      <label className="form-label">Price (₹)
        <input className="form-input mono" type="number" min="0.01" value={form.price} onChange={event => update('price', event.target.value)} />
        {errors.price && <span className="field-error">{errors.price}</span>}
      </label>
      <label className="form-label">Category
        <select
          className="form-input"
          value={showNewCategory ? '__new__' : form.category || 'Recommended'}
          onChange={event => {
            setShowNewCategory(event.target.value === '__new__');
            if (event.target.value !== '__new__') update('category', event.target.value);
          }}
        >
          {[...new Set(['Recommended', ...categories])].map(category => <option key={category}>{category}</option>)}
          <option value="__new__">New category…</option>
        </select>
      </label>
      {showNewCategory && <label className="form-label">New category
        <input className="form-input" value={newCategory} onChange={event => setNewCategory(event.target.value)} />
        {errors.category && <span className="field-error">{errors.category}</span>}
      </label>}
      <ImageUpload value={form.image || ''} onChange={image => update('image', image)} upload={upload} label="Image" onPendingChange={setImagePending} />
      <label className="check-label"><input type="checkbox" checked={Boolean(form.isVeg)} onChange={event => update('isVeg', event.target.checked)} /> Vegetarian</label>
      <label className="check-label"><input type="checkbox" checked={Boolean(form.available)} onChange={event => update('available', event.target.checked)} /> Available to customers</label>
      <div className="drawer-form-actions">
        {existing && onDelete && (
          <div style={{ marginRight: 'auto' }}>
            <ConfirmInline
              label="Delete item"
              confirmLabel="Confirm delete?"
              tone="danger"
              disabled={pending || imagePending}
              onConfirm={() => onDelete(existing)}
            />
          </div>
        )}
        <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="button button-primary" disabled={pending || imagePending}>{pending ? 'Saving…' : existing ? 'Save changes' : 'Add item'}</button>
      </div>
    </form>
  );
}

export default function MenuManager({ restaurant, request, upload, notify, onRestaurantUpdate }) {
  const [drawerItem, setDrawerItem] = useState(undefined);
  const [collapsed, setCollapsed] = useState({});
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [pendingIds, setPendingIds] = useState(() => new Set());
  const [bulkProgress, setBulkProgress] = useState('');
  const [bulkPending, setBulkPending] = useState(false);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const menu = restaurant.menu || [];
  const categories = useMemo(() => [...new Set(menu.map(item => item.category || 'Recommended'))], [menu]);
  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menu.filter(item => {
      const cat = item.category || 'Recommended';
      if (activeCategory !== 'All' && cat !== activeCategory) return false;
      if (!q) return true;
      return (
        (item.name || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q)
      );
    });
  }, [menu, search, activeCategory]);
  const grouped = useMemo(() => {
    const cats = activeCategory === 'All' ? categories : [activeCategory];
    return cats
      .map(category => ({
        category,
        items: filteredMenu.filter(item => (item.category || 'Recommended') === category)
      }))
      .filter(group => group.items.length > 0);
  }, [activeCategory, categories, filteredMenu]);

  async function patchItem(item, fields) {
    setPendingIds(current => new Set([...current, item._id]));
    const optimistic = { ...item, ...fields };
    onRestaurantUpdate({
      ...restaurant,
      menu: menu.map(existing => existing._id === item._id ? optimistic : existing)
    });
    try {
      const updatedRestaurant = await request(`/restaurants/${restaurant._id}/menu/${item._id}`, { method: 'PATCH', body: fields });
      onRestaurantUpdate(updatedRestaurant);
      return updatedRestaurant;
    } catch (error) {
      onRestaurantUpdate(restaurant);
      notify(error.message || 'Could not update menu item.');
      throw error;
    } finally {
      setPendingIds(current => {
        const next = new Set(current);
        next.delete(item._id);
        return next;
      });
    }
  }

  async function saveDrawer(fields) {
    try {
      const response = await request(
        drawerItem?._id
          ? `/restaurants/${restaurant._id}/menu/${drawerItem._id}`
          : `/restaurants/${restaurant._id}/menu`,
        { method: drawerItem?._id ? 'PATCH' : 'POST', body: fields }
      );
      onRestaurantUpdate(response);
      setDrawerItem(undefined);
      notify(drawerItem?._id ? 'Menu item updated.' : 'Menu item added.');
    } catch (error) {
      notify(error.message || 'Could not save menu item.');
      throw error;
    }
  }

  async function deleteItem(item) {
    setPendingIds(current => new Set([...current, item._id]));
    try {
      const updated = await request(`/restaurants/${restaurant._id}/menu/${item._id}`, { method: 'DELETE' });
      onRestaurantUpdate(updated);
      setSelectedIds(current => {
        const next = new Set(current);
        next.delete(item._id);
        return next;
      });
      setDrawerItem(current => (current?._id === item._id ? undefined : current));
      notify(`${item.name} deleted.`);
    } catch (error) {
      notify(error.message || 'Could not delete menu item.');
    } finally {
      setPendingIds(current => {
        const next = new Set(current);
        next.delete(item._id);
        return next;
      });
    }
  }

  async function bulkDelete() {
    const ids = [...selectedIds];
    setBulkPending(true);
    setBulkProgress(`0 of ${ids.length} deleted`);
    let latest = restaurant;
    let deletedCount = 0;
    try {
      for (let index = 0; index < ids.length; index += 1) {
        const target = menu.find(item => item._id === ids[index]);
        if (!target) continue;
        try {
          latest = await request(`/restaurants/${restaurant._id}/menu/${target._id}`, { method: 'DELETE' });
          onRestaurantUpdate(latest);
          deletedCount += 1;
          setBulkProgress(`${deletedCount} of ${ids.length} deleted`);
        } catch (error) {
          notify(error.message || 'Some menu items could not be deleted.');
          break;
        }
      }
      if (deletedCount > 0) notify(`${deletedCount} item${deletedCount === 1 ? '' : 's'} deleted.`);
    } finally {
      setBulkPending(false);
      setSelectedIds(new Set());
      window.setTimeout(() => setBulkProgress(''), 1600);
    }
  }

  async function bulkAvailability(available) {
    const ids = [...selectedIds];
    setBulkPending(true);
    setBulkProgress(`0 of ${ids.length} updated`);
    try {
      for (let index = 0; index < ids.length; index += 1) {
        const target = menu.find(item => item._id === ids[index]);
        if (!target) continue;
        try {
          const updated = await request(`/restaurants/${restaurant._id}/menu/${target._id}`, {
            method: 'PATCH',
            body: { available }
          });
          onRestaurantUpdate(updated);
          setBulkProgress(`${index + 1} of ${ids.length} updated`);
        } catch (error) {
          notify(error.message || 'Some menu items could not be updated.');
          break;
        }
      }
    } finally {
      setBulkPending(false);
      setSelectedIds(new Set());
      window.setTimeout(() => setBulkProgress(''), 1600);
    }
  }

  function selectItem(id, isSelected) {
    setSelectedIds(current => {
      const next = new Set(current);
      if (isSelected) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  return (
    <section className="menu-manager" id="menu-items-section">
      <div className="section-heading menu-manager-heading">
        <div>
          <h3>Manage Menu Items</h3>
          <p>{filteredMenu.length} of {menu.length} items across {categories.length} categories</p>
        </div>
        <button className="button button-primary" onClick={() => setDrawerItem(null)}>+ Add item</button>
      </div>
      <div className="menu-toolbar">
        <div className="search-pill-wrap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a8a29e" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            className="search-pill-input"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search dishes, ingredients, or category…"
          />
          {search && (
            <button type="button" className="button-text" onClick={() => setSearch('')}>Clear</button>
          )}
        </div>
        <div className="menu-cat-chips">
          {['All', ...categories].map(cat => (
            <button
              key={cat}
              type="button"
              className={`filter-chip ${activeCategory === cat ? 'is-selected' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
      {selectedIds.size > 0 && (
        <div className="bulk-actions">
          <span>{selectedIds.size} selected</span>
          <button className="button button-secondary button-small" disabled={bulkPending} onClick={() => bulkAvailability(false)}>{bulkPending ? 'Updating…' : 'Mark unavailable'}</button>
          <button className="button button-secondary button-small" disabled={bulkPending} onClick={() => bulkAvailability(true)}>{bulkPending ? 'Updating…' : 'Mark available'}</button>
          <ConfirmInline
            label="Delete selected"
            confirmLabel={`Delete ${selectedIds.size}?`}
            tone="danger"
            disabled={bulkPending}
            onConfirm={bulkDelete}
          />
          {bulkProgress && <span className="field-hint">{bulkProgress}</span>}
          <button className="button-text" disabled={bulkPending} onClick={() => setSelectedIds(new Set())}>Clear</button>
        </div>
      )}
      {grouped.length === 0 && <p className="empty-line">{menu.length === 0 ? 'No menu items yet.' : 'No items match your search or category filter.'}</p>}
      <div className="menu-category-list">
        {grouped.map(group => (
          <section className="menu-category" key={group.category}>
            <button className="menu-category-heading" aria-expanded={!collapsed[group.category]} onClick={() => setCollapsed(current => ({ ...current, [group.category]: !current[group.category] }))}>
              <span><strong>{group.category}</strong><span>{group.items.length} items</span></span>
              <span aria-hidden="true">{collapsed[group.category] ? '+' : '−'}</span>
            </button>
            {!collapsed[group.category] && group.items.map(item => (
              <MenuItemRow
                key={item._id}
                item={item}
                selected={selectedIds.has(item._id)}
                onSelect={selectItem}
                onPatch={patchItem}
                onEdit={setDrawerItem}
                onDelete={deleteItem}
                upload={upload}
                notify={notify}
                busy={pendingIds.has(item._id)}
              />
            ))}
          </section>
        ))}
      </div>
      {drawerItem !== undefined && (
        <Drawer title={drawerItem?._id ? 'Edit menu item' : 'Add menu item'} onClose={() => setDrawerItem(undefined)}>
          <ItemDrawer
            existing={drawerItem?._id ? drawerItem : null}
            categories={categories}
            upload={upload}
            onClose={() => setDrawerItem(undefined)}
            onSave={saveDrawer}
            onDelete={deleteItem}
          />
        </Drawer>
      )}
    </section>
  );
}
