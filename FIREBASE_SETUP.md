# Firebase setup (shared checklist)

## 1. Create a project
1. Open [Firebase Console](https://console.firebase.google.com/)
2. Create a project (e.g. `us-trip-itinerary`)
3. Create a **Firestore Database** (production or test mode; use rules next)
4. Project settings → Your apps → **Web** → register the app and copy the config

## 2. Paste config
Edit `firebase-config.js` and replace `YOUR_...` with the values from Firebase.

## 3. Publish security rules
In Firestore → Rules, paste `firestore.rules` and Publish.  
(Anyone with the link can read/write for now; switch to auth later if needed.)

## 4. Push to GitHub Pages
```bash
git add firebase-config.js app.js index.html styles.css firestore.rules FIREBASE_SETUP.md
git commit -m "Enable shared checklist via Firebase"
git push
```
