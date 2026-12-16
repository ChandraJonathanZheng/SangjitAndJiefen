import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { Platform, TurboModuleRegistry } from 'react-native';

// Google and Apple sign-in return an ID token (a signed JWT). The app sends it to our API,
// which checks the signature and audience before creating a session. The app never trusts it itself.

// OAuth client IDs are public by design (they ship inside every app), so defaults live in code.
// Override per environment with EXPO_PUBLIC_* variables if you add a staging project.
const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '415991226561-dkjki60lup6c164qnillck832pnhop32.apps.googleusercontent.com';
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '415991226561-d739bl43iejb06b3v73nvkatc082f7mc.apps.googleusercontent.com';

// Expo Go has no Google Sign-In native module (only development/production builds do), so the
// button is hidden there; email and Apple still work. Checked without importing the library,
// which throws on import when its native module is missing.
const hasGoogleNative = TurboModuleRegistry.get('RNGoogleSignin') != null;
export const googleConfigured = !!GOOGLE_WEB_CLIENT_ID && hasGoogleNative;

export class SignInCancelled extends Error {}

// Loaded lazily so the app still runs (minus Google) in builds without the native module.
async function google() {
  const mod = await import('@react-native-google-signin/google-signin');
  mod.GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID, iosClientId: GOOGLE_IOS_CLIENT_ID || undefined });
  return mod;
}

export async function googleIdToken(): Promise<string> {
  const { GoogleSignin, isSuccessResponse, isErrorWithCode, statusCodes } = await google();
  try {
    if (Platform.OS === 'android') await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const res = await GoogleSignin.signIn();
    if (!isSuccessResponse(res)) throw new SignInCancelled();
    if (!res.data.idToken) throw new Error('Google tidak mengirim ID token. Cek webClientId.');
    return res.data.idToken;
  } catch (e) {
    if (isErrorWithCode(e) && (e.code === statusCodes.SIGN_IN_CANCELLED || e.code === statusCodes.IN_PROGRESS)) throw new SignInCancelled();
    throw e;
  }
}

export async function googleSignOut() {
  if (!googleConfigured) return;
  try {
    const { GoogleSignin } = await google();
    await GoogleSignin.signOut();
  } catch {
    // Not signed in with Google on this device.
  }
}

export const appleAvailable = () =>
  Platform.OS === 'ios' ? AppleAuthentication.isAvailableAsync().catch(() => false) : Promise.resolve(false);

// Apple puts SHA-256(nonce) in the token; the API hashes our raw nonce and compares,
// so a stolen token cannot be replayed with a different request.
export async function appleCredential(): Promise<{ identityToken: string; rawNonce: string; fullName?: string }> {
  const rawNonce = Crypto.randomUUID();
  const hashed = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
  try {
    const c = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL, AppleAuthentication.AppleAuthenticationScope.FULL_NAME],
      nonce: hashed,
    });
    if (!c.identityToken) throw new Error('Apple tidak mengirim identity token.');
    const fullName = [c.fullName?.givenName, c.fullName?.familyName].filter(Boolean).join(' ') || undefined;
    return { identityToken: c.identityToken, rawNonce, fullName };
  } catch (e) {
    if ((e as { code?: string })?.code === 'ERR_REQUEST_CANCELED') throw new SignInCancelled();
    throw e;
  }
}
