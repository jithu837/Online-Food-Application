const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isPlainString } = require('../middleware/security');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function requireJwtSecret(res) {
  const secret = (process.env.JWT_SECRET || '').trim();
  if (!secret) {
    res.status(503).json({ message: 'Authentication service is not configured.' });
    return null;
  }
  return secret;
}

const sign = (u, secret) =>
  jwt.sign({ id: u._id, role: u.role, name: u.name }, secret, {
    expiresIn: '7d',
    algorithm: 'HS256',
  });

const reply = (u, secret) => ({
  token: sign(u, secret),
  user: { id: u._id, name: u.name, email: u.email, role: u.role, address: u.address },
});

router.post('/register', async (req, res) => {
  const secret = requireJwtSecret(res);
  if (!secret) return;

  const { name, email, password, phone, address } = req.body || {};
  if (!isPlainString(name) || !name.trim()) {
    return res.status(400).json({ message: 'Please provide a valid name.' });
  }
  if (!isPlainString(email) || !EMAIL_RE.test(email.trim())) {
    return res.status(400).json({ message: 'Please provide a valid email address.' });
  }
  if (!isPlainString(password) || password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.findOne({ email: normalizedEmail })) {
    return res.status(400).json({ message: 'This email is already registered.' });
  }

  const user = await User.create({
    name: name.trim().slice(0, 80),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 12),
    phone: isPlainString(phone) ? phone.trim().slice(0, 20) : undefined,
    address: isPlainString(address) ? address.trim().slice(0, 240) : undefined,
    role: 'customer', // Never allow self-registration as admin
  });
  res.status(201).json(reply(user, secret));
});

router.post('/login', async (req, res) => {
  const secret = requireJwtSecret(res);
  if (!secret) return;

  const { email, password } = req.body || {};
  if (!isPlainString(email) || !isPlainString(password)) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Incorrect email or password.' });
  }
  res.json(reply(user, secret));
});

module.exports = router;
