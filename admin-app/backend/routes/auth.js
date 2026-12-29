const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const sign = u => jwt.sign({ id: u._id, role: u.role, name: u.name }, process.env.JWT_SECRET, { expiresIn: '7d' });
const reply = u => ({ token: sign(u), user: { id: u._id, name: u.name, email: u.email, role: u.role, address: u.address } });

router.post('/register', async (req, res) => {
  const { name, email, password, phone, address } = req.body;
  if (await User.findOne({ email })) return res.status(400).json({ message: 'This email is already registered.' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), phone, address });
  res.status(201).json(reply(user));
});

router.post('/login', async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    return res.status(401).json({ message: 'Incorrect email or password.' });
  }
  res.json(reply(user));
});

module.exports = router;
