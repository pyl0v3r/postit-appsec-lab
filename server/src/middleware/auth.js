const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const tokenCookie = (req.headers.cookie || '')
    .split(';')
    .map(cookie => cookie.trim())
    .find(cookie => cookie.startsWith('token='));
  const token = tokenCookie ? decodeURIComponent(tokenCookie.slice('token='.length)) : null;
  if (!token) return res.status(401).json({ message: 'No token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });
    return res.status(401).json({ message: 'Invalid token' });
  }
};
