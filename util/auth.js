import { loginWithEmail, signUpWithEmail } from '../firebase';

/**
 * Login with email and password using Firebase SDK
 * This triggers onAuthStateChanged in AuthContext
 */
export async function login(email, password) {
  const user = await loginWithEmail(email, password);
  return user.uid; // Return uid as token for backwards compatibility
}

/**
 * Create new user with email and password using Firebase SDK
 * This triggers onAuthStateChanged in AuthContext
 */
export async function createUser(email, password) {
  const user = await signUpWithEmail(email, password);
  return user.uid; // Return uid as token for backwards compatibility
}

// Google login is not yet configured - placeholder
export async function loginWithGoogle() {
  throw new Error('Google login is not configured. Please set up Google Client ID.');
}
