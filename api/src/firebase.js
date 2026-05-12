const admin = require("firebase-admin");
const fs = require("fs");
const path = require("path");

const serviceAccountPath =
  process.env.FIREBASE_SERVICE_ACCOUNT_PATH || "./serviceAccountKey.json";

if (!admin.apps.length) {
  const apiRoot = path.join(__dirname, "..");
  const resolvedServiceAccountPath = path.resolve(apiRoot, serviceAccountPath);

  if (fs.existsSync(resolvedServiceAccountPath)) {
    const serviceAccount = require(resolvedServiceAccountPath);

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  } else {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
  }
}

const db = admin.firestore();

module.exports = { admin, db };
