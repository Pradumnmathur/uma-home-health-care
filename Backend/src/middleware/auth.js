function requireAdmin(req, res, next) {
  if (!req.session || !req.session.adminId) {
    return res.status(401).json({ message: 'Please sign in to continue.' });
  }
  next();
}
module.exports = { requireAdmin };
