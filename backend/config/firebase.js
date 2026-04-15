const admin = require('firebase-admin');
const path = require('path');

// NOTE TO USER: Ensure you have your serviceAccountKey.json in this directory!
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const auth = admin.auth();

module.exports = { admin, db, auth };
