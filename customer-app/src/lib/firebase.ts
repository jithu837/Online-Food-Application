import { Platform } from 'react-native';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Analytics, getAnalytics, isSupported, logEvent } from 'firebase/analytics';
import {
  Auth,
  GoogleAuthProvider,
  User,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';

/**
 * Firebase client configuration loaded strictly from environment variables.
 * IMPORTANT: EXPO_PUBLIC_* values are bundled into client JS and are NOT secret.
 * Protect this project with Google Cloud API key HTTP-referrer restrictions
 * and Firebase Security Rules (see firestore.rules and storage.rules).
 */
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId
);

export interface AuthUserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  photoURL?: string;
  authProvider?: 'firebase' | 'msg91';
}

const app: FirebaseApp | null = isFirebaseConfigured
  ? getApps().length > 0
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

const auth: Auth | null = app ? getAuth(app) : null;

let analyticsPromise: Promise<Analytics | null> | null = null;

function getAnalyticsSafe(): Promise<Analytics | null> {
  if (!app || Platform.OS !== 'web' || typeof window === 'undefined') {
    return Promise.resolve(null);
  }
  if (!analyticsPromise) {
    analyticsPromise = isSupported()
      .then((supported) => (supported ? getAnalytics(app) : null))
      .catch(() => null);
  }
  return analyticsPromise;
}

if (app && Platform.OS === 'web' && typeof window !== 'undefined') {
  getAnalyticsSafe().catch(() => {});
}

export async function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): Promise<void> {
  try {
    const analytics = await getAnalyticsSafe();
    if (!analytics) return;
    logEvent(analytics, eventName, params);
  } catch {
    // Analytics must never interrupt user flows
  }
}

export function mapFirebaseUser(user: User | null): AuthUserProfile | null {
  if (!user) return null;
  const email = user.email ?? '';
  const fallbackName = email ? email.split('@')[0] : 'CraveBite Guest';
  return {
    uid: user.uid,
    email,
    displayName: user.displayName?.trim() || fallbackName,
    photoURL: user.photoURL ?? undefined,
  };
}

function requireAuth(): Auth {
  if (!auth) {
    throw new Error(
      'Firebase is not configured. Add EXPO_PUBLIC_FIREBASE_* values to your .env file.'
    );
  }
  return auth;
}

export function subscribeToAuthChanges(
  callback: (user: AuthUserProfile | null) => void
): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (user) => {
    callback(mapFirebaseUser(user));
  });
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<AuthUserProfile> {
  const cred = await signInWithEmailAndPassword(requireAuth(), email.trim(), password);
  const profile = mapFirebaseUser(cred.user);
  if (!profile) throw new Error('Unable to load user profile.');
  trackEvent('login', { method: 'email' });
  return profile;
}

export async function signUpWithEmail(
  name: string,
  email: string,
  password: string
): Promise<AuthUserProfile> {
  const cred = await createUserWithEmailAndPassword(requireAuth(), email.trim(), password);
  const trimmedName = name.trim();
  if (trimmedName) {
    await updateProfile(cred.user, { displayName: trimmedName });
  }
  const profile = mapFirebaseUser({
    ...cred.user,
    displayName: trimmedName || cred.user.displayName,
  } as User);
  if (!profile) throw new Error('Unable to create user profile.');
  trackEvent('sign_up', { method: 'email' });
  return profile;
}

export async function signInWithGoogle(): Promise<AuthUserProfile> {
  if (Platform.OS !== 'web') {
    throw new Error('Google sign-in is available on web. Please use email and password here.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(requireAuth(), provider);
  const profile = mapFirebaseUser(cred.user);
  if (!profile) throw new Error('Unable to complete Google sign-in.');
  trackEvent('login', { method: 'google' });
  return profile;
}

export async function sendPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(requireAuth(), email.trim());
  trackEvent('password_reset_request');
}

export async function signOutUser(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
  trackEvent('logout');
}

export function friendlyAuthError(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Incorrect email or password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in.';
    case 'auth/weak-password':
      return 'Please choose a password of at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing.';
    case 'auth/popup-blocked':
      return 'Pop-up was blocked by your browser. Please allow pop-ups and try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet in Firebase Console.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized yet in Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    default:
      return err instanceof Error && err.message
        ? err.message
        : 'Unable to authenticate right now.';
  }
}

export { app as firebaseApp, auth as firebaseAuth };
