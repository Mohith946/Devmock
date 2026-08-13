const express = require('express');
const Endpoint = require('../models/Endpoint');

const { normalizePath } = Endpoint;

const router = express.Router();

/**
 * ============================================================
 *  THE CORE FEATURE
 * ============================================================
 * A single dynamic wildcard route that stands in for every mock API
 * every user has ever created.
 *
 *   GET /mock/:userId/api/users
 *          |      |     \_ everything after the uid is the endpoint path
 *          |      \_ the owner's Firebase uid
 *          \_ mount point
 *
 * Express fills `req.params[0]` with whatever the trailing `*` matched
 * ("api/users"), which is looked up against the stored endpointPath and
 * replayed as a genuine JSON HTTP response — right status code, right
 * Content-Type, no auth required.
 */
router.get('/:userId/*', async (req, res, next) => {
  const { userId } = req.params;
  const endpointPath = normalizePath(req.params[0]);

  try {
    const endpoint = await Endpoint.findOne({ userId, endpointPath });

    if (!endpoint) {
      return res.status(404).json({
        error: 'No mock endpoint registered at this path',
        userId,
        endpointPath,
        hint: 'Create it from the DevMock dashboard, then try again.',
      });
    }

    // Fire-and-forget usage counter — never let it delay or fail the response.
    Endpoint.updateOne({ _id: endpoint._id }, { $inc: { hitCount: 1 } }).catch(() => {});

    res
      .status(endpoint.statusCode || 200)
      .set('X-Powered-By', 'DevMock')
      .json(endpoint.jsonPayload);
  } catch (err) {
    next(err);
  }
});

// A bare /mock/:userId with no path at all — help the caller out.
router.get('/:userId', (req, res) => {
  res.status(400).json({
    error: 'Add the endpoint path after the user id',
    example: `/mock/${req.params.userId}/api/users`,
  });
});

module.exports = router;
