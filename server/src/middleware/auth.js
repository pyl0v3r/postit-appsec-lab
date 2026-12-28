const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async (req, res, next) => {
  const tokenCookie = (req.headers.cookie || '')
    .split(';')
    .map(cookie => cookie.trim())
    .find(cookie => cookie.startsWith('token='));
  const token = tokenCookie ? decodeURIComponent(tokenCookie.slice('token='.length)) : null;
  if (!token) return res.status(401).json({ message: 'No token' });

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });
    return res.status(401).json({ message: 'Invalid token' });
  }

  const user = await User.findById(decoded.userId).select('_id role');
  if (!user) return res.status(401).json({ message: 'User not found' });
  req.user = { userId: user._id.toString(), role: user.role || 'user' };
  next();
};
