import {
  createClient,
  type AuthChangeEvent,
  type EmailOtpType,
  type Session,
  type SupabaseClient,
  type User,
} from '@supabase/supabase-js';

export type PlanOption =
  | 'Creator Partnership — $0 Upfront'
  | 'Standard — $9.99/month'
  | 'Plus — $29.99/month';

export interface EarlyAccessPayload {
  creatorName: string;
  email: string;
  platform: string;
  preferredFeatures: string[];
  preferredPlan: PlanOption;
  editingChallenge: string;
}

export interface FeedbackPayload {
  rating: number;
  category: string;
  feedback: string;
  featureSuggestion: string;
}

export interface AuthPayload {
  email: string;
  password: string;
  fullName?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  hasExplicitName: boolean;
  emailConfirmedAt: string | null;
}

export interface SupabaseResult {
  connected: boolean;
  ok: boolean;
  message: string;
  requiresConfirmation?: boolean;
  emailNotConfirmed?: boolean;
  user?: AuthUser;
  session?: Session | null;
}

export interface AuthCallbackResult {
  handled: boolean;
  ok: boolean;
  message: string;
  user?: AuthUser;
}

export interface AuthInitResult {
  session: Session | null;
  callbackResult: AuthCallbackResult | null;
}

export const AUTH_REDIRECT_URL = 'https://deluludevs.in';
const AUTH_STORAGE_KEY = 'scrapbook_supabase_auth';
const LEGACY_SESSION_KEY = 'scrapbook_supabase_session';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as
  | string
  | undefined;

let singletonClient: SupabaseClient | null = null;
let authInFlight = false;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    SUPABASE_URL &&
      SUPABASE_ANON_KEY &&
      SUPABASE_URL.startsWith('http') &&
      SUPABASE_ANON_KEY.length > 10
  );
}

/**
 * Returns the single shared Supabase client instance across the app.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured() || !SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return null;
  }

  if (!singletonClient) {
    singletonClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: AUTH_STORAGE_KEY,
      },
    });
  }

  return singletonClient;
}

export function mapSupabaseUser(raw?: User | null): AuthUser | undefined {
  if (!raw?.id || !raw?.email) return undefined;

  const metaName =
    typeof raw.user_metadata?.full_name === 'string' &&
    raw.user_metadata.full_name.trim().length > 0
      ? raw.user_metadata.full_name.trim()
      : typeof raw.user_metadata?.name === 'string' &&
        raw.user_metadata.name.trim().length > 0
      ? raw.user_metadata.name.trim()
      : undefined;

  const fallbackHandle = raw.email.split('@')[0] || 'Creator';

  return {
    id: raw.id,
    email: raw.email,
    fullName: metaName ?? fallbackHandle,
    hasExplicitName: Boolean(metaName),
    emailConfirmedAt: raw.email_confirmed_at ?? raw.confirmed_at ?? null,
  };
}

function parseSupabaseAuthError(
  error: { code?: string; message?: string; status?: number } | null,
  context: 'login' | 'signup' | 'verify' | 'resend'
): { message: string; emailNotConfirmed?: boolean } {
  const code = (error?.code ?? '').toLowerCase();
  const rawMsg = (error?.message ?? '').toLowerCase();

  if (
    code === 'email_not_confirmed' ||
    rawMsg.includes('email not confirmed')
  ) {
    return {
      emailNotConfirmed: true,
      message:
        'Your email address is not verified yet. Please click the confirmation link in your inbox before logging in.',
    };
  }

  if (
    code === 'invalid_credentials' ||
    rawMsg.includes('invalid login credentials')
  ) {
    return {
      message:
        'Invalid email or password. Please check your credentials and try again.',
    };
  }

  if (
    code === 'otp_expired' ||
    rawMsg.includes('expired') ||
    rawMsg.includes('otp') ||
    rawMsg.includes('invalid link') ||
    rawMsg.includes('token has expired')
  ) {
    return {
      message:
        'This verification link has expired or has already been used. Request a new confirmation email or sign up again.',
    };
  }

  if (
    code === 'user_already_exists' ||
    rawMsg.includes('already registered') ||
    rawMsg.includes('already exists')
  ) {
    return {
      message:
        'An account with this email already exists. Please log in instead.',
    };
  }

  if (error?.status === 429 || code.includes('rate_limit')) {
    return {
      message: 'Too many requests. Please wait a moment and try again.',
    };
  }

  if (rawMsg.includes('password')) {
    return {
      message:
        error?.message || 'Password does not meet security requirements.',
    };
  }

  if (context === 'login') {
    return {
      message: 'Invalid email or password, or account not yet verified.',
    };
  }
  if (context === 'signup') {
    return {
      message: 'Could not create account. Check your email format and try again.',
    };
  }
  if (context === 'verify') {
    return {
      message:
        'Email verification could not be completed. The link may be expired or invalid.',
    };
  }
  return {
    message: 'Could not resend confirmation email. Please try again shortly.',
  };
}

function stripAuthParamsFromUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    window.history.replaceState({}, document.title, window.location.pathname);
  } catch {
    // Ignore history restrictions
  }
}

function snapshotUrlAuthParams(): {
  hasAuthParams: boolean;
  errorCode: string | null;
  errorDescription: string | null;
  accessTokenPresent: boolean;
  tokenHash: string | null;
  verifyType: string | null;
  pkceCode: string | null;
} {
  if (typeof window === 'undefined') {
    return {
      hasAuthParams: false,
      errorCode: null,
      errorDescription: null,
      accessTokenPresent: false,
      tokenHash: null,
      verifyType: null,
      pkceCode: null,
    };
  }

  const hashParams = new URLSearchParams(
    window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash
  );
  const queryParams = new URLSearchParams(window.location.search);

  const errorCode =
    hashParams.get('error_code') ??
    queryParams.get('error_code') ??
    hashParams.get('error') ??
    queryParams.get('error');
  const errorDescription =
    hashParams.get('error_description') ?? queryParams.get('error_description');
  const accessTokenPresent = Boolean(hashParams.get('access_token'));
  const tokenHash = queryParams.get('token_hash');
  const verifyType = queryParams.get('type') ?? hashParams.get('type');
  const pkceCode = queryParams.get('code');

  const hasAuthParams = Boolean(
    errorCode ||
      errorDescription ||
      accessTokenPresent ||
      tokenHash ||
      pkceCode
  );

  return {
    hasAuthParams,
    errorCode,
    errorDescription,
    accessTokenPresent,
    tokenHash,
    verifyType,
    pkceCode,
  };
}

/**
 * Initializes the persisted session from Supabase and resolves any
 * email verification callback parameters in the URL cleanly.
 */
export async function initializeAuthSession(): Promise<AuthInitResult> {
  const urlSnapshot = snapshotUrlAuthParams();
  const client = getSupabaseClient();

  if (urlSnapshot.hasAuthParams) {
    // Clear legacy manual session key if present
    try {
      window.localStorage.removeItem(LEGACY_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  if (!client) {
    if (urlSnapshot.hasAuthParams) {
      stripAuthParamsFromUrl();
      return {
        session: null,
        callbackResult: {
          handled: true,
          ok: false,
          message: 'Supabase Auth is not configured in this environment.',
        },
      };
    }
    return { session: null, callbackResult: null };
  }

  // Case 1: URL contains an auth callback error (e.g., expired confirmation link)
  if (urlSnapshot.errorCode || urlSnapshot.errorDescription) {
    stripAuthParamsFromUrl();
    const parsed = parseSupabaseAuthError(
      {
        code: urlSnapshot.errorCode ?? undefined,
        message: urlSnapshot.errorDescription ?? undefined,
      },
      'verify'
    );
    const { data } = await client.auth.getSession();
    return {
      session: data.session ?? null,
      callbackResult: {
        handled: true,
        ok: false,
        message: parsed.message,
      },
    };
  }

  // Case 2: Token hash confirmation link (?token_hash=...&type=signup|email)
  if (urlSnapshot.tokenHash && urlSnapshot.verifyType) {
    try {
      const { data, error } = await client.auth.verifyOtp({
        token_hash: urlSnapshot.tokenHash,
        type: urlSnapshot.verifyType as EmailOtpType,
      });
      stripAuthParamsFromUrl();

      if (error) {
        const parsed = parseSupabaseAuthError(error, 'verify');
        const current = await client.auth.getSession();
        return {
          session: current.data.session ?? null,
          callbackResult: {
            handled: true,
            ok: false,
            message: parsed.message,
          },
        };
      }

      const activeSession = data.session ?? (await client.auth.getSession()).data.session ?? null;
      const mappedUser = mapSupabaseUser(data.user ?? activeSession?.user);

      if (activeSession && mappedUser) {
        return {
          session: activeSession,
          callbackResult: {
            handled: true,
            ok: true,
            user: mappedUser,
            message: `Email verified for ${mappedUser.email}. Your session is now active.`,
          },
        };
      }

      return {
        session: activeSession,
        callbackResult: {
          handled: true,
          ok: false,
          message: 'Email confirmed. Please log in with your email and password.',
        },
      };
    } catch {
      stripAuthParamsFromUrl();
      return {
        session: null,
        callbackResult: {
          handled: true,
          ok: false,
          message: 'Network error while verifying your email link.',
        },
      };
    }
  }

  // Case 3: Standard startup or implicit/PKCE redirect handled by detectSessionInUrl
  const { data, error } = await client.auth.getSession();

  if (urlSnapshot.hasAuthParams) {
    stripAuthParamsFromUrl();
  }

  if (error) {
    return {
      session: null,
      callbackResult: urlSnapshot.hasAuthParams
        ? {
            handled: true,
            ok: false,
            message: parseSupabaseAuthError(error, 'verify').message,
          }
        : null,
    };
  }

  const activeSession = data.session ?? null;
  const mappedUser = mapSupabaseUser(activeSession?.user);

  if (urlSnapshot.accessTokenPresent || urlSnapshot.pkceCode) {
    if (activeSession && mappedUser) {
      return {
        session: activeSession,
        callbackResult: {
          handled: true,
          ok: true,
          user: mappedUser,
          message: `Email verified for ${mappedUser.email}. Your session is now active.`,
        },
      };
    }

    return {
      session: null,
      callbackResult: {
        handled: true,
        ok: false,
        message:
          'Verification processed. Please log in with your email and password to continue.',
      },
    };
  }

  return { session: activeSession, callbackResult: null };
}

export function subscribeToAuthState(
  callback: (event: AuthChangeEvent, session: Session | null) => void
): () => void {
  const client = getSupabaseClient();
  if (!client) return () => {};

  const {
    data: { subscription },
  } = client.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });

  return () => {
    subscription.unsubscribe();
  };
}

export async function signOutUser(): Promise<void> {
  try {
    window.localStorage.removeItem(LEGACY_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }

  const client = getSupabaseClient();
  if (!client) return;

  try {
    await client.auth.signOut();
  } catch {
    // Ignore transient sign-out network errors; local storage is cleared
  }
}

export async function signInWithEmail(
  payload: AuthPayload
): Promise<SupabaseResult> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      connected: false,
      ok: false,
      message:
        'Supabase Auth is not connected yet. No login session was created. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable authentication.',
    };
  }

  if (authInFlight) {
    return {
      connected: true,
      ok: false,
      message: 'Authentication check already in progress. Please wait.',
    };
  }

  authInFlight = true;
  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: payload.email,
      password: payload.password,
    });

    if (error || !data.session || !data.user) {
      const parsed = parseSupabaseAuthError(error, 'login');
      return {
        connected: true,
        ok: false,
        emailNotConfirmed: parsed.emailNotConfirmed,
        message: parsed.message,
      };
    }

    const user = mapSupabaseUser(data.user);
    if (!user) {
      return {
        connected: true,
        ok: false,
        message: 'Could not read authenticated account details.',
      };
    }

    return {
      connected: true,
      ok: true,
      user,
      session: data.session,
      message: `Signed in as ${user.email}.`,
    };
  } catch {
    return {
      connected: true,
      ok: false,
      message: 'Network error while reaching Supabase Auth.',
    };
  } finally {
    authInFlight = false;
  }
}

export async function signUpWithEmail(
  payload: AuthPayload
): Promise<SupabaseResult> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      connected: false,
      ok: false,
      message:
        'Supabase Auth is not connected yet. No account was created. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable signup.',
    };
  }

  if (authInFlight) {
    return {
      connected: true,
      ok: false,
      message: 'Signup request already in progress. Please wait.',
    };
  }

  authInFlight = true;
  try {
    const { data, error } = await client.auth.signUp({
      email: payload.email,
      password: payload.password,
      options: {
        emailRedirectTo: AUTH_REDIRECT_URL,
        data: payload.fullName ? { full_name: payload.fullName } : undefined,
      },
    });

    if (error) {
      const parsed = parseSupabaseAuthError(error, 'signup');
      return {
        connected: true,
        ok: false,
        message: parsed.message,
      };
    }

    // Supabase returns empty identities when email is already registered under confirmation
    if (Array.isArray(data.user?.identities) && data.user.identities.length === 0) {
      return {
        connected: true,
        ok: false,
        message:
          'An account with this email already exists. Try logging in or check your inbox for an earlier confirmation link.',
      };
    }

    if (data.session && data.user) {
      const user = mapSupabaseUser(data.user);
      if (user) {
        return {
          connected: true,
          ok: true,
          user,
          session: data.session,
          message: `Account created and signed in as ${user.email}.`,
        };
      }
    }

    return {
      connected: true,
      ok: true,
      requiresConfirmation: true,
      message: `Confirmation email sent to ${payload.email}. Open the link in your inbox (redirects to ${AUTH_REDIRECT_URL}) to verify your account before logging in.`,
    };
  } catch {
    return {
      connected: true,
      ok: false,
      message: 'Network error while reaching Supabase Auth.',
    };
  } finally {
    authInFlight = false;
  }
}

export async function resendConfirmationEmail(
  email: string
): Promise<SupabaseResult> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      connected: false,
      ok: false,
      message: 'Supabase Auth is not connected yet.',
    };
  }

  try {
    const { error } = await client.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: AUTH_REDIRECT_URL,
      },
    });

    if (error) {
      const parsed = parseSupabaseAuthError(error, 'resend');
      return {
        connected: true,
        ok: false,
        message: parsed.message,
      };
    }

    return {
      connected: true,
      ok: true,
      requiresConfirmation: true,
      message: `A new verification email has been sent to ${email}.`,
    };
  } catch {
    return {
      connected: true,
      ok: false,
      message: 'Network error while requesting a new verification email.',
    };
  }
}

export async function submitEarlyAccess(
  payload: EarlyAccessPayload
): Promise<SupabaseResult> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      connected: false,
      ok: false,
      message:
        'Form validated. Database is not connected yet — your details have not been saved. Connect Supabase (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) to store early-access signups.',
    };
  }

  try {
    // Insert without .select() so Prefer: return=minimal is used (no SELECT RLS needed)
    const { error, status } = await client.from('early_access_signups').insert({
      creator_name: payload.creatorName,
      email: payload.email,
      platform: payload.platform,
      preferred_features: payload.preferredFeatures,
      preferred_plan: payload.preferredPlan,
      editing_challenge: payload.editingChallenge,
    });

    if (error) {
      return {
        connected: true,
        ok: false,
        message: `Supabase returned status ${status}. Please check your table policies and try again.`,
      };
    }

    return {
      connected: true,
      ok: true,
      message: 'Early-access request saved to Supabase.',
    };
  } catch {
    return {
      connected: true,
      ok: false,
      message: 'Network error while reaching Supabase. No data was saved.',
    };
  }
}

export async function submitFeedback(
  payload: FeedbackPayload
): Promise<SupabaseResult> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      connected: false,
      ok: false,
      message:
        'Feedback validated. Database is not connected yet — your response has not been saved. Connect Supabase (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) to persist creator feedback.',
    };
  }

  try {
    // Insert without .select() so Prefer: return=minimal is used (no SELECT RLS needed)
    const { error, status } = await client.from('creator_feedback').insert({
      rating: payload.rating,
      category: payload.category,
      feedback: payload.feedback,
      feature_suggestion: payload.featureSuggestion,
    });

    if (error) {
      return {
        connected: true,
        ok: false,
        message: `Supabase returned status ${status}. Please check your table policies and try again.`,
      };
    }

    return {
      connected: true,
      ok: true,
      message: 'Feedback saved to Supabase.',
    };
  } catch {
    return {
      connected: true,
      ok: false,
      message: 'Network error while reaching Supabase. No data was saved.',
    };
  }
}
