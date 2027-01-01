/**
 * Lightweight security middleware (zero external dependencies):
 * - Hardened HTTP response headers
 * - In-memory per-IP rate limiting
 * - Optional strict admin auth gate controlled by REQUIRE_ADMIN_AUTH=true
 */
const auth = require('./auth');

function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}

function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map();

  // Periodically prune expired buckets so memory stays bounded
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }, Math.min(windowMs, 5 * 60 * 1000));
  if (typeof cleanup.unref === 'function') cleanup.unref();

  return (req, res, next) => {
    const ip =
      (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() ||
      req.socket.remoteAddress ||
      'unknown';
    const now = Date.now();
    let entry = hits.get(ip);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 1, resetAt: now + windowMs };
      hits.set(ip, entry);
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({ message });
    }
    return next();
  };
}

function requireAdminIfEnabled() {
  const enforce = process.env.REQUIRE_ADMIN_AUTH === 'true';
  if (!enforce) return (req, res, next) => next();
  return auth('admin');
}

function isPlainString(value) {
  return typeof value === 'string';
}

module.exports = {
  securityHeaders,
  createRateLimiter,
  requireAdminIfEnabled,
  isPlainString,
};
