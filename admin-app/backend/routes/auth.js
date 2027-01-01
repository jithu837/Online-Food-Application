const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isPlainString } = require('../middleware/security');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_COOLDOWN_MS = 30 * 1000;
const otpCooldowns = new Map();

function normalizePhone(raw) {
  if (!isPlainString(raw)) return null;
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`; // Default India (+91)
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return null;
}

function getMsg91Config() {
  return {
    authKey: (process.env.MSG91_AUTH_KEY || '').trim(),
    templateId: (process.env.MSG91_TEMPLATE_ID || '').trim(),
    otpExpiry: Number(process.env.MSG91_OTP_EXPIRY || 10),
  };
}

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
  user: {
    id: u._id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    address: u.address,
  },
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
    phone: normalizePhone(phone) || undefined,
    address: isPlainString(address) ? address.trim().slice(0, 240) : undefined,
    role: 'customer',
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
  if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Incorrect email or password.' });
  }
  res.json(reply(user, secret));
});

// ==================== MSG91 Mobile OTP (BACKEND ONLY) ====================

router.post('/otp/send', async (req, res) => {
  const mobile = normalizePhone(req.body?.phone);
  if (!mobile) {
    return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number.' });
  }

  const { authKey, templateId, otpExpiry } = getMsg91Config();
  if (!authKey) {
    return res.status(503).json({
      message: 'SMS OTP is temporarily unavailable. Please sign in with Email or Google.',
    });
  }
  if (!templateId) {
    return res.status(503).json({
      message: 'SMS OTP is temporarily unavailable. Please sign in with Email or Google.',
    });
  }

  const lastSent = otpCooldowns.get(mobile) || 0;
  const remainingMs = OTP_COOLDOWN_MS - (Date.now() - lastSent);
  if (remainingMs > 0) {
    return res.status(429).json({
      message: `Please wait ${Math.ceil(remainingMs / 1000)}s before requesting another OTP.`,
    });
  }

  const params = new URLSearchParams({
    template_id: templateId,
    mobile,
    otp_length: '6',
    otp_expiry: String(otpExpiry),
  });

  const msgRes = await fetch(`https://control.msg91.com/api/v5/otp?${params.toString()}`, {
    method: 'POST',
    headers: {
      authkey: authKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  });
  const data = await msgRes.json().catch(() => ({}));

  if (!msgRes.ok || data?.type === 'error') {
    const safeMsg = typeof data?.message === 'string' && !data.message.includes(authKey)
      ? data.message
      : 'Could not send OTP right now. Check MSG91 template & IP whitelist settings.';
    return res.status(502).json({ message: safeMsg });
  }

  otpCooldowns.set(mobile, Date.now());
  res.json({ ok: true, mobile, message: 'OTP sent successfully.' });
});

router.post('/otp/resend', async (req, res) => {
  const mobile = normalizePhone(req.body?.phone);
  if (!mobile) {
    return res.status(400).json({ message: 'Please enter a valid mobile number.' });
  }

  const { authKey } = getMsg91Config();
  if (!authKey) {
    return res.status(503).json({ message: 'SMS OTP is temporarily unavailable. Please try Email or Google.' });
  }

  const retryType = req.body?.retryType === 'voice' ? 'voice' : 'text';
  const params = new URLSearchParams({ mobile, retrytype: retryType });
  const msgRes = await fetch(`https://control.msg91.com/api/v5/otp/retry?${params.toString()}`, {
    method: 'GET',
    headers: { authkey: authKey },
  });
  const data = await msgRes.json().catch(() => ({}));

  if (!msgRes.ok || data?.type === 'error') {
    return res.status(502).json({
      message: typeof data?.message === 'string' ? data.message : 'Could not resend OTP.',
    });
  }

  otpCooldowns.set(mobile, Date.now());
  res.json({ ok: true, message: 'OTP resent successfully.' });
});

router.post('/otp/verify', async (req, res) => {
  const mobile = normalizePhone(req.body?.phone);
  const otp = isPlainString(req.body?.otp) ? req.body.otp.replace(/\D/g, '') : '';
  const name = isPlainString(req.body?.name) ? req.body.name.trim().slice(0, 80) : '';

  if (!mobile) {
    return res.status(400).json({ message: 'Please enter a valid mobile number.' });
  }
  if (otp.length < 4 || otp.length > 8) {
    return res.status(400).json({ message: 'Please enter the 6-digit OTP sent to your phone.' });
  }

  const { authKey } = getMsg91Config();
  if (!authKey) {
    return res.status(503).json({ message: 'SMS OTP is temporarily unavailable. Please try Email or Google.' });
  }

  const params = new URLSearchParams({ otp, mobile });
  const msgRes = await fetch(`https://control.msg91.com/api/v5/otp/verify?${params.toString()}`, {
    method: 'GET',
    headers: { authkey: authKey },
  });
  const data = await msgRes.json().catch(() => ({}));

  if (!msgRes.ok || data?.type === 'error') {
    return res.status(401).json({
      message: typeof data?.message === 'string' && !data.message.includes(authKey)
        ? data.message
        : 'Invalid or expired OTP. Please try again.',
    });
  }

  let user = await User.findOne({ phone: mobile });
  if (!user) {
    user = await User.create({
      name: name || `Guest ${mobile.slice(-4)}`,
      phone: mobile,
      role: 'customer',
    });
  } else if (name && (!user.name || user.name.startsWith('Guest '))) {
    user.name = name;
    await user.save();
  }

  const secret = (process.env.JWT_SECRET || '').trim();
  const token = secret ? sign(user, secret) : undefined;

  res.json({
    ok: true,
    token,
    user: {
      id: user._id,
      uid: String(user._id),
      name: user.name,
      email: user.email || '',
      phone: `+${mobile}`,
      role: user.role,
    },
  });
});

module.exports = router;
