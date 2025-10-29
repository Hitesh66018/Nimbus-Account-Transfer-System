require('dotenv').config(); // load TOKEN from .env

const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });

  const [scheme, token] = authHeader.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Malformed token' });
  }

  if (token !== process.env.TOKEN) return res.status(403).json({ error: 'Invalid token' });

  next();
};

module.exports = authenticate;
