// Google sign-in (Firebase project "apex-sat-f9832"). This web config is public by design: access is
// controlled by the Firestore rules in firestore.rules and the authorized domains in Firebase Authentication.
// Set it back to null to turn accounts off (every visit then starts fresh).
window.APEX_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBs2AR9Aq-_fiTh12E7zgYdsiK82lEdm-Y',
  authDomain: 'apex-sat-f9832.firebaseapp.com',
  projectId: 'apex-sat-f9832',
  storageBucket: 'apex-sat-f9832.firebasestorage.app',
  messagingSenderId: '337785365',
  appId: '1:337785365:web:ebe49f0b0c35b59776541c',
};

// On the live site, Google sign-in runs through this site's own address (vercel.json forwards /__/auth/* to
// Firebase). That keeps sign-in working in browsers that block pop-ups or third-party cookies. Each host listed
// here must also be an authorized redirect URI (https://<host>/__/auth/handler) on the Google OAuth client.
if (['apex-sat-teal.vercel.app'].includes(location.hostname)) window.APEX_FIREBASE_CONFIG.authDomain = location.host;
