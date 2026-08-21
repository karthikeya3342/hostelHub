const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

module.exports = async (req, res, next) => {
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
    
    // Check user status in database
    const user = await User.findById(payload.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.status === "SUSPENDED") {
      return res.status(403).json({ message: 'User account is suspended' });
    }

    req.user = {
      userId: user._id.toString(),
      role: user.role
    };

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};
