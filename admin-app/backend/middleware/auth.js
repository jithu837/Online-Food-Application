const jwt = require('jsonwebtoken');

// auth() = any logged-in user, auth('admin') = only admin
module.exports = function auth(requiredRole) {
  return (req, res, next) => {
    const secret = (process.env.JWT_SECRET || '').trim();
    if (!secret) {
      return res.status(503).json({ message: 'Authentication service is not configured.' });
    }
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
    if (!token) return res.status(401).json({ message: 'Login required' });
    try {
      const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
      if (requiredRole && payload.role !== requiredRole) {
        return res.status(403).json({ message: 'Not allowed' });
      }
      req.user = payload;
      next();
    } catch {
      res.status(401).json({ message: 'Your session has expired. Please log in again.' });
    }
  };
};
