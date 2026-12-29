const router = require('express').Router();
const Order = require('../models/Order');
const auth = require('../middleware/auth');

// Guest checkout is supported by the customer app.
router.post('/', async (req, res) => {
  const { clientOrderId, restaurant, restaurantName, items, total, address, paymentMethod } = req.body;
  if (!restaurant || !Array.isArray(items) || items.length === 0 || !address?.trim()) {
    return res.status(400).json({ message: 'Restaurant, items, and delivery address are required.' });
  }

  if (clientOrderId) {
    const existing = await Order.findOne({ clientOrderId });
    if (existing) return res.json(existing);
  }

  try {
    const order = await Order.create({
      clientOrderId,
      restaurant,
      restaurantName,
      items,
      total,
      address: address.trim(),
      paymentMethod,
      status: 'PLACED'
    });
    res.status(201).json(order);
  } catch (error) {
    if (error.code !== 11000 || !clientOrderId) throw error;
    const existing = await Order.findOne({ clientOrderId });
    if (!existing) throw error;
    res.json(existing);
  }
});

// Customer: view their own orders
router.get('/mine', auth(), async (req, res) =>
  res.json(await Order.find({ user: req.user.id }).sort('-createdAt')));

// Public admin dashboard endpoint
router.get('/', async (req, res) =>
  res.json(await Order.find().sort('-createdAt')));

router.patch('/:id/status', async (req, res) => {
  const allowedStatuses = ['PLACED', 'ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];
  if (!allowedStatuses.includes(req.body.status)) {
    return res.status(400).json({ message: 'Please provide a valid order status.' });
  }
  const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  res.json(order);
});

// Customer: cancel an order only while its status is PLACED
router.patch('/:id/cancel', auth(), async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, user: req.user.id });
  if (!o) return res.status(404).json({ message: 'Order not found.' });
  if (o.status !== 'PLACED') return res.status(400).json({ message: 'This order can no longer be canceled.' });
  o.status = 'CANCELLED';
  await o.save();
  res.json(o);
});

module.exports = router;
