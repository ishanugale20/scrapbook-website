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

export interface SupabaseResult {
  connected: boolean;
  ok: boolean;
  message: string;
}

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

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY ?? '',
  };
  if (SUPABASE_ANON_KEY?.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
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

    if (!response.ok) {
      return {
        connected: true,
        ok: false,
        message: 'Sign-in failed. Verify credentials or Supabase Auth settings.',
      };
    }

    return {
      connected: true,
      ok: true,
      message: 'Signed in via Supabase Auth.',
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
    const response = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        email: payload.email,
        password: payload.password,
        data: payload.fullName ? { full_name: payload.fullName } : undefined,
      }),
    });

    if (!response.ok) {
      return {
        connected: true,
        ok: false,
        message: 'Signup failed. Check your email format and Supabase Auth rules.',
      };
    }

    return {
      connected: true,
      ok: true,
      message: 'Account request sent to Supabase Auth. Check your inbox to confirm.',
    };
  } catch {
    return {
      connected: true,
      ok: false,
      message: 'Network error while reaching Supabase Auth.',
    };
  }
}
