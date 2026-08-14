const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  try {
    const token = req.cookies && req.cookies.token;
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error('Missing JWT_SECRET in environment');
      return res.status(500).json({ message: 'Server configuration error' });
    }

    const payload = jwt.verify(token, secret);
    // Keep payload minimal: userId and role
    req.user = {
      userId: payload.userId,
      role: payload.role
    };

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};
