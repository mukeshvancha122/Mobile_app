# Forge Ops

Role-based inventory workspace built with Expo, TypeScript, React Navigation, and Firebase Auth + Firestore.

## Firebase setup

1. Create a Firebase project and a web app.
2. Enable Email/Password authentication.
3. Create a Cloud Firestore database.
4. Copy `.env.example` to `.env` and paste the web app config.
5. Deploy access rules and indexes:

```bash
npx firebase-tools deploy --only firestore:rules,firestore:indexes
```

6. Restart Expo so the public env values load.

```bash
npm install
npx expo start
```

The first owner sets up the business. After that, owners create every other account in Settings and share the email and password. People sign in with those credentials and cannot register themselves. Employees can view inventory, receive stock, and log usage. Expenses, analytics, and settings stay owner-only.

Inventory still uses the local preview catalog in this phase. Firestore inventory writes land in the next phase.
