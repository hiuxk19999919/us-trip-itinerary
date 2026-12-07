/* Firebase Web App config — shared checklist / page content */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBgiAikL-EEn4sud2jwpkfVxwixEdKXURc",
  authDomain: "us-trip-94f15.firebaseapp.com",
  projectId: "us-trip-94f15",
  storageBucket: "us-trip-94f15.firebasestorage.app",
  messagingSenderId: "603988547576",
  appId: "1:603988547576:web:994bcf95dbef642f43e80d",
};

window.isFirebaseConfigured = function isFirebaseConfigured() {
  const cfg = window.FIREBASE_CONFIG || {};
  return Boolean(cfg.apiKey && !String(cfg.apiKey).startsWith("YOUR_"));
};
