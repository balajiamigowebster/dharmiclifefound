const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dlf-jws-fallback-secret-change-in-env';

/**
 * Sign a JWS (JSON Web Signature) token using HS256 with NO expiration date.
 * @param {object} payload - Claims to embed in the JWS token
 * @returns {string} Signed JWS token
 */
function signJwsToken(payload) {
  return jwt.sign(payload, JWT_SECRET, {
    algorithm: 'HS256'
    // No expiresIn: token does not expire
  });
}

/**
 * Verify a JWS token from the Authorization: Bearer <token> header.
 * @param {string} token
 * @returns {object} Decoded payload
 */
function verifyJwsToken(token) {
  return jwt.verify(token, JWT_SECRET, {
    algorithms: ['HS256']
  });
}

/**
 * Express middleware to require a valid JWS Bearer token.
 */
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Missing or invalid Authorization header'
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Empty token'
    });
  }

  try {
    const decoded = verifyJwsToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Invalid JWS signature'
    });
  }
}

module.exports = {
  signJwsToken,
  verifyJwsToken,
  requireAuth
};
