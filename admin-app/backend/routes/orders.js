const router = require('express').Router();
const mongoose = require('mongoose');
const Order = require('../models/Order');
const auth = require('../middleware/auth');
const { isPlainString, requireAdminIfEnabled } = require('../middleware/security');

const ALLOWED_STATUSES = ['PLACED', 'ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];
const ALLOWED_PAYMENTS = ['COD', 'ONLINE'];

// Guest checkout is supported by the customer app.
router.post('/', async (req, res) => {
  const { clientOrderId, restaurant, restaurantName, items, total, address, paymentMethod } = req.body || {};

  if (!restaurant || !mongoose.isValidObjectId(restaurant)) {
    return res.status(400).json({ message: 'Please provide a valid restaurant ID.' });
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
    return res.status(400).json({ message: 'Order must include between 1 and 100 items.' });
  }
  if (!isPlainString(address) || !address.trim()) {
    return res.status(400).json({ message: 'Delivery address is required.' });
  }

  const sanitizedItems = [];
  for (const item of items) {
    const price = Number(item?.price);
    const qty = Number(item?.qty);
    if (!isPlainString(item?.name) || !item.name.trim() || !Number.isFinite(price) || price < 0 || !Number.isInteger(qty) || qty < 1 || qty > 99) {
      return res.status(400).json({ message: 'One or more order items are invalid.' });
    }
    sanitizedItems.push({ name: item.name.trim().slice(0, 140), price, qty });
  }

  const numericTotal = Number(total);
  if (!Number.isFinite(numericTotal) || numericTotal < 0) {
    return res.status(400).json({ message: 'Order total must be a valid non-negative number.' });
  }

  const safeClientOrderId = isPlainString(clientOrderId) && clientOrderId.trim()
    ? clientOrderId.trim().slice(0, 64)
    : undefined;

  if (safeClientOrderId) {
    const existing = await Order.findOne({ clientOrderId: safeClientOrderId });
    if (existing) return res.json(existing);
  }

  try {
    const order = await Order.create({
      clientOrderId: safeClientOrderId,
      restaurant,
      restaurantName: isPlainString(restaurantName) ? restaurantName.trim().slice(0, 120) : undefined,
      items: sanitizedItems,
      total: numericTotal,
      address: address.trim().slice(0, 400),
      paymentMethod: ALLOWED_PAYMENTS.includes(paymentMethod) ? paymentMethod : 'COD',
      status: 'PLACED',
    });
    res.status(201).json(order);
  } catch (error) {
    if (error.code !== 11000 || !safeClientOrderId) throw error;
    const existing = await Order.findOne({ clientOrderId: safeClientOrderId });
    if (!existing) throw error;
    res.json(existing);
  }
});

// Customer: view their own orders
router.get('/mine', auth(), async (req, res) =>
  res.json(await Order.find({ user: req.user.id }).sort('-createdAt')));

// Admin dashboard endpoint (set REQUIRE_ADMIN_AUTH=true once Admin Login UI is added)
router.get('/', requireAdminIfEnabled(), async (req, res) =>
  res.json(await Order.find().sort('-createdAt')));

router.patch('/:id/status', requireAdminIfEnabled(), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid order ID.' });
  }
  if (!isPlainString(req.body?.status) || !ALLOWED_STATUSES.includes(req.body.status)) {
    return res.status(400).json({ message: 'Please provide a valid order status.' });
  }
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  res.json(order);
});

// Customer: cancel an order only while its status is PLACED
router.patch('/:id/cancel', auth(), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid order ID.' });
  }
  const o = await Order.findOne({ _id: req.params.id, user: req.user.id });
  if (!o) return res.status(404).json({ message: 'Order not found.' });
  if (o.status !== 'PLACED') return res.status(400).json({ message: 'This order can no longer be canceled.' });
  o.status = 'CANCELLED';
  await o.save();
  res.json(o);
});

module.exports = router;
