require('dotenv').config();
require('express-async-errors');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const { validateEnv } = require('./config/env');
const { securityHeaders, createRateLimiter } = require('./middleware/security');

validateEnv();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(securityHeaders);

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
    const err = new Error('Origin is not allowed by CORS');
    err.status = 403;
    callback(err);
  }
}));

app.use(express.json({ limit: '1mb' }));

const generalLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 400,
  message: 'Too many requests. Please slow down and try again.',
});
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: 'Too many authentication attempts. Please try again later.',
});
const uploadLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: 'Too many upload requests. Please try again later.',
});

app.use('/api', generalLimiter);

app.get('/', (req, res) =>
  res.json({
    ok: true,
    service: 'CraveBite API',
    endpoints: ['/api/health', '/api/restaurants', '/api/orders', '/api/upload'],
  })
);
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/restaurants', require('./routes/restaurants'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/upload', uploadLimiter, require('./routes/upload'));

async function ensureAdmin() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return;
  if (await User.findOne({ role: 'admin' })) return;
  const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
  const email = String(process.env.ADMIN_EMAIL).trim().toLowerCase();
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    existingUser.password = password;
    existingUser.role = 'admin';
    await existingUser.save();
  } else {
    await User.create({
      name: 'Admin',
      email,
      password,
      role: 'admin'
    });
  }
  console.log('Admin account configured from environment settings');
}

app.use((err, req, res, next) => {
  const status = err.status || (err.name === 'ValidationError' ? 400 : err.name === 'CastError' ? 400 : 500);
  if (status >= 500) console.error('Request failed:', err.name || 'Error', err.message);
  res.status(status).json({
    message: status >= 500 ? 'The server could not complete the request.' : err.message
  });
});

const PORT = Number(process.env.PORT || 5000);
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    await ensureAdmin();
    app.listen(PORT, () => console.log('API running on port', PORT));
  })
  .catch(err => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
