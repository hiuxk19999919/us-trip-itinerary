# Firebase 設定（共用 checklist）

## 1. 建立專案
1. 打開 [Firebase Console](https://console.firebase.google.com/)
2. 新增專案（例如 `us-trip-itinerary`）
3. 建立 **Firestore Database**（正式版／測試模式皆可，之後用 rules）
4. 專案設定 → 你的應用程式 → **Web** → 註冊 App，複製 config

## 2. 貼上設定
編輯 `firebase-config.js`，把 `YOUR_...` 換成 Firebase 給你的值。

## 3. 發佈保安規則
在 Firestore → Rules，貼上 `firestore.rules` 內容並 Publish。  
（而家係任何人有連結都可讀寫；之後可改成登入先改。）

## 4. 推上 GitHub Pages
```bash
git add firebase-config.js app.js index.html styles.css firestore.rules FIREBASE_SETUP.md
git commit -m "Enable shared checklist via Firebase"
git push
```
