// middlewares/authMiddleware.js
function isAuthenticated(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.status(401).json({ error: 'Accès non autorisé. Veuillez vous connecter.' });
}

module.exports = { isAuthenticated };