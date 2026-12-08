// Role check. Use after authGuard, e.g. authorize('doctor') or authorize('patient', 'admin').
// Responds 403 when the logged-in user's role is not in the allowed list.
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: `Forbidden: requires role ${roles.join(' or ')}`,
    });
  }
  next();
};

module.exports = authorize;
