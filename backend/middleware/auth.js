const admin = require('firebase-admin');

/**
 * Verifies the Firebase ID token sent by the React client as
 * "Authorization: Bearer <token>" and attaches the decoded user to req.user.
 *
 * Only the /api management routes use this. The public /mock routes are
 * deliberately unauthenticated so mocked APIs can be called from anywhere.
 */
async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Missing Authorization: Bearer <firebase-id-token> header' });
  }

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = { uid: decoded.uid, email: decoded.email, name: decoded.name };
    next();
  } catch (err) {
    const expired = err.code === 'auth/id-token-expired';
    res.status(401).json({
      error: expired ? 'Session expired — please sign in again' : 'Invalid authentication token',
    });
  }
}

module.exports = requireAuth;
