const router = require('express').Router();
const Restaurant = require('../models/Restaurant');

// Restaurant reads remain public for the customer ordering app.
router.get('/', async (req, res) => res.json(await Restaurant.find()));

router.get('/:id', async (req, res) => {
  const r = await Restaurant.findById(req.params.id);
  if (!r) return res.status(404).json({ message: 'Restaurant not found.' });
  res.json(r);
});

router.post('/', async (req, res) => res.status(201).json(await Restaurant.create(req.body)));

router.patch('/:id', async (req, res) =>
  res.json(await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })));

router.delete('/:id', async (req, res) => {
  const deleted = await Restaurant.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Restaurant not found.' });
  res.json({ ok: true, id: deleted._id });
});

router.post('/:id/menu', async (req, res) => {
  const r = await Restaurant.findById(req.params.id);
  if (!r) return res.status(404).json({ message: 'Restaurant not found.' });
  r.menu.push(req.body);
  await r.save();
  res.status(201).json(r);
});

router.patch('/:id/menu/:itemId', async (req, res) => {
  const r = await Restaurant.findById(req.params.id);
  if (!r) return res.status(404).json({ message: 'Restaurant not found.' });
  const item = r.menu.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Menu item not found.' });
  Object.assign(item, req.body);
  await r.save();
  res.json(r);
});

router.delete('/:id/menu/:itemId', async (req, res) => {
  const r = await Restaurant.findById(req.params.id);
  if (!r) return res.status(404).json({ message: 'Restaurant not found.' });
  const item = r.menu.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Menu item not found.' });
  r.menu.pull(req.params.itemId);
  await r.save();
  res.json(r);
});

module.exports = router;
