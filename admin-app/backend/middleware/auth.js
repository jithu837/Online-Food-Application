const jwt = require('jsonwebtoken');

// auth() = any logged-in user, auth('admin') = only admin
module.exports = function auth(requiredRole) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Login required' });
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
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
