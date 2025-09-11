# Diploma Students — Free Study Materials Website

This repository contains a complete, free-stack web app to host and serve diploma-study PDF materials organized by year and branch. It uses Firebase (free tier) for backend services: Authentication, Firestore (metadata), Storage (PDFs), and Hosting.

What you get:
- Home page with intro
- Browse by Year (1st, 2nd, 3rd) -> Branches (CME, ECE, EEE, MECH, CCN, CIVIL)
- View (in-browser) and Download PDFs
- Admin upload (protected by Google sign-in and admin-email check)
- Search bar
- Contact page and student quotes
- Theme (color) selector
- Security rules for Firestore & Storage (admin-only uploads)

Admin email used in examples: katreddiadhisheshu@gmail.com
(Replace with your admin email in Firebase rules and config if different.)

This README explains setup, configuration, and free deployment steps.

---

Quick Architecture
- Frontend: Static single-page app (HTML/CSS/JS) using Firebase Web SDK (no build tools)
- Backend-as-a-Service: Firebase (Auth, Firestore, Storage)
- Hosting: Firebase Hosting (free tier)
- Security: Firestore & Storage rules restrict writes to authenticated admin only

Files included
- index.html — main UI
- styles.css — styling and themes
- app.js — main client logic (Firebase integration, browsing, search, upload)
- firebase-config.js — placeholder for your Firebase project config
- firestore.rules — Firestore rules (restrict editorial actions)
- storage.rules — Storage rules (allow upload only to admin)
- README.md — this file

---

Setup Steps (detailed)
1. Create a Firebase project (https://console.firebase.google.com/) — free tier is fine.
2. In Firebase Console:
   - Enable Authentication > Sign-In method > Google (for admin sign-in).
   - Create Firestore database in production or test mode (we'll add rules).
   - Enable Storage (default bucket).
   - Create a Firebase Hosting site (you can deploy from CLI).
3. Copy your Firebase config (Project Settings -> SDK setup) and paste it into firebase-config.js (see file).
4. Replace the ADMIN_EMAIL constant in app.js and in firestore.rules & storage.rules with your admin email (we use katreddiadhisheshu@gmail.com as example).
5. Setup Firestore rules and Storage rules:
   - In Firebase Console > Firestore > Rules: paste content from firestore.rules.
   - In Firebase Console > Storage > Rules: paste content from storage.rules.
6. Testing locally:
   - Open index.html in a browser (you can use a local server such as `npx http-server` or `python -m http.server`).
7. Deploy to Firebase Hosting (free):
   - Install Firebase CLI: `npm install -g firebase-tools`
   - `firebase login`
   - `firebase init hosting` (choose the project and set public directory to where index.html lives)
   - `firebase deploy`
   - Your site will be hosted on a free public URL with SSL.

Alternative free hosting:
- GitHub Pages (frontend only) + keep Firebase for backend.
- Netlify or Vercel for frontend; still use Firebase for DB/storage.

---

Data model (Firestore)
Collection: materials
Each document:
- title: string
- year: string (e.g., "1st", "2nd", "3rd")
- branch: string (e.g., "CME")
- storagePath: string (Storage path, e.g., "materials/1st/CME/123_file.pdf")
- downloadUrl: string (public download URL generated and stored for convenience)
- uploadedBy: string (email)
- createdAt: timestamp
- description: optional string

---

Security notes
- Visitors can read materials; only admin (authenticated with the configured ADMIN_EMAIL) can upload.
- Firestore and Storage rules enforce this.
- Make sure to replace the example ADMIN_EMAIL with your real admin email.

---

If you want, I can:
- Create a GitHub repository and push these files for you (I can prepare a PR if you want).
- Walk you step-by-step through creating the Firebase project and deploying.
- Help adjust design, add pagination, or add roles.

Which of these would you like me to do next?