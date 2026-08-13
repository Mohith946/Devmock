const admin = require('firebase-admin');

/**
 * Initializes firebase-admin once from the service-account values in .env.
 *
 * The private key is stored in the env file as a single line with literal "\n"
 * escapes, so it has to be expanded back into real newlines before use.
 */
function initFirebase() {
  if (admin.apps.length) return admin;

  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;

  if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
    throw new Error(
      'Missing Firebase service-account env vars (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY).'
    );
  }

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: FIREBASE_PROJECT_ID,
      clientEmail: FIREBASE_CLIENT_EMAIL,
      privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  });

  console.log(`[auth] firebase-admin initialized for project ${FIREBASE_PROJECT_ID}`);
  return admin;
}

module.exports = initFirebase;
