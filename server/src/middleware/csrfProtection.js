const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);

module.exports = (allowedOrigin) => (req, res, next) => {
  if (safeMethods.has(req.method)) return next();

  const origin = req.get('origin');
  const fetchSite = req.get('sec-fetch-site');
  if (fetchSite === 'cross-site' || (origin && origin !== allowedOrigin)) {
    return res.status(403).json({ message: 'Cross-origin request rejected' });
  }

  next();
};
