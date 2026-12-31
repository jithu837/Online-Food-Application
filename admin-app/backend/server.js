require('dotenv').config();
require('express-async-errors');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const app = express();
const allowedOrigins = (process.env.CLIENT_URLS ||
  'http://localhost:5173,http://localhost:5174,http://localhost:5175,http://127.0.0.1:5173,http://127.0.0.1:5174,http://127.0.0.1:5175,https://online-food-application-chi.vercel.app'
).split(',').map(origin => origin.trim()).filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin) ||
      /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)
    ) {
      return callback(null, true);
    }
    callback(new Error(`Origin ${origin} is not allowed by CORS`));
  }
}));
app.use(express.json());

app.get('/', (req, res) =>
  res.json({
    ok: true,
    service: 'CraveBite API',
    endpoints: ['/api/health', '/api/restaurants', '/api/orders', '/api/upload'],
  })
);
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/restaurants', require('./routes/restaurants'))
app.use('/api/orders', require('./routes/orders'));
app.use('/api/upload', require('./routes/upload'));

async function ensureAdmin() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return;
  if (await User.findOne({ role: 'admin' })) return;
  const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
  const existingUser = await User.findOne({ email: process.env.ADMIN_EMAIL });
  if (existingUser) {
    existingUser.password = password;
    existingUser.role = 'admin';
    await existingUser.save();
  } else {
    await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL,
      password,
      role: 'admin'
    });
  }
  console.log('Admin account configured from environment settings');
}

app.use((err, req, res, next) => {
  const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
  if (status >= 500) console.error('Request failed:', err.message);
  res.status(status).json({ message: status >= 500 ? 'The server could not complete the request.' : err.message });
});

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    await ensureAdmin();
    app.listen(process.env.PORT || 5000, () => console.log('API running on port', process.env.PORT || 5000));
  })
  .catch(err => console.error('MongoDB connection failed:', err.message));
