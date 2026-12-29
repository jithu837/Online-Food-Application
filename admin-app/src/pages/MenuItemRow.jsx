import { useRef, useState } from 'react';
import InitialsTile from '../components/InitialsTile';
import Toggle from '../components/Toggle';
import VegMarker from '../components/VegMarker';
import { money } from '../lib/format';

export default function MenuItemRow({ item, selected, onSelect, onPatch, onEdit, onDelete, upload, notify, busy }) {
  const [editingPrice, setEditingPrice] = useState(false);
  const [price, setPrice] = useState(String(item.price ?? ''));
  const [priceError, setPriceError] = useState('');
  const [pricePending, setPricePending] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [imagePending, setImagePending] = useState(false);
  const fileRef = useRef(null);

  async function savePrice() {
    if (Number(price) <= 0 || !Number.isFinite(Number(price))) {
      setPriceError('Enter a price greater than zero.');
      setPrice(String(item.price));
      setEditingPrice(false);
      return;
    }
    if (Number(price) === Number(item.price)) {
      setEditingPrice(false);
      return;
    }
    setPricePending(true);
    setPriceError('');
    try {
      await onPatch(item, { price: Number(price) });
      setEditingPrice(false);
    } catch (error) {
      setPriceError(error.message || 'Price could not be saved.');
      setPrice(String(item.price));
      setEditingPrice(false);
    } finally {
      setPricePending(false);
    }
  }

  async function toggleAvailability(available) {
    try {
      await onPatch(item, { available });
    } catch {
      // The parent reports the failed update through its toast.
    }
  }

  async function changeImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setImagePending(true);
    try {
      const { url } = await upload(file);
      await onPatch(item, { image: url });
    } catch (error) {
      notify(error.message || 'Could not change the menu item image.');
    } finally {
      setImagePending(false);
      event.target.value = '';
    }
  }

  return (
    <div className={`menu-item-row ${item.available === false ? 'is-unavailable' : ''}`}>
      <label className="menu-select-cell">
        <input type="checkbox" checked={selected} onChange={event => onSelect(item._id, event.target.checked)} aria-label={`Select ${item.name}`} />
      </label>
      <InitialsTile name={item.name} image={item.image} className="menu-item-image" />
      <div className="menu-item-copy">
        <strong>{item.name}</strong>
        <span className="menu-item-description" title={item.description}>{item.description || 'No description'}</span>
        <VegMarker isVeg={item.isVeg} />
      </div>
      <div className="menu-price-control">
        {editingPrice ? (
          <input
            className="price-edit-input mono"
            type="number"
            min="0.01"
            step="1"
            value={price}
            autoFocus
            disabled={pricePending}
            aria-label={`Price for ${item.name}`}
            onChange={event => setPrice(event.target.value)}
            onBlur={savePrice}
            onKeyDown={event => {
              if (event.key === 'Enter') {
                event.preventDefault();
                event.currentTarget.blur();
              }
              if (event.key === 'Escape') {
                setPrice(String(item.price));
                setEditingPrice(false);
              }
            }}
          />
        ) : (
          <button className="price-edit-button mono" disabled={busy || pricePending} onClick={() => setEditingPrice(true)} title="Edit price">
            {money(item.price)}
          </button>
        )}
        {priceError && <span className="field-error price-error">{priceError}</span>}
      </div>
      <div className="availability-cell">
        <Toggle checked={item.available !== false} label={`${item.name} available`} disabled={busy} onChange={toggleAvailability} />
      </div>
      <div className="item-menu-wrap">
        <button className="icon-button kebab-button" aria-label={`Actions for ${item.name}`} aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}>•••</button>
        {menuOpen && (
          <div className="item-menu">
            <button onClick={() => { onEdit(item); setMenuOpen(false); }}>Edit</button>
            <button disabled={imagePending} onClick={() => fileRef.current?.click()}>{imagePending ? 'Uploading…' : 'Change image'}</button>
            <button className="menu-danger" onClick={() => { setDeleteConfirm(true); setMenuOpen(false); }}>Delete</button>
          </div>
        )}
        <input ref={fileRef} className="visually-hidden" type="file" accept="image/*" onChange={changeImage} />
      </div>
      {deleteConfirm && (
        <div className="item-delete-confirm" role="group" aria-label={`Delete ${item.name}`}>
          <span>Delete {item.name}?</span>
          <button className="button-text is-danger" disabled={busy} onClick={() => onDelete(item)}>Yes</button>
          <button className="button-text" onClick={() => setDeleteConfirm(false)}>No</button>
        </div>
      )}
    </div>
  );
}
