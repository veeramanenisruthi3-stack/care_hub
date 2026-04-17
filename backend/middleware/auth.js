const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ error: 'Access Denied: No token provided' });

  try {
    const verified = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET || 'fallbacksecret');
    req.user = verified; // { id, role }
    next();
  } catch (error) {
    res.status(400).json({ error: 'Invalid Token' });
  }
};

const verifyRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access Denied: You do not have permission' });
    }
    next();
  };
};

module.exports = { verifyToken, verifyRole };
