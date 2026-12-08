const jwt = require('jsonwebtoken');

// Verifies the "Authorization: Bearer <token>" header.
// On success attaches req.user = { id, role }; otherwise responds 401.
const authGuard = (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'Not authorised: token missing' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError'
        ? 'Not authorised: token expired'
        : 'Not authorised: token invalid';
    return res.status(401).json({ success: false, message });
  }
};

module.exports = authGuard;
