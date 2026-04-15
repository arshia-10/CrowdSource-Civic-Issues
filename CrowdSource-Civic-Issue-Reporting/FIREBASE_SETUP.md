# Firebase Setup Guide for Fix My City

Firebase authentication has been integrated into the application. Follow these steps to set up your Firebase project.

## Prerequisites

- Firebase account (create at https://firebase.google.com)
- Node.js and npm installed

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click **"Add project"** or **"Create a project"**
3. Enter project name: `fixmycity` (or your preferred name)
4. Accept the terms and create the project
5. Wait for the project to be created

## Step 2: Set Up Authentication

1. In Firebase Console, go to **Build** > **Authentication**
2. Click **Get started**
3. Enable **Email/Password** authentication:
   - Click on **Email/Password** provider
   - Toggle **Enabled** to ON
   - Click **Save**

## Step 3: Create a Firestore Database

1. In Firebase Console, go to **Build** > **Firestore Database**
2. Click **Create database**
3. Start in **Production mode** (you can change security rules later)
4. Select a location (recommended: closest to you or your users)
5. Click **Create**

## Step 4: Set Firestore Security Rules (Optional for Development)

For **development testing**, you can allow all reads/writes temporarily:

1. In Firestore Database, go to **Rules** tab
2. Replace the default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;  // ONLY FOR TESTING - Change for production
    }
  }
}
```

3. Click **Publish**

**⚠️ Important:** This rule allows anyone to access the database. For production, implement proper security rules.

## Step 5: Get Your Firebase Credentials

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Click **General** tab
3. Scroll to **Your apps** section
4. Click **Web** icon (</> symbol)
5. Copy the Firebase config:

```javascript
{
  "apiKey": "YOUR_API_KEY",
  "authDomain": "YOUR_AUTH_DOMAIN",
  "projectId": "YOUR_PROJECT_ID",
  "storageBucket": "YOUR_STORAGE_BUCKET",
  "messagingSenderId": "YOUR_MESSAGING_SENDER_ID",
  "appId": "YOUR_APP_ID"
}
```

## Step 6: Update Environment Variables

1. Open `.env.local` in the project root
2. Replace the placeholder values with your Firebase credentials:

```env
VITE_FIREBASE_API_KEY=YOUR_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID
```

3. Save the file

## Step 7: Run the Application

```bash
npm install  # Install dependencies
npm run dev   # Start development server
```

The app will be available at `http://localhost:3001`

## Testing the Authentication Flow

### Sign Up Flow:
1. Go to the app
2. Click **Register** tab
3. Fill in the form:
   - Full Name: Enter your name
   - Email: Use a valid email
   - Mobile: Use an Indian phone number (e.g., 9876543210)
   - Password: Create a strong password
4. Select **Password** as authentication method
5. Check the terms checkbox
6. Click **Create Account**
7. Upon successful registration, user data is stored in Firestore and you are logged in

### Sign In Flow:
1. Go to the app
2. Click **Login** tab
3. Enter your email and password
4. Click **Sign In**
5. User data loads from Firestore and you see the dashboard

### Data Storage:
- User profiles are stored in Firestore under `users` collection
- Authentication credentials are managed by Firebase Auth
- Each user document contains personal info, address, and preferences

## Troubleshooting

### "Firebase not initialized" error:
- Check that `.env.local` has all Firebase variables set
- Ensure values are correct and match your Firebase project
- Restart the development server after changing `.env.local`

### "Email already in use" error:
- The email is already registered in your Firebase project
- Use a different email or delete the user from Firebase Console > Authentication > Users

### "Permission denied" error:
- Check Firestore security rules
- Ensure you've published the temporary development rules
- Review rules in Firebase Console > Firestore Database > Rules

### Authentication not persisting:
- Clear browser localStorage and try again
- Check browser permissions for cookies/local storage
- Ensure `browserLocalPersistence` is enabled in auth.ts

## Production Deployment

Before deploying to production:

1. **Set proper Firestore security rules** - Don't use `allow read, write: if true`
2. **Use Firebase Hosting** (optional):
   - Run `npm run build`
   - Install Firebase CLI: `npm install -g firebase-tools`
   - Run `firebase login` and `firebase init`
   - Run `firebase deploy`
3. **Enable CORS if using custom backend**
4. **Update environment variables** in production with actual values
5. **Review Firebase pricing** - Make sure you understand the costs

## File Structure

```
src/
├── firebase.ts          # Firebase configuration
├── auth.ts              # Authentication functions using Firebase
└── components/
    └── portal/
        └── AuthSystem.tsx  # Sign up/Sign in UI
```

## Learn More

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Firestore Database](https://firebase.google.com/docs/firestore)
- [Firebase Security Rules](https://firebase.google.com/docs/rules)

---

**Questions?** Check the Firebase Console documentation or Firebase community forums.
