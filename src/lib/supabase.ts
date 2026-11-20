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
  fullName?: string;
  emailConfirmedAt?: string | null;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: AuthUser;
}

export interface SupabaseResult {
  connected: boolean;
  ok: boolean;
  message: string;
  requiresConfirmation?: boolean;
  emailNotConfirmed?: boolean;
  user?: AuthUser;
}

export interface AuthCallbackResult {
  handled: boolean;
  ok: boolean;
  message: string;
  user?: AuthUser;
}

export const AUTH_REDIRECT_URL = 'https://deluludevs.in';
const SESSION_STORAGE_KEY = 'scrapbook_supabase_session';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as
  | string
  | undefined;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    SUPABASE_URL &&
      SUPABASE_ANON_KEY &&
      SUPABASE_URL.startsWith('http') &&
      SUPABASE_ANON_KEY.length > 10
  );
}

function getHeaders(accessToken?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY ?? '',
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  } else if (SUPABASE_ANON_KEY?.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
}

function saveSession(session: AuthSession): void {
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota / privacy mode restrictions
  }
}

export function getStoredSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (
      !parsed ||
      typeof parsed.accessToken !== 'string' ||
      !parsed.user?.email
    ) {
      return null;
    }
    if (
      typeof parsed.expiresAt === 'number' &&
      parsed.expiresAt > 0 &&
      Date.now() > parsed.expiresAt
    ) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return parsed as AuthSession;
  } catch {
    return null;
  }
}

export function clearStoredSession(): void {
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function signOut(): Promise<void> {
  const session = getStoredSession();
  clearStoredSession();

  if (!isSupabaseConfigured() || !session?.accessToken) {
    return;
  }

  try {
    await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
      method: 'POST',
      headers: getHeaders(session.accessToken),
    });
  } catch {
    // Session already cleared locally
  }
}

interface RawSupabaseUser {
  id?: string;
  email?: string;
  email_confirmed_at?: string | null;
  confirmed_at?: string | null;
  user_metadata?: { full_name?: string };
  identities?: unknown[];
}

interface RawSupabaseAuthResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  user?: RawSupabaseUser;
  id?: string;
  email?: string;
  email_confirmed_at?: string | null;
  confirmed_at?: string | null;
  user_metadata?: { full_name?: string };
  identities?: unknown[];
  error?: string;
  error_code?: string;
  error_description?: string;
  msg?: string;
  message?: string;
}

function mapUser(raw?: RawSupabaseUser): AuthUser | undefined {
  if (!raw?.id || !raw?.email) return undefined;
  return {
    id: raw.id,
    email: raw.email,
    fullName: raw.user_metadata?.full_name,
    emailConfirmedAt: raw.email_confirmed_at ?? raw.confirmed_at ?? null,
  };
}

function parseSupabaseAuthError(
  status: number,
  data: RawSupabaseAuthResponse | null,
  context: 'login' | 'signup' | 'verify' | 'resend'
): { message: string; emailNotConfirmed?: boolean } {
  const code = (data?.error_code ?? data?.error ?? '').toLowerCase();
  const rawMsg = (
    data?.error_description ??
    data?.msg ??
    data?.message ??
    ''
  ).toLowerCase();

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

  if (status === 429 || code.includes('rate_limit')) {
    return {
      message: 'Too many requests. Please wait a moment and try again.',
    };
  }

  if (rawMsg.includes('password')) {
    return {
      message:
        data?.msg ??
        data?.message ??
        'Password does not meet security requirements.',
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

export async function submitEarlyAccess(
  payload: EarlyAccessPayload
): Promise<SupabaseResult> {
  if (!isSupabaseConfigured()) {
    return {
      connected: false,
      ok: false,
      message:
        'Form validated. Database is not connected yet — your details have not been saved. Connect Supabase (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) to store early-access signups.',
    };
  }

  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/early_access_signups`,
      {
        method: 'POST',
        headers: {
          ...getHeaders(),
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          creator_name: payload.creatorName,
          email: payload.email,
          platform: payload.platform,
          preferred_features: payload.preferredFeatures,
          preferred_plan: payload.preferredPlan,
          editing_challenge: payload.editingChallenge,
        }),
      }
    );

    if (!response.ok) {
      return {
        connected: true,
        ok: false,
        message: `Supabase returned status ${response.status}. Please check your table policies and try again.`,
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
  if (!isSupabaseConfigured()) {
    return {
      connected: false,
      ok: false,
      message:
        'Feedback validated. Database is not connected yet — your response has not been saved. Connect Supabase (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) to persist creator feedback.',
    };
  }

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/creator_feedback`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        rating: payload.rating,
        category: payload.category,
        feedback: payload.feedback,
        feature_suggestion: payload.featureSuggestion,
      }),
    });

    if (!response.ok) {
      return {
        connected: true,
        ok: false,
        message: `Supabase returned status ${response.status}. Please check your table policies and try again.`,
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

export async function signInWithEmail(
  payload: AuthPayload
): Promise<SupabaseResult> {
  if (!isSupabaseConfigured()) {
    return {
      connected: false,
      ok: false,
      message:
        'Supabase Auth is not connected yet. No login session was created. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable authentication.',
    };
  }

  try {
    const response = await fetch(
      `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
      {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          email: payload.email,
          password: payload.password,
        }),
      }
    );

    const data = (await response
      .json()
      .catch(() => null)) as RawSupabaseAuthResponse | null;

    if (!response.ok || !data?.access_token) {
      const parsed = parseSupabaseAuthError(response.status, data, 'login');
      return {
        connected: true,
        ok: false,
        emailNotConfirmed: parsed.emailNotConfirmed,
        message: parsed.message,
      };
    }

    const user = mapUser(data.user);
    if (!user) {
      return {
        connected: true,
        ok: false,
        message: 'Could not read authenticated account details.',
      };
    }

    const expiresInMs = (data.expires_in ?? 3600) * 1000;
    saveSession({
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? '',
      expiresAt: Date.now() + expiresInMs,
      user,
    });

    return {
      connected: true,
      ok: true,
      user,
      message: `Signed in as ${user.email}.`,
    };
  } catch {
    return {
      connected: true,
      ok: false,
      message: 'Network error while reaching Supabase Auth.',
    };
  }
}

export async function signUpWithEmail(
  payload: AuthPayload
): Promise<SupabaseResult> {
  if (!isSupabaseConfigured()) {
    return {
      connected: false,
      ok: false,
      message:
        'Supabase Auth is not connected yet. No account was created. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable signup.',
    };
  }

  try {
    const signupUrl = `${SUPABASE_URL}/auth/v1/signup?redirect_to=${encodeURIComponent(
      AUTH_REDIRECT_URL
    )}`;

    const response = await fetch(signupUrl, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        email: payload.email,
        password: payload.password,
        data: payload.fullName ? { full_name: payload.fullName } : undefined,
      }),
    });

    const data = (await response
      .json()
      .catch(() => null)) as RawSupabaseAuthResponse | null;

    if (!response.ok) {
      const parsed = parseSupabaseAuthError(response.status, data, 'signup');
      return {
        connected: true,
        ok: false,
        message: parsed.message,
      };
    }

    // Supabase returns empty identities when email is already registered under confirmation
    const identities = data?.user?.identities ?? data?.identities;
    if (Array.isArray(identities) && identities.length === 0) {
      return {
        connected: true,
        ok: false,
        message:
          'An account with this email already exists. Try logging in or check your inbox for an earlier confirmation link.',
      };
    }

    // If autoconfirm is enabled and a session token was returned immediately
    if (data?.access_token && data?.user) {
      const user = mapUser(data.user);
      if (user) {
        saveSession({
          accessToken: data.access_token,
          refreshToken: data.refresh_token ?? '',
          expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
          user,
        });
        return {
          connected: true,
          ok: true,
          user,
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
  }
}

export async function resendConfirmationEmail(
  email: string
): Promise<SupabaseResult> {
  if (!isSupabaseConfigured()) {
    return {
      connected: false,
      ok: false,
      message: 'Supabase Auth is not connected yet.',
    };
  }

  try {
    const resendUrl = `${SUPABASE_URL}/auth/v1/resend?redirect_to=${encodeURIComponent(
      AUTH_REDIRECT_URL
    )}`;

    const response = await fetch(resendUrl, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        type: 'signup',
        email,
      }),
    });

    const data = (await response
      .json()
      .catch(() => null)) as RawSupabaseAuthResponse | null;

    if (!response.ok) {
      const parsed = parseSupabaseAuthError(response.status, data, 'resend');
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

function stripAuthParamsFromUrl(): void {
  try {
    window.history.replaceState({}, document.title, window.location.pathname);
  } catch {
    // Ignore history restrictions
  }
}

export async function handleAuthCallbackFromUrl(): Promise<AuthCallbackResult> {
  if (typeof window === 'undefined') {
    return { handled: false, ok: false, message: '' };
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

  const accessToken = hashParams.get('access_token');
  const refreshToken = hashParams.get('refresh_token') ?? '';
  const expiresIn = Number(hashParams.get('expires_in') ?? '3600');
  const tokenHash = queryParams.get('token_hash');
  const verifyType = queryParams.get('type') ?? hashParams.get('type');
  const pkceCode = queryParams.get('code');

  const hasAuthParams = Boolean(
    errorCode || errorDescription || accessToken || tokenHash || pkceCode
  );

  if (!hasAuthParams) {
    return { handled: false, ok: false, message: '' };
  }

  // Always strip tokens/codes/errors from the address bar immediately
  stripAuthParamsFromUrl();

  if (errorCode || errorDescription) {
    const parsed = parseSupabaseAuthError(
      400,
      {
        error_code: errorCode ?? undefined,
        error_description: errorDescription ?? undefined,
      },
      'verify'
    );
    return {
      handled: true,
      ok: false,
      message: parsed.message,
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      handled: true,
      ok: false,
      message: 'Supabase Auth is not configured in this environment.',
    };
  }

  // Case 1: Implicit redirect hash with access_token from Supabase email confirmation
  if (accessToken) {
    try {
      const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
        method: 'GET',
        headers: getHeaders(accessToken),
      });

      const data = (await response
        .json()
        .catch(() => null)) as RawSupabaseUser | null;

      if (!response.ok || !data?.id || !data?.email) {
        return {
          handled: true,
          ok: false,
          message:
            'This verification link has expired or is invalid. Please log in or sign up again.',
        };
      }

      const user = mapUser(data);
      if (!user) {
        return {
          handled: true,
          ok: false,
          message: 'Could not verify account details from confirmation link.',
        };
      }

      saveSession({
        accessToken,
        refreshToken,
        expiresAt:
          Date.now() + (Number.isFinite(expiresIn) ? expiresIn : 3600) * 1000,
        user,
      });

      return {
        handled: true,
        ok: true,
        user,
        message: `Email verified for ${user.email}. Your session is now active.`,
      };
    } catch {
      return {
        handled: true,
        ok: false,
        message: 'Network error while verifying your confirmation link.',
      };
    }
  }

  // Case 2: Token hash verification link (?token_hash=...&type=signup|email)
  if (tokenHash && verifyType) {
    try {
      const response = await fetch(`${SUPABASE_URL}/auth/v1/verify`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          type: verifyType,
          token_hash: tokenHash,
        }),
      });

      const data = (await response
        .json()
        .catch(() => null)) as RawSupabaseAuthResponse | null;

      if (!response.ok || !data?.access_token) {
        const parsed = parseSupabaseAuthError(response.status, data, 'verify');
        return {
          handled: true,
          ok: false,
          message: parsed.message,
        };
      }

      const user = mapUser(data.user);
      if (!user) {
        return {
          handled: true,
          ok: false,
          message: 'Email confirmed. Please log in with your email and password.',
        };
      }

      saveSession({
        accessToken: data.access_token,
        refreshToken: data.refresh_token ?? '',
        expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
        user,
      });

      return {
        handled: true,
        ok: true,
        user,
        message: `Email verified for ${user.email}. Your session is now active.`,
      };
    } catch {
      return {
        handled: true,
        ok: false,
        message: 'Network error while verifying your email link.',
      };
    }
  }

  // Case 3: PKCE code without client verifier — guide verified user to log in
  return {
    handled: true,
    ok: false,
    message:
      'Verification processed. Please log in with your email and password to continue.',
  };
}
