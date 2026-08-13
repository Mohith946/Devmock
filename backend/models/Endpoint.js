const mongoose = require('mongoose');

/**
 * Normalizes whatever the user typed into a canonical stored path.
 *
 *   "api/users"    -> "/api/users"
 *   "/api/users/"  -> "/api/users"
 *   "  /users  "   -> "/users"
 *
 * Paths stay case-sensitive, matching how real HTTP routing behaves.
 */
function normalizePath(raw) {
  let path = String(raw || '').trim();
  if (!path.startsWith('/')) path = `/${path}`;
  path = path.replace(/\/+/g, '/');
  if (path.length > 1) path = path.replace(/\/+$/, '');
  return path;
}

const endpointSchema = new mongoose.Schema(
  {
    // Firebase uid of the owner — the ":userId" segment of the public mock URL.
    userId: {
      type: String,
      required: true,
      index: true,
    },
    endpointPath: {
      type: String,
      required: [true, 'An endpoint path is required'],
      set: normalizePath,
      validate: {
        validator: (v) => /^\/[A-Za-z0-9\-._~/]*$/.test(v),
        message: 'Path may only contain letters, numbers and - . _ ~ / characters',
      },
    },
    // The response body, stored as parsed JSON so it can be handed straight to res.json().
    jsonPayload: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    // Status code the mock route replies with. Lets students demo 404/500 handling too.
    statusCode: {
      type: Number,
      default: 200,
      min: 100,
      max: 599,
    },
    // Incremented every time the public mock route serves this endpoint.
    hitCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true, minimize: false }
);

// One payload per path per user — creating the same path twice is an update, not a duplicate.
endpointSchema.index({ userId: 1, endpointPath: 1 }, { unique: true });

module.exports = mongoose.model('Endpoint', endpointSchema);
module.exports.normalizePath = normalizePath;
