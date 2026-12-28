module.exports = ({ Model, idParam, resourceName, requestProperty }) => async (req, res, next) => {
  const resource = await Model.findById(req.params[idParam]);

  if (!resource) {
    return res.status(404).json({ message: `${resourceName} not found` });
  }

  const isOwner = resource.author.toString() === req.user.userId;
  const canModerate = ['admin', 'moderator'].includes(req.user.role);
  if (!isOwner && !canModerate) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  req[requestProperty] = resource;
  next();
};
