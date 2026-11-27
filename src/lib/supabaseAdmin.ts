import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://cgolcbdcnkmugwnikmwe.supabase.co";

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnb2xjYmRjbmttdWd3bmlrbXdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQyODgwOTksImV4cCI6MjEwOTg2NDA5OX0.L2ttXvwfBGtY2KKZo82LNieI-wevoNRPuGGvvwfoZkg";

export class MissingServiceRoleKeyError extends Error {
  constructor() {
    super(
      "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi pada environment server lokal."
    );
    this.name = "MissingServiceRoleKeyError";
  }
}

let cachedAdminClient: SupabaseClient | null = null;

/**
 * Returns a server-side Supabase client backed by SUPABASE_SERVICE_ROLE_KEY.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (cachedAdminClient) {
    return cachedAdminClient;
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new MissingServiceRoleKeyError();
  }

  cachedAdminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return cachedAdminClient;
}

export function createScopedAnonClient(accessToken?: string): SupabaseClient {
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    ...(accessToken
      ? {
          global: {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        }
      : {}),
  });
}

export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
  if (!authHeader || !authHeader.toLowerCase().startsWith("bearer ")) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

export interface AuthorizedWaContext {
  client: SupabaseClient;
  user: User;
  accessToken: string;
}

/**
 * Verifies the admin Supabase JWT from the Authorization header.
 * Uses service_role when configured, or falls back to the caller's authenticated JWT locally.
 */
export async function getAuthorizedWaClient(
  req: Request
): Promise<AuthorizedWaContext | null> {
  const accessToken = extractBearerToken(req);
  if (!accessToken) {
    return null;
  }

  const verifierClient = createScopedAnonClient(accessToken);
  const { data, error } = await verifierClient.auth.getUser(accessToken);
  if (error || !data.user) {
    return null;
  }

  let client: SupabaseClient;
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    client = getSupabaseAdmin();
  } else {
    client = verifierClient;
  }

  return {
    client,
    user: data.user,
    accessToken,
  };
}

/**
 * Returns the best available Supabase client for background WA socket persistence.
 */
export function getWaRuntimeDbClient(accessToken?: string): SupabaseClient {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return getSupabaseAdmin();
  }
  return createScopedAnonClient(accessToken);
}

/**
 * Detects Postgres undefined_table (42P01) or PostgREST schema cache miss (PGRST205).
 */
export function isMissingWaTableError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const errObj = error as { code?: string; message?: string };
  if (errObj.code === "42P01" || errObj.code === "PGRST205") {
    return true;
  }
  const msg = (errObj.message || "").toLowerCase();
  return (
    msg.includes("does not exist") ||
    msg.includes("could not find the table") ||
    msg.includes("schema cache")
  );
}
