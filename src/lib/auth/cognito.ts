/**
 * AWS Cognito Authentication Service for WanderWith Web.
 * Handles sign-in, sign-up, OTP verification, password reset, Google OAuth, and session management.
 */
import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserAttribute,
  CognitoUserSession,
} from 'amazon-cognito-identity-js';
import { env } from '../env';

const userPool = new CognitoUserPool({
  UserPoolId: env.cognito.userPoolId,
  ClientId: env.cognito.clientId,
});

export interface AuthUser {
  userId: string;
  email: string;
  accessToken: string;
  idToken: string;
  refreshToken: string;
}

export interface AuthError {
  code: string;
  message: string;
}

function cognitoUser(email: string): CognitoUser {
  return new CognitoUser({ Username: email, Pool: userPool });
}

/** Sign in with email and password */
export function signIn(email: string, password: string): Promise<AuthUser> {
  return new Promise((resolve, reject) => {
    const user = cognitoUser(email);
    const authDetails = new AuthenticationDetails({ Username: email, Password: password });

    user.authenticateUser(authDetails, {
      onSuccess: (session: CognitoUserSession) => {
        resolve({
          userId: session.getIdToken().payload.sub,
          email: session.getIdToken().payload.email,
          accessToken: session.getAccessToken().getJwtToken(),
          idToken: session.getIdToken().getJwtToken(),
          refreshToken: session.getRefreshToken().getToken(),
        });
      },
      onFailure: (err) => {
        reject({ code: err.code || 'AuthError', message: err.message } as AuthError);
      },
      newPasswordRequired: () => {
        reject({ code: 'NEW_PASSWORD_REQUIRED', message: 'New password required.' } as AuthError);
      },
      mfaRequired: () => {
        reject({ code: 'MFA_REQUIRED', message: 'MFA verification required.' } as AuthError);
      },
      totpRequired: () => {
        reject({ code: 'TOTP_REQUIRED', message: 'TOTP verification required.' } as AuthError);
      },
    });
  });
}

/** Sign up with email and password */
export function signUp(email: string, password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const attributes = [
      new CognitoUserAttribute({ Name: 'email', Value: email }),
    ];

    userPool.signUp(email, password, attributes, [], (err, result) => {
      if (err) {
        reject({ code: err.name, message: err.message } as AuthError);
        return;
      }
      resolve(result?.userSub || '');
    });
  });
}

/** Confirm sign up with OTP code */
export function confirmSignUp(email: string, code: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const user = cognitoUser(email);
    user.confirmRegistration(code, true, (err) => {
      if (err) {
        reject({ code: err.name, message: err.message } as AuthError);
        return;
      }
      resolve();
    });
  });
}

/** Resend confirmation code */
export function resendConfirmationCode(email: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const user = cognitoUser(email);
    user.resendConfirmationCode((err) => {
      if (err) {
        reject({ code: err.name, message: err.message } as AuthError);
        return;
      }
      resolve();
    });
  });
}

/** Initiate forgot password flow */
export function forgotPassword(email: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const user = cognitoUser(email);
    user.forgotPassword({
      onSuccess: () => resolve(),
      onFailure: (err) => reject({ code: err.name, message: err.message } as AuthError),
    });
  });
}

/** Confirm new password with verification code */
export function confirmPassword(email: string, code: string, newPassword: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const user = cognitoUser(email);
    user.confirmPassword(code, newPassword, {
      onSuccess: () => resolve(),
      onFailure: (err) => reject({ code: err.name, message: err.message } as AuthError),
    });
  });
}

/** Get current authenticated session (from stored tokens) */
export function getCurrentSession(): Promise<AuthUser | null> {
  return new Promise((resolve) => {
    const currentUser = userPool.getCurrentUser();
    if (!currentUser) {
      resolve(null);
      return;
    }

    currentUser.getSession((err: Error | null, session: CognitoUserSession | null) => {
      if (err || !session || !session.isValid()) {
        resolve(null);
        return;
      }
      resolve({
        userId: session.getIdToken().payload.sub,
        email: session.getIdToken().payload.email,
        accessToken: session.getAccessToken().getJwtToken(),
        idToken: session.getIdToken().getJwtToken(),
        refreshToken: session.getRefreshToken().getToken(),
      });
    });
  });
}

/** Get access token (refreshes if needed) */
export async function getAccessToken(): Promise<string | null> {
  const session = await getCurrentSession();
  return session?.accessToken || null;
}

/** Sign out */
export function signOut(): void {
  const currentUser = userPool.getCurrentUser();
  if (currentUser) {
    currentUser.signOut();
  }
}

/**
 * Re-authenticate the signed-in user with their password.
 *
 * Flutter parity: the delete-account flow verifies the password before doing
 * anything destructive (danger_zone_section.dart:126-138, "Incorrect password").
 * Resolves true when the password is correct.
 */
export function verifyPassword(password: string): Promise<boolean> {
  return new Promise((resolve) => {
    const current = userPool.getCurrentUser();
    if (!current) { resolve(false); return; }
    current.getSession((err: Error | null, session: CognitoUserSession | null) => {
      if (err || !session) { resolve(false); return; }
      const username = session.getIdToken().payload.email ?? current.getUsername();
      const probe = cognitoUser(username);
      probe.authenticateUser(
        new AuthenticationDetails({ Username: username, Password: password }),
        { onSuccess: () => resolve(true), onFailure: () => resolve(false) },
      );
    });
  });
}

/**
 * Change the password for the signed-in user.
 * Flutter parity: account_info_screen.dart "Change Password" — requires the
 * current password and updates via Cognito.
 */
export function changePassword(oldPassword: string, newPassword: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const current = userPool.getCurrentUser();
    if (!current) { reject(new Error('You are not signed in.')); return; }
    current.getSession((err: Error | null, session: CognitoUserSession | null) => {
      if (err || !session) { reject(err ?? new Error('Your session has expired.')); return; }
      current.changePassword(oldPassword, newPassword, (e) => {
        if (e) reject(e);
        else resolve();
      });
    });
  });
}

/** Sign out of every device. Flutter parity: "Log Out of All Devices". */
export function globalSignOut(): Promise<void> {
  return new Promise((resolve, reject) => {
    const current = userPool.getCurrentUser();
    if (!current) { resolve(); return; }
    current.getSession((err: Error | null, session: CognitoUserSession | null) => {
      if (err || !session) { resolve(); return; }
      current.globalSignOut({ onSuccess: () => resolve(), onFailure: (e) => reject(e) });
    });
  });
}

/**
 * Hosted-UI (Google) OAuth.
 *
 * The authorization-code flow is used with PKCE because this app client is a
 * public client (no secret). `getGoogleSignInUrl` starts the flow and
 * `completeOAuthSignIn` exchanges the returned `code` for tokens and seeds them
 * into the storage layout `amazon-cognito-identity-js` reads, so the rest of
 * the app (getCurrentSession, api client, AuthContext) works unchanged.
 */
const PKCE_STORAGE_KEY = 'wanderwith.pkce';

/** The single redirect URI registered with the Cognito app client. */
export function getOAuthRedirectUri(): string {
  return `${window.location.origin}/auth/callback`;
}

interface PkceState {
  verifier: string;
  redirectUri: string;
  createdAt: number;
}

/** Authorization codes are short-lived; so is the verifier that pairs with them. */
const PKCE_TTL_MS = 10 * 60 * 1000;

function readPkceState(): PkceState | null {
  try {
    // localStorage (not sessionStorage) so the flow survives the provider
    // opening the callback in a different tab.
    const raw = localStorage.getItem(PKCE_STORAGE_KEY);
    if (raw) {
      const state = JSON.parse(raw) as PkceState;
      if (state.verifier && Date.now() - state.createdAt <= PKCE_TTL_MS) {
        return state;
      }
      localStorage.removeItem(PKCE_STORAGE_KEY);
      return null;
    }

    // A tab loaded before this change stored a bare verifier in sessionStorage.
    // Honour it once so an in-flight sign-in isn't broken by the deploy.
    const legacy = sessionStorage.getItem('wanderwith.pkce.verifier');
    if (legacy) {
      return {
        verifier: legacy,
        redirectUri: getOAuthRedirectUri(),
        createdAt: Date.now(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearPkceState(): void {
  try {
    localStorage.removeItem(PKCE_STORAGE_KEY);
    sessionStorage.removeItem('wanderwith.pkce.verifier');
  } catch {
    /* storage unavailable */
  }
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function randomVerifier(): string {
  const bytes = new Uint8Array(64);
  crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

async function challengeFor(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return base64UrlEncode(new Uint8Array(digest));
}

/** Build the Google sign-in URL and stash the PKCE verifier for the callback. */
export async function getGoogleSignInUrl(redirectUri?: string): Promise<string> {
  const uri = redirectUri ?? getOAuthRedirectUri();
  const verifier = randomVerifier();

  // The verifier and the redirect_uri must both be replayed verbatim at the
  // token step, so they are stored together as one record.
  const state: PkceState = {
    verifier,
    redirectUri: uri,
    createdAt: Date.now(),
  };
  try {
    localStorage.setItem(PKCE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable; the exchange will fail loudly rather than silently */
  }

  const challenge = await challengeFor(verifier);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: env.cognito.clientId,
    redirect_uri: uri,
    identity_provider: 'Google',
    scope: 'openid email profile',
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });
  return `https://${env.cognito.domain}/oauth2/authorize?${params.toString()}`;
}

interface TokenResponse {
  id_token: string;
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
}

function decodeJwtPayload(token: string): Record<string, unknown> {
  const [, payload] = token.split('.');
  const normalised = payload.replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(decodeURIComponent(escape(atob(normalised))));
}

/**
 * Persist hosted-UI tokens using the exact key layout that
 * `amazon-cognito-identity-js` expects, so `userPool.getCurrentUser()` and
 * `getCurrentSession()` resolve the hosted-UI session too.
 */
function persistHostedUiSession(tokens: TokenResponse): void {
  const payload = decodeJwtPayload(tokens.id_token);
  const username =
    (payload['cognito:username'] as string | undefined) ??
    (payload.sub as string);

  const prefix = `CognitoIdentityServiceProvider.${env.cognito.clientId}`;
  localStorage.setItem(`${prefix}.LastAuthUser`, username);
  localStorage.setItem(`${prefix}.${username}.idToken`, tokens.id_token);
  localStorage.setItem(`${prefix}.${username}.accessToken`, tokens.access_token);
  if (tokens.refresh_token) {
    localStorage.setItem(`${prefix}.${username}.refreshToken`, tokens.refresh_token);
  }
  localStorage.setItem(
    `${prefix}.${username}.clockDrift`,
    String(Math.floor(Date.now() / 1000) - Number(payload.iat ?? 0)),
  );
}

/** Raised when the authorization code can no longer be redeemed. */
export class OAuthRetryableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OAuthRetryableError';
  }
}

// Authorization codes are single-use. React can mount an effect more than once,
// so every code is redeemed at most once per page load.
const redeemedCodes = new Map<string, Promise<AuthUser>>();

/**
 * Completes the hosted-UI redirect: exchanges `code` for tokens and stores the
 * session. Returns the signed-in user, or throws with a readable message.
 */
export function completeOAuthSignIn(
  code: string,
  redirectUri?: string,
): Promise<AuthUser> {
  const inFlight = redeemedCodes.get(code);
  if (inFlight) return inFlight;

  const attempt = exchangeCode(code, redirectUri);
  redeemedCodes.set(code, attempt);
  return attempt;
}

async function exchangeCode(
  code: string,
  redirectUri?: string,
): Promise<AuthUser> {
  const pkce = readPkceState();

  // Without the verifier that produced the original challenge the code can
  // never be redeemed, so fail fast with something the user can act on.
  if (!pkce) {
    clearPkceState();
    throw new OAuthRetryableError(
      'Your sign-in link expired or was started in another window. Please try signing in again.',
    );
  }

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: env.cognito.clientId,
    code,
    // Must be byte-identical to the value sent to /oauth2/authorize.
    redirect_uri: redirectUri ?? pkce.redirectUri ?? getOAuthRedirectUri(),
    code_verifier: pkce.verifier,
  });

  const response = await fetch(`https://${env.cognito.domain}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    clearPkceState();

    // invalid_grant means the code was already used, expired, or was paired
    // with a different verifier. All of those are fixed by starting over.
    if (detail.includes('invalid_grant')) {
      throw new OAuthRetryableError(
        'That sign-in link has already been used or has expired. ' +
          'Please try signing in again. (invalid_grant)',
      );
    }
    // Surface the provider's own wording for anything unexpected, so a real
    // misconfiguration is diagnosable instead of being flattened.
    throw {
      code: 'OAuthTokenExchangeFailed',
      message:
        `Could not complete Google sign-in (HTTP ${response.status}). ${detail}`.trim(),
    } as AuthError;
  }

  const tokens = (await response.json()) as TokenResponse;
  persistHostedUiSession(tokens);
  clearPkceState();

  const payload = decodeJwtPayload(tokens.id_token);
  return {
    userId: payload.sub as string,
    email: (payload.email as string) ?? '',
    accessToken: tokens.access_token,
    idToken: tokens.id_token,
    refreshToken: tokens.refresh_token ?? '',
  };
}
