const router = require('express').Router();
const mongoose = require('mongoose');
const Restaurant = require('../models/Restaurant');
const { requireAdminIfEnabled } = require('../middleware/security');

const ALLOWED_RESTAURANT_FIELDS = [
  'name', 'cuisine', 'address', 'image', 'isOpen',
  'rating', 'deliveryMinutes', 'costForTwo', 'offerText', 'isPureVeg', 'menu',
];
const ALLOWED_MENU_FIELDS = [
  'name', 'price', 'description', 'image', 'isVeg', 'available', 'category',
];

function pickFields(source, allowed) {
  const out = {};
  if (!source || typeof source !== 'object') return out;
  for (const key of allowed) {
    if (source[key] !== undefined) out[key] = source[key];
  }
  return out;
}

// Restaurant reads remain public for the customer ordering app.
router.get('/', async (req, res) => res.json(await Restaurant.find()));

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid restaurant ID.' });
  }
  const r = await Restaurant.findById(req.params.id);
  if (!r) return res.status(404).json({ message: 'Restaurant not found.' });
  res.json(r);
});

router.post('/', requireAdminIfEnabled(), async (req, res) => {
  const payload = pickFields(req.body, ALLOWED_RESTAURANT_FIELDS);
  res.status(201).json(await Restaurant.create(payload));
});

router.patch('/:id', requireAdminIfEnabled(), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid restaurant ID.' });
  }
  const payload = pickFields(req.body, ALLOWED_RESTAURANT_FIELDS);
  const updated = await Restaurant.findByIdAndUpdate(
    req.params.id,
    payload,
    { new: true, runValidators: true }
  );
  if (!updated) return res.status(404).json({ message: 'Restaurant not found.' });
  res.json(updated);
});

router.delete('/:id', requireAdminIfEnabled(), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid restaurant ID.' });
  }
  const deleted = await Restaurant.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Restaurant not found.' });
  res.json({ ok: true, id: deleted._id });
});

router.post('/:id/menu', requireAdminIfEnabled(), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid restaurant ID.' });
  }
  const r = await Restaurant.findById(req.params.id);
  if (!r) return res.status(404).json({ message: 'Restaurant not found.' });
  r.menu.push(pickFields(req.body, ALLOWED_MENU_FIELDS));
  await r.save();
  res.status(201).json(r);
});

router.patch('/:id/menu/:itemId', requireAdminIfEnabled(), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id) || !mongoose.isValidObjectId(req.params.itemId)) {
    return res.status(400).json({ message: 'Invalid restaurant or menu item ID.' });
  }
  const r = await Restaurant.findById(req.params.id);
  if (!r) return res.status(404).json({ message: 'Restaurant not found.' });
  const item = r.menu.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Menu item not found.' });
  Object.assign(item, pickFields(req.body, ALLOWED_MENU_FIELDS));
  await r.save();
  res.json(r);
});

router.delete('/:id/menu/:itemId', requireAdminIfEnabled(), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id) || !mongoose.isValidObjectId(req.params.itemId)) {
    return res.status(400).json({ message: 'Invalid restaurant or menu item ID.' });
  }
  const r = await Restaurant.findById(req.params.id);
  if (!r) return res.status(404).json({ message: 'Restaurant not found.' });
  const item = r.menu.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Menu item not found.' });
  r.menu.pull(req.params.itemId);
  await r.save();
  res.json(r);
});

module.exports = router;
